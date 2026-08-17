import React from 'react';
import { Search, Filter, ArrowUpDown, XCircle } from 'lucide-react';

export default function SearchFilter({
  searchTerm,
  onSearchChange,
  activeFilter,
  onFilterChange,
  sortBy,
  onSortChange,
  counts
}) {
  return (
    <div className="bg-slate-800/60 border border-slate-700/50 rounded-2xl p-3.5 space-y-3">
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        {/* Search Input Box */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by Product Name or Batch No..."
            className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-9 py-2 text-sm text-slate-100 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center space-x-2">
          <label className="text-xs text-slate-400 font-medium whitespace-nowrap flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-cyan-400" />
            <span>Sort by:</span>
          </label>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 focus:outline-none focus:border-cyan-500 cursor-pointer"
          >
            <option value="exp-asc">Expiry Date (Soonest First)</option>
            <option value="exp-desc">Expiry Date (Farthest First)</option>
            <option value="name-asc">Product Name (A-Z)</option>
            <option value="total-desc">Total Value (High to Low)</option>
            <option value="qty-desc">Quantity (High to Low)</option>
            <option value="sr-asc">SR NO (Original Sequence)</option>
          </select>
        </div>

      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 scrollbar-none text-xs">
        <span className="text-slate-400 font-medium mr-1 flex items-center gap-1 hidden sm:flex">
          <Filter className="w-3.5 h-3.5 text-slate-400" /> Filter:
        </span>

        {/* All Items */}
        <button
          onClick={() => onFilterChange('all')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeFilter === 'all'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
              : 'bg-slate-900/80 text-slate-300 hover:bg-slate-700/80 border border-slate-700/60'
          }`}
        >
          <span>All Items</span>
          <span className="bg-slate-800 text-cyan-300 text-[10px] px-1.5 py-0.5 rounded-full">
            {counts.all}
          </span>
        </button>

        {/* Expired Filter */}
        <button
          onClick={() => onFilterChange('expired')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeFilter === 'expired'
              ? 'bg-red-600 text-white font-bold shadow-md shadow-red-600/30'
              : 'bg-slate-900/80 text-red-400 hover:bg-red-950/40 border border-red-900/50'
          }`}
        >
          <span>Expired</span>
          <span className="bg-red-950 text-red-300 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
            {counts.expired}
          </span>
        </button>

        {/* Expiring Soon (< 90 Days) Filter */}
        <button
          onClick={() => onFilterChange('near')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeFilter === 'near'
              ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/30'
              : 'bg-slate-900/80 text-amber-400 hover:bg-amber-950/40 border border-amber-900/50'
          }`}
        >
          <span>Expiring Soon (&lt;90d)</span>
          <span className="bg-amber-950 text-amber-300 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
            {counts.near}
          </span>
        </button>

        {/* Safe Filter */}
        <button
          onClick={() => onFilterChange('safe')}
          className={`px-3 py-1.5 rounded-lg font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            activeFilter === 'safe'
              ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-600/30'
              : 'bg-slate-900/80 text-emerald-400 hover:bg-emerald-950/40 border border-emerald-900/50'
          }`}
        >
          <span>Safe Stock</span>
          <span className="bg-emerald-950 text-emerald-300 text-[10px] px-1.5 py-0.5 rounded-full">
            {counts.safe}
          </span>
        </button>

      </div>
    </div>
  );
}
