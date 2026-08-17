import * as XLSX from 'xlsx';

/**
 * Parses any date string (e.g., "2026-08", "Aug-26", "2026-08-15") into a Date object (last day of the month if YYYY-MM)
 */
export function parseExpDate(expDateStr) {
  if (!expDateStr) return new Date();
  
  // Format: YYYY-MM
  if (/^\d{4}-\d{2}$/.test(expDateStr)) {
    const [year, month] = expDateStr.split('-').map(Number);
    // Return last day of that month at 23:59:59
    return new Date(year, month, 0, 23, 59, 59);
  }
  
  // Format: MMM-YY e.g., "Aug-26" or "AUG-26"
  const mmmYyRegex = /^([a-zA-Z]{3})-(\d{2}|\d{4})$/;
  const match = expDateStr.match(mmmYyRegex);
  if (match) {
    const monthMap = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
    const monthNum = monthMap[match[1].toLowerCase()] || 1;
    let yearNum = parseInt(match[2], 10);
    if (yearNum < 100) yearNum += 2000;
    return new Date(yearNum, monthNum, 0, 23, 59, 59);
  }

  const d = new Date(expDateStr);
  return isNaN(d.getTime()) ? new Date() : d;
}

/**
 * Returns expiry status logic:
 * - Expired: Exp Date < Current Date -> LIGHT RED background (`bg-red-100 text-red-800`)
 * - Near Expiry: Exp Date within 90 days -> LIGHT AMBER/YELLOW background (`bg-amber-100 text-amber-800`)
 * - Safe: Exp Date > 90 days -> Normal styling (`bg-emerald-50 text-emerald-800`)
 */
export function getExpiryStatus(expDateStr, currentDate = new Date()) {
  const targetDate = parseExpDate(expDateStr);
  const now = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate());
  
  const diffTime = targetDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      status: 'Expired',
      daysRemaining: diffDays,
      rowClass: 'bg-red-100 text-red-800 hover:bg-red-200 transition-colors',
      cardClass: 'bg-red-100/90 text-red-900 border-2 border-red-400 shadow-sm',
      badgeClass: 'bg-red-600 text-white font-bold',
      textClass: 'text-red-800 font-bold',
      bannerBg: 'bg-red-500'
    };
  } else if (diffDays <= 90) {
    return {
      status: 'Expiring Soon',
      daysRemaining: diffDays,
      rowClass: 'bg-amber-100 text-amber-900 hover:bg-amber-200 transition-colors',
      cardClass: 'bg-amber-100/90 text-amber-900 border-2 border-amber-400 shadow-sm',
      badgeClass: 'bg-amber-600 text-white font-bold',
      textClass: 'text-amber-800 font-bold',
      bannerBg: 'bg-amber-500'
    };
  } else {
    return {
      status: 'Safe',
      daysRemaining: diffDays,
      rowClass: 'bg-slate-800/60 hover:bg-slate-800 text-slate-200 border-b border-slate-700/50 transition-colors',
      cardClass: 'bg-slate-800/90 text-slate-100 border border-slate-700/80 shadow-md',
      badgeClass: 'bg-emerald-600 text-white font-semibold',
      textClass: 'text-emerald-400 font-medium',
      bannerBg: 'bg-emerald-500'
    };
  }
}

/**
 * Format string e.g. "2026-08" -> "Aug-26"
 */
export function formatExpDateDisplay(expDateStr) {
  if (!expDateStr) return 'N/A';
  
  if (/^\d{4}-\d{2}$/.test(expDateStr)) {
    const [year, month] = expDateStr.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    const monthShort = date.toLocaleString('en-US', { month: 'short' });
    const yearShort = year.toString().slice(-2);
    return `${monthShort}-${yearShort}`;
  }
  
  return expDateStr;
}

/**
 * Format Currency in INR (₹)
 */
export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2
  }).format(num);
}

/**
 * LocalStorage handlers
 */
const STORAGE_KEY = 'jamiat_medical_stock_db_v1';

export function loadStockFromLocalStorage() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (err) {
    console.error('Error loading stock from local storage:', err);
    return null;
  }
}

export function saveStockToLocalStorage(stockList) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stockList));
  } catch (err) {
    console.error('Error saving stock to local storage:', err);
  }
}

export function clearStockLocalStorage() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error('Error clearing local storage:', err);
  }
}

/**
 * Excel Export Generator using XLSX
 */
export function exportToExcel(stockList) {
  if (!stockList || stockList.length === 0) {
    alert('No stock records available to export.');
    return;
  }

  // Map inventory data to exact column requirement:
  // 1. SR NO, 2. PRODUCT NAME, 3. BATCH NO, 4. EXP DATE, 5. QTY, 6. MRP, 7. TOTAL, 8. EXPIRY STATUS
  const formattedRows = stockList.map((item, index) => {
    const total = (Number(item.qty) || 0) * (Number(item.mrp) || 0);
    const expInfo = getExpiryStatus(item.expDate);
    
    return {
      'SR NO': index + 1,
      'PRODUCT NAME': item.productName || 'N/A',
      'BATCH NO': item.batchNo || 'N/A',
      'EXP DATE': formatExpDateDisplay(item.expDate),
      'QTY': Number(item.qty) || 0,
      'MRP (₹)': Number(item.mrp) || 0,
      'TOTAL (₹)': total,
      'EXPIRY STATUS': expInfo.status.toUpperCase(),
      'DAYS REMAINING': expInfo.daysRemaining < 0 ? `EXPIRED (${Math.abs(expInfo.daysRemaining)} days ago)` : `${expInfo.daysRemaining} days`
    };
  });

  // Calculate summary metrics
  const totalItems = stockList.length;
  const totalQty = stockList.reduce((acc, curr) => acc + (Number(curr.qty) || 0), 0);
  const totalValuation = stockList.reduce((acc, curr) => acc + ((Number(curr.qty) || 0) * (Number(curr.mrp) || 0)), 0);

  // Create worksheet
  const worksheet = XLSX.utils.json_to_sheet(formattedRows);

  // Set column widths for readability
  worksheet['!cols'] = [
    { wch: 8 },  // SR NO
    { wch: 32 }, // PRODUCT NAME
    { wch: 16 }, // BATCH NO
    { wch: 14 }, // EXP DATE
    { wch: 10 }, // QTY
    { wch: 12 }, // MRP
    { wch: 14 }, // TOTAL
    { wch: 18 }, // EXPIRY STATUS
    { wch: 24 }  // DAYS REMAINING
  ];

  // Append summary row at the bottom
  XLSX.utils.sheet_add_json(worksheet, [
    {},
    {
      'SR NO': 'SUMMARY',
      'PRODUCT NAME': `Total Products: ${totalItems}`,
      'BATCH NO': '',
      'EXP DATE': '',
      'QTY': totalQty,
      'MRP (₹)': '',
      'TOTAL (₹)': totalValuation,
      'EXPIRY STATUS': 'AUDIT COMPLETE',
      'DAYS REMAINING': new Date().toLocaleDateString('en-IN')
    }
  ], { skipHeader: true, origin: -1 });

  // Create Workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Stock Audit');

  // File Name with current date
  const nowStr = new Date().toISOString().split('T')[0];
  const filename = `Jamiat_Medical_Stock_Audit_${nowStr}.xlsx`;

  // Download
  XLSX.writeFile(workbook, filename);
}
