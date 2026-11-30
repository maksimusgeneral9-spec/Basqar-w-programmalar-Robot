import React from 'react';

interface TopBarProps {
  mode: 'levels' | 'sandbox';
  onModeChange: (mode: 'levels' | 'sandbox') => void;
  onOpenGuide: () => void;
  onResetAll: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  mode,
  onModeChange,
  onOpenGuide,
  onResetAll,
}) => {
  return (
    <header className="bg-[#0B1120]/90 backdrop-blur-md border-b border-slate-800/90 px-6 py-3.5 sticky top-0 z-30">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand wordmark */}
        <span className="font-display text-lg font-extrabold tracking-tight bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 bg-clip-text text-transparent whitespace-nowrap shrink-0">
          Basqarıw programmaları
        </span>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="flex items-center gap-6 text-sm font-medium">
          <button
            type="button"
            onClick={() => onModeChange('levels')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'levels'
                ? 'border-cyan-400 text-white font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-700'
            }`}
          >
            50 Tapsırma
          </button>
          <button
            type="button"
            onClick={() => onModeChange('sandbox')}
            className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'sandbox'
                ? 'border-cyan-400 text-white font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-700'
            }`}
          >
            Erkin maydan
          </button>
          <button
            type="button"
            onClick={onOpenGuide}
            className="py-1.5 border-b-2 border-transparent text-slate-400 hover:text-slate-100 hover:border-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Buyrıqlar qollanbası
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onResetAll}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-gradient-to-r from-cyan-400 to-sky-400 rounded-lg hover:from-cyan-300 hover:to-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.25)] active:scale-[0.99] transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            Qayta baslaw
          </button>
        </div>
      </div>
    </header>
  );
};
