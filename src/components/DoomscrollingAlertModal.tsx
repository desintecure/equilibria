import React, { useEffect, useState } from 'react';
import { AlertTriangle, BookOpen, Clock, Footprints, RotateCcw, Smartphone } from 'lucide-react';

interface DoomscrollingAlertModalProps {
  isOpen: boolean;
  quote: string;
  hoursEstimate: number;
  onUpdateHours: (hours: number) => void;
  onConfirmKeep: () => void;
  onUndoMark: () => void;
}

const QUICK_HOURS = [1, 2, 4, 6, 8];

export const DoomscrollingAlertModal: React.FC<DoomscrollingAlertModalProps> = ({
  isOpen,
  quote,
  hoursEstimate,
  onUpdateHours,
  onConfirmKeep,
  onUndoMark,
}) => {
  const [inputVal, setInputVal] = useState<string>(String(hoursEstimate));

  useEffect(() => {
    setInputVal(String(hoursEstimate));
  }, [hoursEstimate, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const h = Math.min(24, Math.max(0.5, Number.isFinite(hoursEstimate) && hoursEstimate > 0 ? hoursEstimate : 6));
  const hoursPerWeek = h * 7;
  const hoursPerMonth = h * 30;
  const fullDaysPerMonth = (h * 30) / 24;
  const hoursPerYear = h * 365;
  const fullDaysPerYear = hoursPerYear / 24;
  const awakeDaysPerYear = hoursPerYear / 16;
  const treadmillWeeksPerYear = hoursPerWeek / 2.5; // 150 min = 2.5 h/week
  const booksPerYear = Math.floor(hoursPerYear / 10);

  const fmt = (n: number, decimals = 1) =>
    n.toLocaleString('pt-BR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });

  const handleInputChange = (val: string) => {
    setInputVal(val);
    const parsed = Number(val.trim().replace(',', '.'));
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 24) {
      onUpdateHours(parsed);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#4e1824]/55 backdrop-blur-sm animate-fadeIn"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
        paddingLeft: 'max(env(safe-area-inset-left, 0px), 16px)',
        paddingRight: 'max(env(safe-area-inset-right, 0px), 16px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="doom-alert-title"
    >
      <div className="w-full max-w-[420px] max-h-[92dvh] overflow-y-auto app-card-coral p-5 sm:p-6 space-y-4 text-left">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#d94b64] text-white flex items-center justify-center shrink-0 shadow-xs">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#d94b64] block">
              Alerta de Choque · Twitter / Feed
            </span>
            <h2
              id="doom-alert-title"
              className="text-lg font-extrabold text-[#7d1f32] leading-tight mt-0.5"
            >
              Você marcou que caiu no doomscrolling
            </h2>
          </div>
        </div>

        {/* Quote box */}
        <div className="bg-white/90 border border-[#f7bcc8] rounded-2xl p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#d94b64]">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Impacto real na atenção</span>
          </div>
          <p className="text-xs sm:text-sm font-bold text-[#6e1f30] leading-relaxed">
            “{quote}”
          </p>
        </div>

        {/* Interactive Calculator */}
        <div className="bg-white/90 border border-[#f7bcc8] rounded-2xl p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#7d1f32] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#d94b64]" />
              Quanto tempo por dia no feed?
            </span>
            <div className="flex items-center gap-1">
              <input
                type="text"
                inputMode="decimal"
                value={inputVal}
                onChange={(e) => handleInputChange(e.target.value)}
                onBlur={() => {
                  const parsed = Number(inputVal.trim().replace(',', '.'));
                  if (!Number.isFinite(parsed) || parsed <= 0 || parsed > 24) {
                    setInputVal(String(hoursEstimate));
                  }
                }}
                aria-label="Horas por dia no doomscrolling"
                className="w-14 bg-[#fff5f7] border border-[#f7bcc8] rounded-lg px-2 py-1 text-xs font-extrabold text-[#7d1f32] text-center focus:outline-none focus:border-[#d94b64]"
              />
              <span className="text-[11px] font-bold text-[#a64257]">h/dia</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_HOURS.map((val) => {
              const active = Math.abs(h - val) < 0.01;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setInputVal(String(val));
                    onUpdateHours(val);
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-extrabold border transition-all ${
                    active
                      ? 'bg-[#d94b64] text-white border-[#d94b64]'
                      : 'bg-[#fff5f7] text-[#9c2840] border-[#f7bcc8] hover:bg-[#ffe8ec]'
                  }`}
                >
                  {val}h
                </button>
              );
            })}
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="bg-[#fff5f7] border border-[#f7bcc8]/80 rounded-xl p-2.5">
              <p className="text-[10px] font-bold text-[#a64257] uppercase">Por semana</p>
              <p className="text-sm font-extrabold text-[#7d1f32]">
                {fmt(hoursPerWeek, hoursPerWeek % 1 === 0 ? 0 : 1)}h / sem
              </p>
            </div>
            <div className="bg-[#fff5f7] border border-[#f7bcc8]/80 rounded-xl p-2.5">
              <p className="text-[10px] font-bold text-[#a64257] uppercase">Por mês</p>
              <p className="text-sm font-extrabold text-[#7d1f32]">
                {fmt(hoursPerMonth, hoursPerMonth % 1 === 0 ? 0 : 1)}h / mês
              </p>
              <p className="text-[10px] font-semibold text-[#a64257]">
                {fmt(fullDaysPerMonth)} dias inteiros (24h)
              </p>
            </div>
            <div className="bg-[#ffe8ec] border border-[#f7bcc8] rounded-xl p-2.5">
              <p className="text-[10px] font-bold text-[#9c2840] uppercase">No ano (24h)</p>
              <p className="text-base font-extrabold text-[#d94b64]">
                {fmt(fullDaysPerYear)} dias
              </p>
              <p className="text-[10px] font-semibold text-[#9c2840]">inteiros perdidos</p>
            </div>
            <div className="bg-[#ffe8ec] border border-[#f7bcc8] rounded-xl p-2.5">
              <p className="text-[10px] font-bold text-[#9c2840] uppercase">No ano (acordada 16h)</p>
              <p className="text-base font-extrabold text-[#d94b64]">
                {fmt(awakeDaysPerYear)} dias
              </p>
              <p className="text-[10px] font-semibold text-[#9c2840]">de vida consciente</p>
            </div>
          </div>

          {/* Goal comparisons */}
          <div className="bg-[#fff5f7] border border-[#f7bcc8]/80 rounded-xl p-3 space-y-1.5 text-[11px] font-bold text-[#7d1f32]">
            <div className="flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 text-[#d94b64] shrink-0 mt-0.5" />
              <span>
                <strong>{Math.round(hoursPerYear).toLocaleString('pt-BR')} horas/ano</strong> jogadas fora no feed.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <Footprints className="w-3.5 h-3.5 text-[#d94b64] shrink-0 mt-0.5" />
              <span>
                Equivale a <strong>{fmt(treadmillWeeksPerYear)} semanas</strong> da sua meta de esteira (150 min/sem).
              </span>
            </div>
            <div className="flex items-start gap-2">
              <BookOpen className="w-3.5 h-3.5 text-[#d94b64] shrink-0 mt-0.5" />
              <span>
                Daria para ler cerca de <strong>{booksPerYear} livros/ano</strong>{' '}
                <span className="font-semibold text-[#a64257]">(estimativa de 10h por livro)</span>.
              </span>
            </div>
          </div>
        </div>

        {/* Footer buttons */}
        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onConfirmKeep}
            className="w-full py-3 px-4 rounded-full bg-[#d94b64] hover:bg-[#c53b54] text-white text-xs sm:text-sm font-extrabold shadow-md transition-all"
          >
            Entendi — fechar o Twitter agora
          </button>
          <button
            type="button"
            onClick={onUndoMark}
            className="w-full py-2 px-4 rounded-full bg-white border border-[#f7bcc8] text-[#9c2840] text-xs font-bold hover:bg-[#fff5f7] transition-all inline-flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Desfazer marcação
          </button>
        </div>
      </div>
    </div>
  );
};
