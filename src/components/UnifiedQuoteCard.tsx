import React, { useMemo, useState } from 'react';
import { Zap, Target, ScrollText, RefreshCw } from 'lucide-react';
import {
  AHOF_QUOTES,
  FOCUS_QUOTES,
  MEMBER_AVATARS,
  QuoteFilter,
  UnifiedQuote,
  AhofQuote,
} from '../data/quotes';

interface UnifiedQuoteCardProps {
  studyPending: boolean;
  workoutPending: boolean;
}

export const UnifiedQuoteCard: React.FC<UnifiedQuoteCardProps> = ({
  studyPending,
  workoutPending,
}) => {
  const [filter, setFilter] = useState<QuoteFilter>('todas');
  const [index, setIndex] = useState<number>(0);

  // Build playlist based on active filter and exact rotation rules
  const playlist = useMemo<UnifiedQuote[]>(() => {
    let list: UnifiedQuote[] = [];
    if (filter === 'foco') {
      list = [...FOCUS_QUOTES];
    } else if (filter === 'ahof') {
      list = [...AHOF_QUOTES];
    } else {
      const matchingAhof = AHOF_QUOTES.filter(
        (q) =>
          (q.trigger === 'estudo' && studyPending) ||
          (q.trigger === 'treino' && workoutPending)
      );
      if (matchingAhof.length === 0) {
        list = [...FOCUS_QUOTES];
      } else {
        const interleaved: UnifiedQuote[] = [];
        const maxLen = Math.max(matchingAhof.length, FOCUS_QUOTES.length);
        for (let i = 0; i < maxLen; i++) {
          if (matchingAhof[i % matchingAhof.length] && i < matchingAhof.length * 4) {
            interleaved.push(matchingAhof[i % matchingAhof.length]);
          }
          if (i < FOCUS_QUOTES.length) {
            interleaved.push(FOCUS_QUOTES[i]);
          }
        }
        list = interleaved;
      }
    }
    // Fisher-Yates shuffle for random order
    const shuffled = [...list];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, [filter, studyPending, workoutPending]);

  const safeIndex = playlist.length > 0 ? index % playlist.length : 0;
  const currentQuote = playlist[safeIndex] || FOCUS_QUOTES[0];

  const handleNext = () => {
    setIndex((prev) => (prev + 1) % Math.max(1, playlist.length));
  };

  const handleFilterChange = (nextFilter: QuoteFilter) => {
    setFilter(nextFilter);
    setIndex(0);
  };

  const renderAvatar = () => {
    if (currentQuote.type === 'ahof') {
      const member = MEMBER_AVATARS[(currentQuote as AhofQuote).member] as { name: string; emoji: string; img: string };
      return (
        <div
          className="w-[52px] h-[52px] shrink-0 rounded-full border-2 border-[#ffd1dc] bg-[#ffe6ed] flex items-center justify-center overflow-hidden shadow-xs"
          title={member.name}
        >
          {member.img ? (
            <img
              src={member.img}
              alt={member.name}
              className="w-full h-full object-cover rounded-full"
            />
          ) : (
            // Enquanto MEMBER_AVATARS[membro].img estiver vazio, exibe o emoji.
            <span className="text-2xl leading-none select-none" role="img" aria-label={member.name}>
              {member.emoji}
            </span>
          )}
        </div>
      );
    }

    // Frases de foco: ícone neutro minimalista (NUNCA foto ou emoji de membro do AHOF)
    return (
      <div className="w-[52px] h-[52px] shrink-0 rounded-full border-2 border-[#ffd1dc] bg-gradient-to-br from-[#ffe6ed] to-[#ffd1dc] flex items-center justify-center text-[#ff758c] shadow-xs">
        {currentQuote.icon === 'zap' && <Zap className="w-5 h-5" />}
        {currentQuote.icon === 'target' && <Target className="w-5 h-5" />}
        {currentQuote.icon === 'scroll' && <ScrollText className="w-5 h-5" />}
      </div>
    );
  };

  const memberName =
    currentQuote.type === 'ahof' ? MEMBER_AVATARS[currentQuote.member].name : null;

  return (
    <div className="app-card p-4 space-y-3">
      {/* Top controls: pill filter + discreet Próxima */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex bg-[#fff0f3] p-1 rounded-full border border-[#ffd1dc]/70">
          {(
            [
              { id: 'todas', label: 'Todas' },
              { id: 'foco', label: 'Foco' },
              { id: 'ahof', label: 'AHOF' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleFilterChange(item.id)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                filter === item.id
                  ? 'bg-[#ff758c] text-white shadow-xs'
                  : 'text-[#a87380] hover:text-[#73404c]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold text-[#ff758c] bg-[#ffe6ed] hover:bg-[#ffd1dc] transition-all"
        >
          <RefreshCw className="w-3 h-3" />
          Próxima
        </button>
      </div>

      {/* Speech-bubble row */}
      <button
        type="button"
        onClick={handleNext}
        className="w-full text-left flex items-start gap-3 group focus:outline-none"
      >
        <div className="flex flex-col items-center shrink-0">
          {renderAvatar()}
          {memberName && (
            <span className="mt-1 text-[10px] font-extrabold text-[#ff758c] tracking-wide">
              {memberName}
            </span>
          )}
        </div>

        <div className="relative flex-1 min-w-0 bg-[#ffe6ed] group-hover:bg-[#ffd1dc] transition-colors border border-[#ffd1dc] rounded-2xl rounded-tl-sm px-3.5 py-3">
          <p className="text-[13px] leading-snug font-bold text-[#73404c] break-words">
            “{currentQuote.text}”
          </p>

          <div className="mt-1.5 flex items-center justify-between gap-2">
            {currentQuote.type === 'ahof' ? (
              <span className="text-[10px] font-bold text-[#a87380]">
                {currentQuote.trigger === 'estudo' ? 'Pilar: Estudo' : 'Pilar: Treino'}
              </span>
            ) : currentQuote.author ? (
              <span className="text-[11px] font-bold text-[#ff758c]">
                — {currentQuote.author}
              </span>
            ) : (
              <span className="text-[10px] font-bold text-[#a87380] uppercase tracking-wider">
                Lema
              </span>
            )}
            <span className="text-[10px] font-semibold text-[#a87380]/80">
              {safeIndex + 1}/{playlist.length}
            </span>
          </div>
        </div>
      </button>

      {/* Steven Audio Button */}
      <div className="pt-1">
        <button
          type="button"
          onClick={() => {
            const audio = new Audio('/assets/aistudio/ssstwitter.com_1798836896388_537efcdd.mp3');
            audio.play().catch((err) => console.log('Audio error:', err));
          }}
          className="w-full py-2.5 px-4 rounded-2xl bg-gradient-to-r from-[#ffe6ed] to-[#ffd1dc] hover:from-[#ffd1dc] hover:to-[#ffb6c1] border border-[#ff758c]/40 text-[#73404c] text-xs font-extrabold flex items-center justify-center gap-2 shadow-xs transition-all active:scale-95"
        >
          <span className="text-base animate-pulse">🦊🔊</span>
          <span>Ouvir Steven: "Noona, pare de relaxar!"</span>
        </button>
      </div>
    </div>
  );
};
