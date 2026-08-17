import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertTriangle, PlusCircle, Save, Package, DollarSign, Calendar, Tag, FileText } from 'lucide-react';
import { getExpiryStatus, formatCurrency } from '../utils/inventoryUtils';

export default function ItemFormModal({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  isEditMode = false
}) {
  const [productName, setProductName] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [expDate, setExpDate] = useState('');
  const [qty, setQty] = useState('');
  const [mrp, setMrp] = useState('');

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setProductName(initialData.productName || '');
        setBatchNo(initialData.batchNo || '');
        
        // Normalize expiry date for month picker input (YYYY-MM)
        let formattedExp = initialData.expDate || '';
        if (formattedExp && !/^\d{4}-\d{2}$/.test(formattedExp)) {
          // Convert if ISO or month string
          const date = new Date(formattedExp);
          if (!isNaN(date.getTime())) {
            const m = String(date.getMonth() + 1).padStart(2, '0');
            formattedExp = `${date.getFullYear()}-${m}`;
          }
        }
        setExpDate(formattedExp || '2027-06');
        setQty(initialData.qty ? String(initialData.qty) : '10');
        setMrp(initialData.mrp ? String(initialData.mrp) : '100');
      } else {
        // Defaults for manual entry
        setProductName('');
        setBatchNo('');
        setExpDate('2027-06');
        setQty('');
        setMrp('');
      }
      setErrors({});
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  // Real-time calculations
  const numQty = parseFloat(qty) || 0;
  const numMrp = parseFloat(mrp) || 0;
  const computedTotal = numQty * numMrp;
  const expStatusInfo = getExpiryStatus(expDate || '2027-06');

  // Form Validation & Save handler
  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!productName.trim()) {
      newErrors.productName = 'Product Name is required';
    }

    if (!batchNo.trim()) {
      newErrors.batchNo = 'Batch No is required';
    }

    if (!expDate) {
      newErrors.expDate = 'Expiry date is required';
    }

    if (!qty || isNaN(numQty) || numQty <= 0) {
      newErrors.qty = 'Quantity must be a positive number (> 0)';
    }

    if (!mrp || isNaN(numMrp) || numMrp <= 0) {
      newErrors.mrp = 'MRP unit price must be a positive number (> 0)';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Save item
    onSave({
      id: initialData?.id || `med-${Date.now()}`,
      productName: productName.trim(),
      batchNo: batchNo.trim().toUpperCase(),
      expDate: expDate,
      qty: numQty,
      mrp: numMrp
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-modal w-full max-w-lg rounded-3xl p-5 shadow-2xl border border-slate-700/80 relative text-slate-100 my-auto animate-fadeIn">
        
        {/* Close Modal */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-5">
          <div className="p-2.5 bg-gradient-to-tr from-cyan-500 to-teal-500 text-slate-950 rounded-xl shadow-lg shadow-cyan-500/20">
            {isEditMode ? <Save className="w-6 h-6" /> : <PlusCircle className="w-6 h-6" />}
          </div>
          <div>
            <h2 className="text-xl font-bold font-heading text-white">
              {isEditMode ? 'Edit Stock Item' : initialData ? 'Verify & Save Scanned Stock' : 'Add New Stock Item'}
            </h2>
            <p className="text-xs text-slate-400">Enter quantity & verify medicine audit details</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* PRODUCT NAME */}
          <div>
            <label className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-cyan-400" /> Product Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. Dolo 650mg Paracetamol Tab"
              className={`w-full bg-slate-900 border ${
                errors.productName ? 'border-red-500' : 'border-slate-700'
              } rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500`}
            />
            {errors.productName && (
              <p className="text-xs text-red-400 mt-1 font-medium">{errors.productName}</p>
            )}
          </div>

          {/* BATCH NO & EXP DATE (Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* BATCH NO */}
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-cyan-400" /> Batch No <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={batchNo}
                onChange={(e) => setBatchNo(e.target.value)}
                placeholder="e.g. DL2489A"
                className={`w-full bg-slate-900 font-mono border ${
                  errors.batchNo ? 'border-red-500' : 'border-slate-700'
                } rounded-xl px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500`}
              />
              {errors.batchNo && (
                <p className="text-xs text-red-400 mt-1 font-medium">{errors.batchNo}</p>
              )}
            </div>

            {/* EXP DATE */}
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" /> Exp Date <span className="text-red-400">*</span>
              </label>
              <input
                type="month"
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
                className={`w-full bg-slate-900 border ${
                  errors.expDate ? 'border-red-500' : 'border-slate-700'
                } rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500`}
              />
              {errors.expDate && (
                <p className="text-xs text-red-400 mt-1 font-medium">{errors.expDate}</p>
              )}
            </div>

          </div>

          {/* QTY & MRP (Grid) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            
            {/* QTY */}
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-cyan-400" /> Quantity (QTY) <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                placeholder="Enter stock quantity"
                className={`w-full bg-slate-900 font-mono font-bold text-base border ${
                  errors.qty ? 'border-red-500' : 'border-slate-700'
                } rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500`}
              />
              {errors.qty && (
                <p className="text-xs text-red-400 mt-1 font-medium">{errors.qty}</p>
              )}
            </div>

            {/* MRP */}
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-cyan-400" /> MRP / Unit (₹) <span className="text-red-400">*</span>
              </label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={mrp}
                onChange={(e) => setMrp(e.target.value)}
                placeholder="Price per unit e.g. 150.00"
                className={`w-full bg-slate-900 font-mono font-bold text-base border ${
                  errors.mrp ? 'border-red-500' : 'border-slate-700'
                } rounded-xl px-3.5 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500`}
              />
              {errors.mrp && (
                <p className="text-xs text-red-400 mt-1 font-medium">{errors.mrp}</p>
              )}
            </div>

          </div>

          {/* Auto-Calculated Summary Box */}
          <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl p-3.5 space-y-2 mt-2">
            <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
              <span className="text-slate-400 font-medium">Auto-Calculated Total:</span>
              <span className="text-base font-extrabold font-mono text-cyan-300">
                {formatCurrency(computedTotal)}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-400 font-medium">Expiry Status Flag:</span>
              <span className={`px-2.5 py-0.5 rounded-full font-bold ${expStatusInfo.badgeClass}`}>
                {expStatusInfo.status}
              </span>
            </div>
          </div>

          {/* Form Action Buttons */}
          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold py-3 rounded-xl shadow-lg shadow-cyan-500/25 transition-all transform active:scale-95 cursor-pointer text-sm"
            >
              {isEditMode ? 'Update Stock Item' : 'Save to Stock Audit'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-3 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
