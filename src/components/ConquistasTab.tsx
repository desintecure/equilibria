import React from 'react';
import { UserSettings } from '../types';
import { CELEBRATION_IMAGES, CELEBRATION_MESSAGES } from '../data/celebrations';
import { Award, Sparkles, Lock } from 'lucide-react';

interface ConquistasTabProps {
  userSettings: UserSettings;
  productiveStreak: number;
}

export const ConquistasTab: React.FC<ConquistasTabProps> = ({ userSettings, productiveStreak }) => {
  const unlocked = userSettings.unlockedMilestones || [];
  // Standard milestones
  const milestones = [1, 5, 10, 30, 60, 90];

  return (
    <div className="pb-28 pt-4 px-4 max-w-md mx-auto space-y-4 text-left animate-fadeIn">
      {/* Header banner */}
      <div className="app-card p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#e6f0ff] to-[#5289f6] flex items-center justify-center text-white shrink-0 shadow-xs">
          <Award className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-[#2a437e]">Galeria de Conquistas</h2>
          <p className="text-xs font-semibold text-[#6b8ec4]">
            Sequência atual: <span className="text-[#5289f6] font-extrabold">{productiveStreak} dias</span> produtivos
          </p>
        </div>
      </div>

      {unlocked.length === 0 ? (
        <div className="app-card p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#e6f0ff] text-[#5289f6] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-extrabold text-[#2a437e]">Nenhuma conquista desbloqueada ainda</h3>
          <p className="text-xs font-semibold text-[#6b8ec4] max-w-xs mx-auto leading-relaxed">
            Complete dias produtivos (marcando 4 de 6 itens no checklist diário) para desbloquear marcos de 1, 5, 10, 30, 60 e 90 dias com GIFs e mensagens fofinhas do Ahof!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {milestones.map((m) => {
            const isUnlocked = unlocked.includes(m);
            if (!isUnlocked) return null; // Only show unlocked achievements as requested

            // Pick deterministic image and message for milestone
            const imgIndex = (m * 7) % CELEBRATION_IMAGES.length;
            const msgIndex = (m * 13) % CELEBRATION_MESSAGES.length;
            const imgSrc = CELEBRATION_IMAGES[imgIndex];
            const msgText = CELEBRATION_MESSAGES[msgIndex];

            return (
              <div key={m} className="app-card p-4 space-y-3 animate-fadeIn border-2 border-[#9be3c5] bg-gradient-to-br from-white to-[#f0faf5]">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#e7f9f1] text-[#1d9a6c] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Marco de {m} {m === 1 ? 'dia' : 'dias'}
                  </span>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1d9a6c]">
                    Desbloqueado ✓
                  </span>
                </div>

                <div className="w-full h-48 rounded-2xl overflow-hidden bg-[#e6f0ff] border border-[#cde1ff] shadow-xs relative">
                  <img
                    src={imgSrc}
                    alt={`Conquista ${m} dias`}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="bg-white/90 border border-[#cde1ff] rounded-2xl p-3 shadow-2xs">
                  <p className="text-xs font-bold text-[#2a437e] leading-relaxed text-center">
                    "{msgText}"
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
