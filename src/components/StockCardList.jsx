import React from 'react';
import { Edit2, Trash2, AlertCircle, Clock, CheckCircle2, Package, Tag, Calendar, DollarSign } from 'lucide-react';
import { getExpiryStatus, formatCurrency, formatExpDateDisplay } from '../utils/inventoryUtils';

export default function StockCardList({ stockList, onEditItem, onDeleteItem }) {
  if (stockList.length === 0) {
    return (
      <div className="lg:hidden bg-slate-800/40 border border-slate-700/50 rounded-2xl p-8 text-center my-4">
        <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-3" />
        <h3 className="text-base font-bold text-slate-200 font-heading">No Stock Items</h3>
        <p className="text-xs text-slate-400 mt-1">No items found matching your current filter.</p>
      </div>
    );
  }

  return (
    <div className="lg:hidden space-y-3.5 my-4">
      {stockList.map((item, index) => {
        const srNo = index + 1;
        const total = (Number(item.qty) || 0) * (Number(item.mrp) || 0);
        const expInfo = getExpiryStatus(item.expDate);
        
        // Mobile Card Color Logic
        let cardBgClass = '';
        let badgeClass = '';
        let StatusIcon = CheckCircle2;

        if (expInfo.status === 'Expired') {
          cardBgClass = 'bg-red-100 text-red-900 border-2 border-red-400 shadow-md';
          badgeClass = 'bg-red-700 text-white font-bold';
          StatusIcon = AlertCircle;
        } else if (expInfo.status === 'Expiring Soon') {
          cardBgClass = 'bg-amber-100 text-amber-900 border-2 border-amber-400 shadow-md';
          badgeClass = 'bg-amber-600 text-white font-bold';
          StatusIcon = Clock;
        } else {
          cardBgClass = 'bg-slate-800/90 text-slate-100 border border-slate-700/80 shadow-lg';
          badgeClass = 'bg-emerald-950 text-emerald-300 border border-emerald-500/40';
          StatusIcon = CheckCircle2;
        }

        return (
          <div
            key={item.id || index}
            className={`rounded-2xl p-4 transition-all relative overflow-hidden ${cardBgClass}`}
          >
            {/* Header: SR NO, Product Name & Expiry Badge */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-start space-x-2 min-w-0">
                <span className="bg-black/15 text-xs font-bold font-mono px-2 py-0.5 rounded-md self-start mt-0.5">
                  #{srNo}
                </span>
                <div>
                  <h3 className="font-extrabold text-base leading-tight font-heading break-words">
                    {item.productName}
                  </h3>
                  <div className="flex items-center space-x-2 text-xs opacity-90 mt-0.5 font-mono">
                    <span className="flex items-center gap-1">
                      <Tag className="w-3 h-3 opacity-70" />
                      {item.batchNo}
                    </span>
                  </div>
                </div>
              </div>

              {/* Expiry Status Pill */}
              <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap ${badgeClass}`}>
                <StatusIcon className="w-3.5 h-3.5" />
                <span>{expInfo.status}</span>
              </span>
            </div>

            {/* Grid Stats: Exp Date, Qty, MRP, Total */}
            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-black/10 text-xs">
              
              {/* Exp Date */}
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 opacity-70" />
                <div>
                  <p className="text-[10px] uppercase font-bold opacity-75">Exp Date</p>
                  <p className="font-bold text-sm">{formatExpDateDisplay(item.expDate)}</p>
                </div>
              </div>

              {/* Qty */}
              <div className="flex items-center space-x-2">
                <Package className="w-4 h-4 opacity-70" />
                <div>
                  <p className="text-[10px] uppercase font-bold opacity-75">Quantity</p>
                  <p className="font-bold text-sm font-mono">{item.qty} units</p>
                </div>
              </div>

              {/* MRP */}
              <div className="flex items-center space-x-2">
                <DollarSign className="w-4 h-4 opacity-70" />
                <div>
                  <p className="text-[10px] uppercase font-bold opacity-75">MRP / Unit</p>
                  <p className="font-semibold text-xs font-mono">{formatCurrency(item.mrp)}</p>
                </div>
              </div>

              {/* Total */}
              <div className="flex items-center space-x-2">
                <div className="bg-black/10 p-1 rounded">
                  <span className="font-bold text-xs">₹</span>
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold opacity-75">Total Value</p>
                  <p className="font-extrabold text-sm font-mono">{formatCurrency(total)}</p>
                </div>
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t border-black/10 text-xs">
              <span className="text-[10px] font-medium opacity-80">
                {expInfo.daysRemaining < 0 
                  ? `Expired ${Math.abs(expInfo.daysRemaining)} days ago` 
                  : `${expInfo.daysRemaining} days until expiry`}
              </span>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onEditItem(item)}
                  className="flex items-center space-x-1 bg-black/10 hover:bg-black/20 font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => onDeleteItem(item.id)}
                  className="flex items-center space-x-1 bg-red-600/20 text-red-800 font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>

          </div>
        );
      })}
    </div>
  );
}
