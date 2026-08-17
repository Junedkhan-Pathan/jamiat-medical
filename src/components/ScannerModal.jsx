import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { X, Camera, Image, CheckCircle, AlertCircle, Edit3, Sparkles, Zap, ZapOff, RefreshCw, ShieldAlert } from 'lucide-react';
import { lookupBarcode, SAMPLE_BARCODES } from '../data/sampleBarcodes';

export default function ScannerModal({
  isOpen,
  onClose,
  onBarcodeDetected,
  onSwitchToManual
}) {
  const [scannerError, setScannerError] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [cameras, setCameras] = useState([]);
  const [selectedCameraId, setSelectedCameraId] = useState('');
  const [scannedResult, setScannedResult] = useState(null);
  const [isTorchSupported, setIsTorchSupported] = useState(false);
  const [isTorchOn, setIsTorchOn] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  
  const html5QrcodeInstance = useRef(null);
  const galleryInputRef = useRef(null);
  const nativeCameraInputRef = useRef(null);

  // Supported barcode formats for pharmaceutical products
  const supportedFormats = [
    Html5QrcodeSupportedFormats.EAN_13,
    Html5QrcodeSupportedFormats.EAN_8,
    Html5QrcodeSupportedFormats.CODE_128,
    Html5QrcodeSupportedFormats.CODE_39,
    Html5QrcodeSupportedFormats.UPC_A,
    Html5QrcodeSupportedFormats.UPC_E,
    Html5QrcodeSupportedFormats.DATA_MATRIX,
    Html5QrcodeSupportedFormats.QR_CODE,
    Html5QrcodeSupportedFormats.ITF
  ];

  // Initialize scanner on modal open
  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      return;
    }

    setScannerError('');
    setScannedResult(null);
    setIsInitializing(true);

    const initTimer = setTimeout(() => {
      initAndStartCamera();
    }, 150);

    return () => {
      clearTimeout(initTimer);
      stopScanner();
    };
  }, [isOpen]);

  const initAndStartCamera = async () => {
    try {
      let devices = [];
      try {
        devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0) {
          setCameras(devices);
        }
      } catch (camErr) {
        console.warn('Enumerating cameras failed:', camErr);
      }

      let cameraConfig = { facingMode: "environment" };
      if (devices && devices.length > 0) {
        const backCam = devices.find(d => 
          d.label.toLowerCase().includes('back') || 
          d.label.toLowerCase().includes('rear') || 
          d.label.toLowerCase().includes('environment')
        );
        const defaultCamId = backCam ? backCam.id : devices[0].id;
        setSelectedCameraId(defaultCamId);
        cameraConfig = defaultCamId;
      }

      await startScannerWithConfig(cameraConfig);
    } catch (err) {
      console.error('Camera launch error:', err);
      setIsScanning(false);
      setIsInitializing(false);
      
      const isHttp = window.location.protocol === 'http:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
      
      if (isHttp) {
        setScannerError('Mobile browser requires HTTPS to open live video stream over local IP network. Use HTTPS (https://' + window.location.host + ') or tap "Take Photo with Camera" below which works on all HTTP connections!');
      } else {
        setScannerError('Could not access live video feed. Allow camera permissions or tap "Take Photo with Camera" below.');
      }
    }
  };

  const startScannerWithConfig = async (cameraConstraint) => {
    await stopScanner();

    const domElement = document.getElementById('qr-reader-container');
    if (!domElement) return;

    const instance = new Html5Qrcode('qr-reader-container', {
      formatsToSupport: supportedFormats,
      verbose: false
    });
    html5QrcodeInstance.current = instance;

    const config = {
      fps: 15,
      qrbox: (viewfinderWidth, viewfinderHeight) => {
        const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
        return {
          width: Math.max(220, Math.floor(minEdge * 0.85)),
          height: Math.max(130, Math.floor(minEdge * 0.45))
        };
      },
      aspectRatio: 1.333334,
      experimentalFeatures: {
        useBarCodeDetectorIfSupported: true
      }
    };

    await instance.start(
      cameraConstraint,
      config,
      (decodedText) => {
        handleSuccessfulScan(decodedText);
      },
      () => {}
    );

    setIsScanning(true);
    setIsInitializing(false);
    setScannerError('');

    try {
      const track = instance.getRunningTrackCapabilities();
      if (track && track.torch) {
        setIsTorchSupported(true);
      }
    } catch (e) {
      setIsTorchSupported(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrcodeInstance.current) {
      try {
        if (html5QrcodeInstance.current.isScanning) {
          await html5QrcodeInstance.current.stop();
        }
        await html5QrcodeInstance.current.clear();
      } catch (e) {
        console.warn('Error stopping scanner:', e);
      }
      html5QrcodeInstance.current = null;
    }
    setIsScanning(false);
    setIsTorchOn(false);
    setIsTorchSupported(false);
    setIsInitializing(false);
  };

  const handleCameraChange = async (e) => {
    const newCamId = e.target.value;
    setSelectedCameraId(newCamId);
    setIsInitializing(true);
    try {
      await startScannerWithConfig(newCamId);
    } catch (err) {
      setScannerError('Failed to switch to selected camera.');
    }
  };

  const toggleTorch = async () => {
    if (!html5QrcodeInstance.current || !isTorchSupported) return;
    try {
      const newTorchState = !isTorchOn;
      await html5QrcodeInstance.current.applyVideoConstraints({
        advanced: [{ torch: newTorchState }]
      });
      setIsTorchOn(newTorchState);
    } catch (e) {
      console.warn('Torch toggle failed:', e);
    }
  };

  const handleSuccessfulScan = (decodedText) => {
    stopScanner();
    const productData = lookupBarcode(decodedText);
    setScannedResult(productData);
  };

  const handleConfirmScannedItem = () => {
    if (scannedResult) {
      onBarcodeDetected(scannedResult);
      onClose();
    }
  };

  // Image File Scanner Handler (Gallery or Native Mobile Camera Snapshot)
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      await stopScanner();
      setScannerError('');
      setIsInitializing(true);

      const html5QrCode = new Html5Qrcode('qr-reader-container', {
        formatsToSupport: supportedFormats,
        verbose: false
      });
      const decodedText = await html5QrCode.scanFile(file, true);
      handleSuccessfulScan(decodedText);
    } catch (err) {
      setIsInitializing(false);
      setScannerError('No clear barcode detected in photo. Make sure barcode lines are clearly visible & well lit.');
    }
  };

  const handleSimulateScan = (code) => {
    handleSuccessfulScan(code);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="glass-modal w-full max-w-lg rounded-3xl p-4 sm:p-5 shadow-2xl border border-slate-700/80 relative text-slate-100 my-auto animate-fadeIn">
        
        {/* Modal Close Button */}
        <button
          onClick={() => {
            stopScanner();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-3">
          <div className="p-2.5 bg-gradient-to-tr from-cyan-500 to-teal-500 text-slate-950 rounded-xl shadow-lg shadow-cyan-500/20">
            <Camera className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-heading text-white">Barcode & Product Scanner</h2>
            <p className="text-xs text-slate-400">Scan medicine 1D barcode or GS1 QR code</p>
          </div>
        </div>

        {/* Scanned Result Preview */}
        {scannedResult ? (
          <div className="bg-emerald-950/60 border-2 border-emerald-500/80 rounded-2xl p-4 my-3 space-y-3 animate-fadeIn">
            <div className="flex items-center justify-between text-emerald-400 font-bold text-sm">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                Barcode Detected!
              </span>
              <span className="text-xs bg-emerald-500/20 px-2 py-0.5 rounded-full font-mono">
                {scannedResult.rawCode}
              </span>
            </div>

            <div className="bg-slate-900/90 rounded-xl p-3 text-xs space-y-1.5 border border-slate-800">
              <p className="text-slate-400">Matched Medicine:</p>
              <p className="text-base font-bold text-white font-heading">{scannedResult.productName}</p>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
                <div>
                  <span className="text-slate-400 text-[10px]">Batch:</span>
                  <p className="font-mono font-bold text-cyan-300">{scannedResult.batchNo}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px]">Exp Date:</span>
                  <p className="font-bold text-amber-300">{scannedResult.expDate}</p>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px]">MRP:</span>
                  <p className="font-bold text-emerald-300">₹{scannedResult.mrp}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button
                onClick={handleConfirmScannedItem}
                className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-2.5 rounded-xl shadow-lg transition-all cursor-pointer text-sm"
              >
                Verify & Save to Stock
              </button>
              <button
                onClick={() => {
                  setScannedResult(null);
                  initAndStartCamera();
                }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Rescan</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Viewfinder Container */}
            <div className="relative bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 my-3 min-h-[200px] flex items-center justify-center">
              
              <div id="qr-reader-container" className="w-full"></div>

              {isScanning && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="w-[85%] h-[55%] border-2 border-cyan-400/80 rounded-xl shadow-[0_0_15px_rgba(6,182,212,0.3)] relative">
                    <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-300"></div>
                    <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-300"></div>
                    <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-300"></div>
                    <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-300"></div>
                    <div className="w-full h-0.5 bg-red-500/80 absolute top-1/2 -translate-y-1/2 animate-pulse"></div>
                  </div>
                </div>
              )}

              {isInitializing && (
                <div className="absolute inset-0 bg-slate-950/90 flex flex-col items-center justify-center p-4 space-y-2 z-10">
                  <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
                  <p className="text-xs text-slate-300 font-medium">Starting camera...</p>
                </div>
              )}

              {isTorchSupported && isScanning && (
                <button
                  onClick={toggleTorch}
                  className={`absolute top-3 right-3 z-20 p-2 rounded-xl border transition-all cursor-pointer ${
                    isTorchOn 
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-lg shadow-amber-500/30' 
                      : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                  title="Toggle Flashlight"
                >
                  {isTorchOn ? <Zap className="w-4 h-4 fill-current" /> : <ZapOff className="w-4 h-4" />}
                </button>
              )}

            </div>

            {/* Camera selector if multiple cameras detected */}
            {cameras.length > 1 && (
              <div className="mb-2">
                <label className="text-[11px] text-slate-400 mb-1 block font-medium">Switch Video Camera:</label>
                <select
                  value={selectedCameraId}
                  onChange={handleCameraChange}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  {cameras.map(cam => (
                    <option key={cam.id} value={cam.id}>
                      {cam.label || `Camera (${cam.id.slice(0, 8)}...)`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Error & Connection Instructions */}
            {scannerError && (
              <div className="bg-amber-950/70 border border-amber-500/60 text-amber-200 text-xs p-3 rounded-xl space-y-1 my-2">
                <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                  <ShieldAlert className="w-4 h-4" />
                  <span>HTTPS / Camera Notice</span>
                </div>
                <p className="leading-relaxed text-[11px] text-amber-200/90">{scannerError}</p>
              </div>
            )}

            {/* PRIMARY MOBILE ACTIONS: Native Camera Photo vs Gallery Upload */}
            <div className="space-y-2 mt-3 pt-2 border-t border-slate-800">
              
              {/* NATIVE MOBILE CAMERA SNAPSHOT (Works 100% on HTTP / Local IP!) */}
              <input
                ref={nativeCameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => nativeCameraInputRef.current?.click()}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold py-2.5 rounded-xl shadow-lg shadow-cyan-500/20 text-xs sm:text-sm transition-all transform active:scale-95 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Take Photo with Mobile Camera (HTTP / HTTPS)</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                {/* GALLERY IMAGE UPLOAD */}
                <input
                  ref={galleryInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <button
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Image className="w-4 h-4 text-cyan-400" />
                  <span>Upload Image</span>
                </button>

                {/* MANUAL ENTRY FORM */}
                <button
                  onClick={() => {
                    stopScanner();
                    onClose();
                    onSwitchToManual();
                  }}
                  className="flex items-center justify-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Manual Entry Form</span>
                </button>
              </div>

            </div>

            {/* Test Shortcuts */}
            <div className="bg-slate-900/90 rounded-xl p-2.5 mt-3 border border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                <span className="flex items-center gap-1 font-semibold text-slate-300">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Demo Barcode Shortcuts:
                </span>
                <span className="text-[10px] text-slate-400">Click to test</span>
              </div>
              <div className="flex flex-wrap gap-1.5 text-xs">
                {Object.entries(SAMPLE_BARCODES).slice(0, 4).map(([code, item]) => (
                  <button
                    key={code}
                    onClick={() => handleSimulateScan(code)}
                    className="bg-slate-800 hover:bg-cyan-950 hover:border-cyan-500/60 text-slate-200 border border-slate-700/60 px-2 py-1 rounded-lg text-[11px] font-mono transition-colors cursor-pointer"
                  >
                    {item.productName.split(' ')[0]} ({code.slice(-4)})
                  </button>
                ))}
              </div>
            </div>

          </>
        )}

      </div>
    </div>
  );
}
