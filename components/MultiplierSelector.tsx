import React from 'react';
import { Multiplier } from '../types';

interface MultiplierSelectorProps {
  segment: number;
  onSelect: (multiplier: Multiplier) => void;
  onCancel: () => void;
}

const MultiplierSelector: React.FC<MultiplierSelectorProps> = ({ segment, onSelect, onCancel }) => {
  const isBull = segment === 25;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onCancel}>
      <div 
        className="w-full max-w-md bg-slate-800 rounded-t-2xl sm:rounded-2xl p-6 shadow-2xl border-t border-slate-700 transform transition-transform duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-center text-2xl font-bold text-white mb-6">
          Score : <span className="text-emerald-400">{segment}</span>
        </h3>
        
        <div className="grid grid-cols-3 gap-4 mb-4">
          <button
            onClick={() => onSelect(Multiplier.SINGLE)}
            className="flex flex-col items-center justify-center h-24 bg-slate-700 hover:bg-slate-600 active:bg-slate-500 rounded-xl transition-all border border-slate-600"
          >
            <span className="text-sm text-slate-400 uppercase font-semibold mb-1">{isBull ? 'Simple' : 'Simple'}</span>
            <span className="text-3xl font-bold text-white">{segment * 1}</span>
          </button>

          <button
            onClick={() => onSelect(Multiplier.DOUBLE)}
            className="flex flex-col items-center justify-center h-24 bg-rose-900/40 hover:bg-rose-900/60 active:bg-rose-900/80 rounded-xl transition-all border border-rose-800"
          >
            <span className="text-sm text-rose-300 uppercase font-semibold mb-1">Double</span>
            <span className="text-3xl font-bold text-white">{segment * 2}</span>
          </button>

          {!isBull && (
            <button
              onClick={() => onSelect(Multiplier.TRIPLE)}
              className="flex flex-col items-center justify-center h-24 bg-emerald-900/40 hover:bg-emerald-900/60 active:bg-emerald-900/80 rounded-xl transition-all border border-emerald-800"
            >
              <span className="text-sm text-emerald-300 uppercase font-semibold mb-1">Triple</span>
              <span className="text-3xl font-bold text-white">{segment * 3}</span>
            </button>
          )}
        </div>

        <button 
          onClick={onCancel}
          className="w-full py-4 text-slate-400 font-medium hover:text-white transition-colors"
        >
          Annuler
        </button>
      </div>
    </div>
  );
};

export default MultiplierSelector;