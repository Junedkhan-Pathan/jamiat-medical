import React from 'react';
import { Pill, AlertTriangle, Clock, PackageCheck, TrendingUp, ShieldAlert } from 'lucide-react';
import { formatCurrency } from '../utils/inventoryUtils';

export default function Header({ metrics }) {
  const { totalItems, totalUnits, totalValue, expiredCount, nearExpiryCount } = metrics;

  return (
    <header className="glass-panel sticky top-0 z-30 border-b border-slate-700/60 shadow-xl bg-slate-900/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-3">
            <div className="h-11 w-11 rounded-xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-emerald-400 p-0.5 shadow-lg shadow-cyan-500/20">
              <div className="h-full w-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Pill className="h-6 w-6 text-cyan-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-white via-cyan-100 to-teal-200 bg-clip-text text-transparent tracking-tight font-heading">
                  Jamiat Medical Stock
                </h1>
                <span className="bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs px-2 py-0.5 rounded-full font-medium hidden sm:inline-block">
                  Offline Audit v1.0
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Quick Pharmaceutical Stock Audit & Inventory Tracking
              </p>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            
            {/* Total Items & Value */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl px-3 py-2 flex items-center space-x-2.5">
              <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Total Stock Value</p>
                <p className="text-sm font-bold text-white truncate">{formatCurrency(totalValue)}</p>
              </div>
            </div>

            {/* Total Products & Units */}
            <div className="bg-slate-800/80 border border-slate-700/60 rounded-xl px-3 py-2 flex items-center space-x-2.5">
              <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                <PackageCheck className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Items / Qty</p>
                <p className="text-sm font-bold text-slate-100">
                  {totalItems} <span className="text-xs text-slate-400 font-normal">({totalUnits} units)</span>
                </p>
              </div>
            </div>

            {/* Expired Counter Warning */}
            <div className={`border rounded-xl px-3 py-2 flex items-center space-x-2.5 transition-all ${
              expiredCount > 0 
                ? 'bg-red-500/15 border-red-500/40 text-red-300 animate-pulse' 
                : 'bg-slate-800/80 border-slate-700/60 text-slate-400'
            }`}>
              <div className={`p-2 rounded-lg ${expiredCount > 0 ? 'bg-red-500/20 text-red-400' : 'bg-slate-700/40 text-slate-400'}`}>
                <ShieldAlert className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider font-semibold opacity-80">Expired Items</p>
                <p className={`text-sm font-extrabold ${expiredCount > 0 ? 'text-red-400' : 'text-slate-300'}`}>
                  {expiredCount} <span className="text-[10px] font-normal">Alerts</span>
                </p>
              </div>
            </div>

            {/* Near Expiry Counter (< 90 Days) */}
            <div className={`border rounded-xl px-3 py-2 flex items-center space-x-2.5 transition-all ${
              nearExpiryCount > 0 
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300' 
                : 'bg-slate-800/80 border-slate-700/60 text-slate-400'
            }`}>
              <div className={`p-2 rounded-lg ${nearExpiryCount > 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-700/40 text-slate-400'}`}>
                <Clock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider font-semibold opacity-80">Near Expiry (&lt;90d)</p>
                <p className={`text-sm font-extrabold ${nearExpiryCount > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
                  {nearExpiryCount} <span className="text-[10px] font-normal">Items</span>
                </p>
              </div>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
}
