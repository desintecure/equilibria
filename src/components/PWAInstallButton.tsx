import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="w-full py-2.5 px-4 rounded-full bg-[#5289f6] hover:bg-[#4178e8] text-white text-xs font-extrabold shadow-xs transition-all flex items-center justify-center gap-2"
      >
        <Download className="w-4 h-4" />
        Instalar aplicativo (PWA)
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="w-full py-2.5 px-4 rounded-full bg-[#e6f0ff] border border-[#cde1ff] text-[#2a437e] text-xs font-extrabold hover:bg-[#d6e4ff] transition-all flex items-center justify-center gap-2"
        >
          <Share className="w-4 h-4 text-[#5289f6]" />
          Instalar no iPhone / iPad
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c2f5c]/50 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="w-full max-w-sm bg-white border-2 border-[#cde1ff] rounded-3xl p-5 shadow-xl space-y-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#2a437e]">
                  Instalar na tela inicial (iOS)
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1 rounded-full text-[#6b8ec4] hover:bg-[#f2f7ff]"
                  aria-label="Fechar"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2 text-xs font-semibold text-[#2a437e] list-decimal list-inside">
                <li>Toque no ícone <strong>Compartilhar</strong> na barra do Safari.</li>
                <li>Role para baixo e toque em <strong>Adicionar à Tela de Início</strong>.</li>
                <li>Confirme em <strong>Adicionar</strong> para abrir como aplicativo.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-full bg-[#5289f6] text-white text-xs font-extrabold"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
