import React, { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import ActionBar from './components/ActionBar';
import SearchFilter from './components/SearchFilter';
import StockTable from './components/StockTable';
import StockCardList from './components/StockCardList';
import ScannerModal from './components/ScannerModal';
import ItemFormModal from './components/ItemFormModal';
import ResetConfirmModal from './components/ResetConfirmModal';

import { INITIAL_STOCK_DATA } from './data/initialStock';
import {
  getExpiryStatus,
  loadStockFromLocalStorage,
  saveStockToLocalStorage,
  clearStockLocalStorage,
  exportToExcel
} from './utils/inventoryUtils';
import { CheckCircle2, AlertCircle, Sparkles, ShieldCheck, HeartHandshake } from 'lucide-react';

export default function App() {
  // Stock List State
  const [stockList, setStockList] = useState(() => {
    const saved = loadStockFromLocalStorage();
    if (saved && Array.isArray(saved) && saved.length > 0) {
      return saved;
    }
    return INITIAL_STOCK_DATA;
  });

  // Search, Filter & Sort state
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('exp-asc');

  // Modal Control States
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  
  // Selected Item for Editing or Scanned item prep
  const [activeModalData, setActiveModalData] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // Toast Notification state
  const [toast, setToast] = useState(null);

  // Auto-save to LocalStorage on every change
  useEffect(() => {
    saveStockToLocalStorage(stockList);
  }, [stockList]);

  // Toast notification helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3500);
  };

  // Metrics computation
  const metrics = useMemo(() => {
    let totalItems = stockList.length;
    let totalUnits = 0;
    let totalValue = 0;
    let expiredCount = 0;
    let nearExpiryCount = 0;
    let safeCount = 0;

    stockList.forEach((item) => {
      const q = Number(item.qty) || 0;
      const m = Number(item.mrp) || 0;
      totalUnits += q;
      totalValue += q * m;

      const expInfo = getExpiryStatus(item.expDate);
      if (expInfo.status === 'Expired') expiredCount++;
      else if (expInfo.status === 'Expiring Soon') nearExpiryCount++;
      else safeCount++;
    });

    return {
      totalItems,
      totalUnits,
      totalValue,
      expiredCount,
      nearExpiryCount,
      safeCount
    };
  }, [stockList]);

  // Filtered & Sorted stock list
  const processedStock = useMemo(() => {
    let result = [...stockList];

    // 1. Search Query Filter (Name or Batch)
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      result = result.filter(item => 
        (item.productName && item.productName.toLowerCase().includes(term)) ||
        (item.batchNo && item.batchNo.toLowerCase().includes(term))
      );
    }

    // 2. Status Tab Filter
    if (activeFilter !== 'all') {
      result = result.filter(item => {
        const expInfo = getExpiryStatus(item.expDate);
        if (activeFilter === 'expired') return expInfo.status === 'Expired';
        if (activeFilter === 'near') return expInfo.status === 'Expiring Soon';
        if (activeFilter === 'safe') return expInfo.status === 'Safe';
        return true;
      });
    }

    // 3. Sorting
    result.sort((a, b) => {
      if (sortBy === 'name-asc') {
        return (a.productName || '').localeCompare(b.productName || '');
      }
      if (sortBy === 'total-desc') {
        const totalA = (Number(a.qty) || 0) * (Number(a.mrp) || 0);
        const totalB = (Number(b.qty) || 0) * (Number(b.mrp) || 0);
        return totalB - totalA;
      }
      if (sortBy === 'qty-desc') {
        return (Number(b.qty) || 0) - (Number(a.qty) || 0);
      }
      if (sortBy === 'exp-desc') {
        return new Date(b.expDate || '2099-01') - new Date(a.expDate || '2099-01');
      }
      if (sortBy === 'sr-asc') {
        return 0; // Maintain original SR NO sequence
      }
      // Default: exp-asc (Soonest expiry first)
      const daysA = getExpiryStatus(a.expDate).daysRemaining;
      const daysB = getExpiryStatus(b.expDate).daysRemaining;
      return daysA - daysB;
    });

    return result;
  }, [stockList, searchTerm, activeFilter, sortBy]);

  // Action Handlers
  const handleOpenAddManual = () => {
    setActiveModalData(null);
    setIsEditMode(false);
    setIsFormModalOpen(true);
  };

  const handleOpenEditItem = (item) => {
    setActiveModalData(item);
    setIsEditMode(true);
    setIsFormModalOpen(true);
  };

  const handleBarcodeDetected = (scannedData) => {
    setActiveModalData(scannedData);
    setIsEditMode(false);
    setIsFormModalOpen(true);
    showToast(`Scanned: ${scannedData.productName}`, 'info');
  };

  const handleSaveItem = (itemToSave) => {
    setStockList((prev) => {
      const existingIdx = prev.findIndex((i) => i.id === itemToSave.id);
      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx] = itemToSave;
        return updated;
      } else {
        return [itemToSave, ...prev];
      }
    });

    showToast(isEditMode ? 'Stock entry updated successfully!' : 'New stock item saved to audit!');
  };

  const handleDeleteItem = (id) => {
    setStockList((prev) => prev.filter((item) => item.id !== id));
    showToast('Stock item deleted', 'warning');
  };

  const handleResetDatabase = () => {
    clearStockLocalStorage();
    setStockList([]);
    showToast('Database wiped successfully!', 'danger');
  };

  const handleReloadSampleData = () => {
    setStockList(INITIAL_STOCK_DATA);
    showToast('Loaded sample pharmaceutical dataset');
  };

  const handleDownloadExcel = () => {
    exportToExcel(processedStock);
    showToast(`Exported ${processedStock.length} items to Excel file`, 'success');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-white">
      
      {/* Top Header Bar */}
      <Header metrics={metrics} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6">
        
        {/* Quick Action Bar */}
        <ActionBar
          onOpenScanner={() => setIsScannerOpen(true)}
          onOpenAddModal={handleOpenAddManual}
          onDownloadExcel={handleDownloadExcel}
          onOpenResetModal={() => setIsResetModalOpen(true)}
          onReloadSampleData={handleReloadSampleData}
          totalRecords={stockList.length}
        />

        {/* Search, Filter & Sort Controls */}
        <SearchFilter
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
          counts={{
            all: metrics.totalItems,
            expired: metrics.expiredCount,
            near: metrics.nearExpiryCount,
            safe: metrics.safeCount
          }}
        />

        {/* Desktop Tabular View (Visible on lg+) */}
        <StockTable
          stockList={processedStock}
          onEditItem={handleOpenEditItem}
          onDeleteItem={handleDeleteItem}
        />

        {/* Mobile Responsive Card Grid View (Visible on small screens) */}
        <StockCardList
          stockList={processedStock}
          onEditItem={handleOpenEditItem}
          onDeleteItem={handleDeleteItem}
        />

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-cyan-400 inline" />
            <span>Jamiat Medical Stock Audit System &bull; Offline Ready</span>
          </p>
          <p className="text-slate-400 font-medium">
            Local Storage Persistence Active &bull; No Backend Required
          </p>
        </div>
      </footer>

      {/* Camera Barcode Scanner Modal */}
      <ScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onBarcodeDetected={handleBarcodeDetected}
        onSwitchToManual={handleOpenAddManual}
      />

      {/* Add / Edit Stock Entry Modal */}
      <ItemFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveItem}
        initialData={activeModalData}
        isEditMode={isEditMode}
      />

      {/* Double Confirmation Reset Database Modal */}
      <ResetConfirmModal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        onConfirmReset={handleResetDatabase}
        totalRecords={stockList.length}
      />

      {/* Floating Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center space-x-2.5 px-4 py-3 rounded-2xl shadow-2xl border text-sm font-semibold animate-slideUp ${
          toast.type === 'danger'
            ? 'bg-red-950 border-red-500 text-red-200'
            : toast.type === 'warning'
            ? 'bg-amber-950 border-amber-500 text-amber-200'
            : toast.type === 'info'
            ? 'bg-cyan-950 border-cyan-500 text-cyan-200'
            : 'bg-emerald-950 border-emerald-500 text-emerald-200'
        }`}>
          {toast.type === 'danger' ? (
            <AlertCircle className="w-5 h-5 text-red-400" />
          ) : toast.type === 'info' ? (
            <Sparkles className="w-5 h-5 text-cyan-400" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

    </div>
  );
}
