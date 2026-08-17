import React, { useState } from 'react';
import { AlertTriangle, Trash2, X, ShieldAlert } from 'lucide-react';

export default function ResetConfirmModal({
  isOpen,
  onClose,
  onConfirmReset,
  totalRecords
}) {
  const [confirmStep, setConfirmStep] = useState(1);
  const [typedKeyword, setTypedKeyword] = useState('');

  if (!isOpen) return null;

  const handleFirstStep = () => {
    setConfirmStep(2);
  };

  const handleFinalSubmit = (e) => {
    e.preventDefault();
    if (typedKeyword.trim().toUpperCase() === 'RESET') {
      onConfirmReset();
      handleClose();
    }
  };

  const handleClose = () => {
    setConfirmStep(1);
    setTypedKeyword('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="glass-modal w-full max-w-md rounded-3xl p-5 shadow-2xl border border-red-500/50 relative text-slate-100 animate-fadeIn">
        
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-red-500/20 text-red-400 border border-red-500/30 rounded-2xl">
            <ShieldAlert className="w-7 h-7 animate-bounce" />
          </div>
          <div>
            <h2 className="text-xl font-bold font-heading text-white">Reset Stock Database</h2>
            <p className="text-xs text-red-300 font-semibold">Step {confirmStep} of 2 - Double Confirmation</p>
          </div>
        </div>

        {confirmStep === 1 ? (
          /* Step 1 Confirmation */
          <div className="space-y-4">
            <div className="bg-red-950/40 border border-red-900/60 rounded-xl p-3.5 text-xs text-red-200 space-y-2">
              <p className="font-bold flex items-center gap-1.5 text-sm text-red-400">
                <AlertTriangle className="w-4 h-4" /> Warning: Irreversible Action
              </p>
              <p>
                You are about to permanently delete <strong className="text-white underline">{totalRecords} stock records</strong> saved in your browser local storage.
              </p>
              <p className="text-[11px] text-red-300/80">
                This will wipe out all pharmaceutical audit entries unless you export an Excel backup first.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleFirstStep}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl shadow-lg transition-all cursor-pointer text-sm"
              >
                Proceed to Final Confirmation &rarr;
              </button>
              <button
                onClick={handleClose}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-3 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          /* Step 2 Type Confirmation */
          <form onSubmit={handleFinalSubmit} className="space-y-4">
            <div className="bg-red-950/60 border border-red-500/60 rounded-xl p-3.5 text-xs text-red-200 space-y-2">
              <p className="font-bold text-red-300">Final Verification:</p>
              <p>
                To confirm permanent deletion, please type <span className="bg-black/40 text-red-400 font-mono font-bold px-2 py-0.5 rounded border border-red-500/40">RESET</span> in the box below:
              </p>
            </div>

            <div>
              <input
                type="text"
                value={typedKeyword}
                onChange={(e) => setTypedKeyword(e.target.value)}
                placeholder="Type RESET to confirm"
                className="w-full bg-slate-900 font-mono font-bold text-center border border-red-500/60 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                autoFocus
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={typedKeyword.trim().toUpperCase() !== 'RESET'}
                className={`flex-1 font-bold py-3 rounded-xl shadow-lg transition-all cursor-pointer text-sm flex items-center justify-center space-x-2 ${
                  typedKeyword.trim().toUpperCase() === 'RESET'
                    ? 'bg-red-600 hover:bg-red-500 text-white cursor-pointer'
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>Permanently Erase Database</span>
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-3 rounded-xl font-semibold text-xs transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
