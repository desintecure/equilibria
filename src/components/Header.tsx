import React from 'react';
import { Heart, Calendar } from 'lucide-react';

interface HeaderProps {
  summaryText: string;
}

export const Header: React.FC<HeaderProps> = ({ summaryText }) => {
  return (
    <header className="sticky top-0 z-30 bg-[#fff0f3]/95 backdrop-blur-md px-4 pt-3 pb-3 border-b-2 border-dashed border-[#ffb3c6]">
      <div className="max-w-md mx-auto space-y-2">
        {/* Browser address bar style */}
        <div className="bg-white/95 border border-[#ffb3c6] rounded-full px-3.5 py-1 flex items-center justify-between text-[10px] font-space-mono text-[#9c6375] shadow-2xs">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-[#ff758c] text-xs">🔒</span>
            <span className="truncate">www.equilibra.app</span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-[#ff758c]">
            <span>—</span>
            <span>□</span>
            <span>✕</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-3xl bg-gradient-to-br from-[#ffe0e6] to-[#ff758c] flex items-center justify-center shadow-md text-white shrink-0 border-2 border-white">
              <span className="text-xl">🧸🎀</span>
            </div>
            <div className="text-left min-w-0">
              <h1 className="text-lg font-extrabold tracking-wide text-[#6b3a4a] leading-tight flex items-center gap-1.5 font-space-mono">
                <span>Equilibra</span>
                <span className="text-xs">🍓</span>
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-full border-2 border-[#ffb3c6] shadow-xs text-[10px] font-extrabold text-[#6b3a4a] shrink-0 font-space-mono">
            <Heart className="w-3.5 h-3.5 text-[#ff758c] fill-[#ff758c]" />
            <span>Metas</span>
          </div>
        </div>

        {/* Free day suggestion row placed below cleanly without truncation */}
        <div className="bg-[#ffe6ed] border border-[#ffb3c6] rounded-xl px-3 py-1.5 flex items-center gap-2 text-xs font-bold text-[#6b3a4a] font-space-mono">
          <Calendar className="w-3.5 h-3.5 text-[#ff758c] shrink-0" />
          <span className="leading-snug break-words">{summaryText}</span>
        </div>
      </div>
    </header>
  );
};
