// Barcode mapping lookup for instant auto-filling known medicine products
export const SAMPLE_BARCODES = {
  '8901086001248': {
    productName: 'Dolo 650mg Paracetamol Tab',
    batchNo: 'DL2489A',
    expDate: '2027-04',
    mrp: 32.50
  },
  '8901234567890': {
    productName: 'Augmentin 625 Duo Amoxicillin',
    batchNo: 'AUG9821',
    expDate: '2026-09',
    mrp: 201.40
  },
  '8901234567891': {
    productName: 'Pan 40mg Pantoprazole',
    batchNo: 'PN4410',
    expDate: '2026-05',
    mrp: 155.00
  },
  '8901234567892': {
    productName: 'Azithral 500mg Azithromycin',
    batchNo: 'AZ8923',
    expDate: '2026-10',
    mrp: 119.50
  },
  '8901234567893': {
    productName: 'Shelcal 500 Calcium & Vit D3',
    batchNo: 'SH7712',
    expDate: '2027-11',
    mrp: 131.25
  },
  '8901234567894': {
    productName: 'Calpol 500mg Suspension',
    batchNo: 'CP1029',
    expDate: '2026-07',
    mrp: 68.00
  },
  '8901234567895': {
    productName: 'Telma 40mg Telmisartan',
    batchNo: 'TL5534',
    expDate: '2028-01',
    mrp: 220.00
  },
  '8901234567896': {
    productName: 'Ascoril LS Expectorant Cough Syrup',
    batchNo: 'AS3312',
    expDate: '2026-11',
    mrp: 142.00
  }
};

/**
 * Tries to match code against known database or parse GS1 / QR format
 */
export function lookupBarcode(scannedText) {
  if (!scannedText) return null;
  const cleanCode = scannedText.trim();
  
  if (SAMPLE_BARCODES[cleanCode]) {
    return { ...SAMPLE_BARCODES[cleanCode], rawCode: cleanCode };
  }

  // Attempt GS1 Data Matrix parse e.g. (01)08901234567890(17)260930(10)BTCH123
  if (cleanCode.includes('(01)') || cleanCode.includes('(17)') || cleanCode.includes('(10)')) {
    let expDate = '2027-01';
    let batchNo = 'BTCH-GS1';
    
    const expMatch = cleanCode.match(/\(17\)(\d{6})/);
    if (expMatch) {
      const yy = expMatch[1].substring(0, 2);
      const mm = expMatch[1].substring(2, 4);
      expDate = `20${yy}-${mm}`;
    }
    
    const batchMatch = cleanCode.match(/\(10\)([a-zA-Z0-9]+)/);
    if (batchMatch) {
      batchNo = batchMatch[1];
    }
    
    return {
      productName: `Pharmaceutical Item (${cleanCode.slice(-6)})`,
      batchNo: batchNo,
      expDate: expDate,
      mrp: 99.00,
      rawCode: cleanCode
    };
  }

  // Fallback for unknown barcode: auto generate clean template with barcode as reference
  const randomBatchStr = 'BT-' + cleanCode.slice(-4).toUpperCase();
  return {
    productName: `Scanned Product #${cleanCode.slice(-4)}`,
    batchNo: randomBatchStr,
    expDate: '2027-06',
    mrp: 100.00,
    rawCode: cleanCode
  };
}
