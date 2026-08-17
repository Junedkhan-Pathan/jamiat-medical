import React from 'react';
import { Edit2, Trash2, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { getExpiryStatus, formatCurrency, formatExpDateDisplay } from '../utils/inventoryUtils';

export default function StockTable({ stockList, onEditItem, onDeleteItem }) {
  if (stockList.length === 0) {
    return (
      <div className="bg-slate-800/40 border border-slate-700/50 rounded-2xl p-12 text-center my-6">
        <div className="w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-200 font-heading">No Stock Items Found</h3>
        <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">
          No pharmaceutical stock matches your active search or filter criteria. Add a product manually or scan a barcode to begin.
        </p>
      </div>
    );
  }

  return (
    <div className="hidden lg:block overflow-hidden border border-slate-700/80 rounded-2xl shadow-2xl bg-slate-900/90 backdrop-blur-md">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950 text-slate-300 text-xs font-semibold uppercase tracking-wider border-b border-slate-800">
              <th className="py-3.5 px-4 w-16 text-center">SR NO</th>
              <th className="py-3.5 px-4">PRODUCT NAME</th>
              <th className="py-3.5 px-4">BATCH NO</th>
              <th className="py-3.5 px-4">EXP DATE</th>
              <th className="py-3.5 px-4 text-right">QTY</th>
              <th className="py-3.5 px-4 text-right">MRP (₹)</th>
              <th className="py-3.5 px-4 text-right">TOTAL (₹)</th>
              <th className="py-3.5 px-4 text-center">EXPIRY STATUS</th>
              <th className="py-3.5 px-4 text-center w-28">ACTIONS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50 text-sm font-medium">
            {stockList.map((item, index) => {
              const srNo = index + 1;
              const total = (Number(item.qty) || 0) * (Number(item.mrp) || 0);
              const expInfo = getExpiryStatus(item.expDate);
              
              // Key highlight logic as requested:
              // Expired: bg-red-100 text-red-800
              // Near Expiry (<90d): bg-amber-100 text-amber-800
              // Safe: Standard
              let rowStyle = '';
              let badgeStyle = '';
              let StatusIcon = CheckCircle2;

              if (expInfo.status === 'Expired') {
                rowStyle = 'bg-red-100 text-red-800 hover:bg-red-200 transition-colors font-medium';
                badgeStyle = 'bg-red-700 text-white font-bold shadow-sm';
                StatusIcon = AlertCircle;
              } else if (expInfo.status === 'Expiring Soon') {
                rowStyle = 'bg-amber-100 text-amber-900 hover:bg-amber-200 transition-colors font-medium';
                badgeStyle = 'bg-amber-600 text-white font-bold shadow-sm';
                StatusIcon = Clock;
              } else {
                rowStyle = 'bg-slate-800/40 text-slate-100 hover:bg-slate-800/90 transition-colors';
                badgeStyle = 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40';
                StatusIcon = CheckCircle2;
              }

              return (
                <tr key={item.id || index} className={rowStyle}>
                  {/* SR NO */}
                  <td className="py-3 px-4 text-center font-bold font-mono opacity-80">
                    {srNo}
                  </td>

                  {/* PRODUCT NAME */}
                  <td className="py-3 px-4 font-semibold">
                    <div className="flex items-center space-x-2">
                      <span>{item.productName}</span>
                    </div>
                  </td>

                  {/* BATCH NO */}
                  <td className="py-3 px-4 font-mono font-semibold">
                    <span className="bg-black/10 px-2 py-0.5 rounded border border-black/10 text-xs">
                      {item.batchNo}
                    </span>
                  </td>

                  {/* EXP DATE */}
                  <td className="py-3 px-4 font-semibold whitespace-nowrap">
                    {formatExpDateDisplay(item.expDate)}
                  </td>

                  {/* QTY */}
                  <td className="py-3 px-4 text-right font-mono font-bold text-base">
                    {item.qty}
                  </td>

                  {/* MRP */}
                  <td className="py-3 px-4 text-right font-mono">
                    {formatCurrency(item.mrp)}
                  </td>

                  {/* TOTAL (Auto-calculated: QTY * MRP) */}
                  <td className="py-3 px-4 text-right font-mono font-extrabold text-base">
                    {formatCurrency(total)}
                  </td>

                  {/* EXPIRY STATUS */}
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold ${badgeStyle}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      <span>{expInfo.status}</span>
                      {expInfo.status !== 'Safe' && (
                        <span className="text-[10px] opacity-90">
                          ({expInfo.daysRemaining < 0 ? `${Math.abs(expInfo.daysRemaining)}d ago` : `${expInfo.daysRemaining}d left`})
                        </span>
                      )}
                    </span>
                  </td>

                  {/* ACTIONS */}
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => onEditItem(item)}
                        className="p-1.5 rounded-lg bg-black/10 hover:bg-black/20 transition-colors cursor-pointer"
                        title="Edit Item"
                      >
                        <Edit2 className="w-4 h-4 text-cyan-600" />
                      </button>
                      <button
                        onClick={() => onDeleteItem(item.id)}
                        className="p-1.5 rounded-lg bg-black/10 hover:bg-black/20 transition-colors cursor-pointer"
                        title="Delete Item"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
