import React from 'react';
import { Camera, PlusCircle, Download, Trash2, RefreshCw } from 'lucide-react';

export default function ActionBar({
  onOpenScanner,
  onOpenAddModal,
  onDownloadExcel,
  onOpenResetModal,
  onReloadSampleData,
  totalRecords
}) {
  return (
    <div className="bg-slate-800/90 border border-slate-700/70 rounded-2xl p-3 sm:p-4 shadow-xl backdrop-blur-md">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        
        {/* Primary Audit Action Buttons */}
        <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
          
          {/* Prominent Scan Barcode Button */}
          <button
            onClick={onOpenScanner}
            className="flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-cyan-500/25 transition-all transform active:scale-95 cursor-pointer text-sm sm:text-base"
          >
            <Camera className="w-5 h-5 animate-pulse" />
            <span>Scan Product</span>
          </button>

          {/* Add Manually Button */}
          <button
            onClick={onOpenAddModal}
            className="flex items-center justify-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold px-4 py-2.5 rounded-xl border border-slate-600 transition-all transform active:scale-95 cursor-pointer text-sm sm:text-base"
          >
            <PlusCircle className="w-5 h-5 text-cyan-400" />
            <span>Add Manually</span>
          </button>

        </div>

        {/* Secondary Management Action Buttons */}
        <div className="flex items-center justify-between sm:justify-end gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-700/50">
          
          {/* Sample Data Loader */}
          {totalRecords === 0 && (
            <button
              onClick={onReloadSampleData}
              className="flex items-center space-x-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-medium px-3 py-2 rounded-xl text-xs sm:text-sm transition-all cursor-pointer"
              title="Load sample pharmaceutical data"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Load Sample Data</span>
            </button>
          )}

          {/* Download Excel Export */}
          <button
            onClick={onDownloadExcel}
            className="flex-1 sm:flex-none flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-4 py-2.5 rounded-xl shadow-md shadow-emerald-900/30 transition-all transform active:scale-95 cursor-pointer text-sm"
            title="Export stock table to formatted .xlsx file"
          >
            <Download className="w-4 h-4" />
            <span>Download Excel</span>
          </button>

          {/* Delete / Reset Database */}
          <button
            onClick={onOpenResetModal}
            className="flex items-center justify-center space-x-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 font-medium px-3 py-2.5 rounded-xl transition-all cursor-pointer text-sm"
            title="Reset Database (Double Confirmation Required)"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden md:inline">Reset Database</span>
          </button>

        </div>

      </div>
    </div>
  );
}
