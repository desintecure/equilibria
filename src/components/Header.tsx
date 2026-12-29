import React from 'react';
import { Cloud, Zap } from 'lucide-react';

interface HeaderProps {
  summaryText: string;
}

export const Header: React.FC<HeaderProps> = ({ summaryText }) => {
  return (
    <header className="sticky top-0 z-30 bg-[#f2f7ff]/95 backdrop-blur-md px-4 pt-4 pb-3 border-b border-[#cde1ff]">
      <div className="max-w-md mx-auto flex items-center justify-between gap-2">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#e6f0ff] to-[#5289f6] flex items-center justify-center shadow-sm text-white shrink-0">
            <Cloud className="w-6 h-6 text-white stroke-[2.5]" />
          </div>
          <div className="text-left min-w-0">
            <h1 className="text-xl font-extrabold tracking-wide text-[#2a437e] leading-tight">
              Equilibra
            </h1>
            <p className="text-[11px] font-semibold text-[#6b8ec4] text-left truncate">
              {summaryText}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full border border-[#cde1ff] shadow-xs text-[11px] font-extrabold text-[#2a437e] shrink-0">
          <Zap className="w-3.5 h-3.5 text-[#5289f6] fill-[#5289f6]" />
          <span>Tudo ou nada</span>
        </div>
      </div>
    </header>
  );
};
