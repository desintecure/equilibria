import React, { useEffect, useState } from 'react';
import { CELEBRATION_IMAGES, getCelebrationCopy } from '../data/celebrations';
import { Sparkles, Zap, PartyPopper, Loader2 } from 'lucide-react';

interface CelebrationModalProps {
  isOpen: boolean;
  milestone: number;
  isWelcome?: boolean;
  isTest?: boolean;
  imageIndex: number;
  customMessage?: string;
  onClose: () => void;
}

const SPARKLES = [
  { left: '8%', top: '12%', delay: '0s', size: '8px', color: '#5289f6' },
  { left: '22%', top: '6%', delay: '0.25s', size: '6px', color: '#f5b942' },
  { left: '84%', top: '10%', delay: '0.1s', size: '9px', color: '#5289f6' },
  { left: '91%', top: '28%', delay: '0.4s', size: '6px', color: '#3ecf8e' },
  { left: '5%', top: '42%', delay: '0.55s', size: '7px', color: '#9cc0ff' },
  { left: '78%', top: '76%', delay: '0.3s', size: '6px', color: '#f5b942' },
  { left: '14%', top: '82%', delay: '0.15s', size: '8px', color: '#3ecf8e' },
  { left: '92%', top: '62%', delay: '0.5s', size: '7px', color: '#9cc0ff' },
];

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  isOpen,
  milestone,
  isWelcome = false,
  isTest = false,
  imageIndex,
  customMessage,
  onClose,
}) => {
  // Start with .gif for maximum compatibility across mobile browsers while keeping exact .gifv list intact
  const [imgStage, setImgStage] = useState<'gif' | 'gifv' | 'fallback'>('gif');
  const [isImgLoading, setIsImgLoading] = useState(true);

  const safeIdx =
    imageIndex >= 0 && imageIndex < CELEBRATION_IMAGES.length ? imageIndex : 0;
  const rawUrl = CELEBRATION_IMAGES[safeIdx];
  const gifUrl = rawUrl.replace(/\.gifv(\?.*)?$/i, '.gif$1');
  const currentUrl =
    imgStage === 'gif' ? gifUrl : imgStage === 'gifv' ? rawUrl : '';

  useEffect(() => {
    setImgStage('gif');
    setIsImgLoading(true);
  }, [rawUrl, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const copy = getCelebrationCopy(milestone, isWelcome, customMessage);

  const handleImgLoad = () => {
    setIsImgLoading(false);
  };

  const handleImgError = () => {
    setImgStage((prev) => {
      if (prev === 'gif' && rawUrl !== gifUrl) {
        setIsImgLoading(true);
        return 'gifv';
      }
      setIsImgLoading(false);
      return 'fallback';
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c2f5c]/55 backdrop-blur-sm animate-fadeIn"
      style={{
        paddingTop: 'max(env(safe-area-inset-top, 0px), 16px)',
        paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)',
        paddingLeft: 'max(env(safe-area-inset-left, 0px), 16px)',
        paddingRight: 'max(env(safe-area-inset-right, 0px), 16px)',
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
    >
      <div className="relative w-full max-w-[420px] max-h-[92dvh] overflow-y-auto bg-white border-2 border-[#cde1ff] rounded-[32px] shadow-2xl p-5 sm:p-6 text-center space-y-4">
        {/* Subtle CSS confetti / sparkles respecting prefers-reduced-motion */}
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[30px]"
          aria-hidden="true"
        >
          {SPARKLES.map((s, idx) => (
            <span
              key={idx}
              className="celebration-sparkle absolute rounded-full opacity-75"
              style={{
                left: s.left,
                top: s.top,
                width: s.size,
                height: s.size,
                backgroundColor: s.color,
                animationDelay: s.delay,
              }}
            />
          ))}
        </div>

        {/* Badge pill */}
        <div className="relative flex items-center justify-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#e6f0ff] border border-[#cde1ff] text-[#2a437e] text-[10px] font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#5289f6]" />
            {isTest ? `PRÉVIA · ${copy.badge}` : copy.badge}
          </span>
        </div>

        {/* Title & Message */}
        <div className="relative space-y-1.5">
          <h2
            id="celebration-title"
            className="text-xl sm:text-2xl font-extrabold text-[#2a437e] leading-tight"
          >
            {copy.title}
          </h2>
          <p className="text-xs sm:text-sm font-semibold text-[#6b8ec4] leading-relaxed">
            {copy.message}
          </p>
        </div>

        {/* Responsive vertical image frame (single surprise image per achievement) */}
        <div className="relative w-full max-w-[300px] mx-auto rounded-2xl overflow-hidden bg-[#f2f7ff] border border-[#cde1ff] flex items-center justify-center min-h-[220px] max-h-[45dvh]">
          {imgStage !== 'fallback' ? (
            <>
              {isImgLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#f2f7ff] z-10 px-4">
                  <Loader2 className="w-7 h-7 text-[#5289f6] animate-spin" />
                  <p className="text-[11px] font-bold text-[#6b8ec4]">
                    Carregando surpresa...
                  </p>
                </div>
              )}
              <img
                key={`${rawUrl}-${imgStage}`}
                src={currentUrl}
                alt={copy.title}
                onLoad={handleImgLoad}
                onError={handleImgError}
                className={`w-auto h-auto max-w-full max-h-[45dvh] object-contain block transition-opacity duration-300 ${
                  isImgLoading ? 'opacity-0' : 'opacity-100'
                }`}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            </>
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 py-10 px-6 text-center">
              <div className="w-16 h-16 rounded-full bg-[#e6f0ff] border border-[#cde1ff] flex items-center justify-center text-[#5289f6]">
                <PartyPopper className="w-8 h-8" />
              </div>
              <p className="text-sm font-extrabold text-[#2a437e]">
                Sequência mantida com sucesso!
              </p>
              <p className="text-[11px] font-semibold text-[#6b8ec4]">
                Não deu para carregar a imagem agora, mas o marco é real.
              </p>
            </div>
          )}
        </div>

        {/* Single primary action button (no manual image switcher) */}
        <div className="relative pt-1">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 px-5 rounded-full bg-gradient-to-r from-[#5289f6] to-[#3f78ee] hover:from-[#4178e8] hover:to-[#3368d6] text-white text-sm font-extrabold shadow-md transition-all flex items-center justify-center gap-1.5"
          >
            <span>Continuar firme</span>
            <Zap className="w-4 h-4 fill-white" />
          </button>
        </div>
      </div>
    </div>
  );
};
