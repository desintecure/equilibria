import React, { useMemo } from 'react';
import {
  DayData,
  WeekData,
  CalculatedWeekResult,
  UserSettings,
} from '../types';
import {
  getDayDataSafe,
  getRealityCheckStats,
} from '../utils/productivity';
import { formatDateStr, formatFriendlyDate } from '../utils/calculator';
import { BRUTAL_REALITY_QUOTES } from '../data/celebrations';
import { UnifiedQuoteCard } from './UnifiedQuoteCard';
import { DailyChecklist } from './DailyChecklist';
import { AlertTriangle, BookOpen, Dumbbell, Save, CheckCircle2 } from 'lucide-react';

interface HojeTabProps {
  todayStr: string;
  weeksData: Record<string, WeekData>;
  calculatedWeek: CalculatedWeekResult;
  userSettings: UserSettings;
  onUpdateDay: (dateStr: string, partial: Partial<DayData>) => void;
  onToggleFreeDay: (dateStr: string) => void;
  onEnableWeekendWorkout: () => void;
  onDoomscrollingFallen?: (dateStr: string) => void;
  showMoveFreeDayWarning: string | null;
  onCancelMoveFreeDay: () => void;
  onConfirmMoveFreeDay: (dateStr: string) => void;
  onSaveManual?: () => void;
  saveSuccess?: boolean;
  productiveStreak?: number;
}

export const HojeTab: React.FC<HojeTabProps> = ({
  todayStr,
  weeksData,
  calculatedWeek,
  userSettings,
  onUpdateDay,
  onToggleFreeDay,
  onEnableWeekendWorkout,
  onDoomscrollingFallen,
  showMoveFreeDayWarning,
  onCancelMoveFreeDay,
  onConfirmMoveFreeDay,
  onSaveManual,
  saveSuccess,
  productiveStreak = 0,
}) => {
  const todayDay = getDayDataSafe(weeksData, todayStr, userSettings);
  const todayCalc =
    calculatedWeek.days[todayStr] ||
    Object.values(calculatedWeek.days)[0];

  const stats = getRealityCheckStats(weeksData, userSettings, todayStr);
  const { consecutiveZeroDays, daysSinceStudy, daysSinceWorkout, shouldTriggerAlert, todaySummary } = stats;

  const studyPending = !todaySummary.studied;
  const workoutPending =
    todayDay.exerciseStatus !== 'descanso' && !todaySummary.exercised;

  const badgeClasses =
    todaySummary.statusLabel === 'ZERADO'
      ? 'bg-[#ffe8ec] text-[#d94b64] border-[#f7bcc8]'
      : todaySummary.statusLabel === 'CUMPRIDO'
      ? 'bg-[#e7f9f1] text-[#1d9a6c] border-[#9be3c5]'
      : 'bg-[#ffe6ed] text-[#6b3a4a] border-[#ffb3c6]';

  const todayFormatted = formatFriendlyDate(new Date(todayStr + 'T00:00:00'));

  const brutalAlertMessage = useMemo(() => {
    const quotes = BRUTAL_REALITY_QUOTES;
    const idx = Math.floor(Math.random() * quotes.length);
    const template = quotes[idx] || quotes[0];
    return template.replace(/\{z\}/g, String(consecutiveZeroDays));
  }, [consecutiveZeroDays]);

  return (
    <div className="pb-28 pt-4 px-4 max-w-md mx-auto space-y-4 text-left animate-fadeIn">
      {/* Green encouragement message when user has at least 1 productive day streak */}
      {productiveStreak >= 1 && (
        <div className="bg-[#e7f9f1] border border-[#9be3c5] rounded-2xl p-4 flex items-center gap-3 shadow-xs animate-fadeIn">
          <div className="w-9 h-9 rounded-xl bg-[#1d9a6c] text-white flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1d9a6c]">
              Parabéns pelo pequeno esforço! 🌿
            </p>
            <p className="text-xs font-bold text-[#146b4b] mt-0.5 leading-snug">
              Você saiu do zero ({productiveStreak} {productiveStreak === 1 ? 'dia produtivo consecutivo' : 'dias produtivos consecutivos'}). Sair da inércia é a vitória mais importante. Continue firme!
            </p>
          </div>
        </div>
      )}

      {/* Reality check coral alert ONLY when productiveStreak === 0 and consecutiveZeroDays >= 7 (more than a week) */}
      {productiveStreak === 0 && consecutiveZeroDays >= 7 && (
        <div className="app-card-coral p-4 space-y-2.5 animate-fadeIn">
          <div className="flex items-start gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#d94b64] text-white flex items-center justify-center shrink-0 shadow-xs">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#d94b64]">
                Choque de realidade · {consecutiveZeroDays} dias seguidos no zero
              </p>
              <p className="text-xs font-bold text-[#7d1f32] mt-1 leading-snug">
                {brutalAlertMessage}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top status strip: date, status badge, discreet delay counters */}
      <div className="app-card px-4 py-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9c6375]">
              Hoje · {todayFormatted}
            </p>
            <p className="text-xs font-extrabold text-[#6b3a4a]">
              {todaySummary.checklistDone}/6 itens · {todaySummary.pillarsDone}/4 pilares
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-extrabold border shrink-0 ${badgeClasses}`}
          >
            {todaySummary.statusLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 border-t border-[#ffb3c6]/60 text-[11px] font-bold">
          <span
            className={`inline-flex items-center gap-1 ${
              daysSinceStudy > 0 ? 'text-[#d94b64]' : 'text-[#1d9a6c]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            {todaySummary.studied
              ? 'Estudo cumprido hoje'
              : daysSinceStudy === 0
              ? 'Estudo pendente hoje'
              : `${daysSinceStudy} ${daysSinceStudy === 1 ? 'dia' : 'dias'} sem estudar`}
          </span>
          <span className="text-[#ffb3c6]">•</span>
          <span
            className={`inline-flex items-center gap-1 ${
              daysSinceWorkout > 0 ? 'text-[#d94b64]' : 'text-[#1d9a6c]'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" />
            {todaySummary.exercised
              ? 'Treino cumprido hoje'
              : daysSinceWorkout === 0
              ? 'Treino pendente hoje'
              : `${daysSinceWorkout} ${daysSinceWorkout === 1 ? 'dia' : 'dias'} sem treinar`}
          </span>
        </div>
      </div>

      {/* Unified Focus + Locked AHOF Quote Bubble */}
      <UnifiedQuoteCard
        studyPending={studyPending}
        workoutPending={workoutPending}
      />

      {/* Full Daily Checklist */}
      <DailyChecklist
        dateStr={todayStr}
        dayRaw={todayDay}
        dayCalc={todayCalc}
        calculatedWeek={calculatedWeek}
        userSettings={userSettings}
        onUpdateDay={onUpdateDay}
        onToggleFreeDay={onToggleFreeDay}
        onEnableWeekendWorkout={onEnableWeekendWorkout}
        onDoomscrollingFallen={onDoomscrollingFallen}
        showMoveFreeDayWarning={showMoveFreeDayWarning}
        onCancelMoveFreeDay={onCancelMoveFreeDay}
        onConfirmMoveFreeDay={onConfirmMoveFreeDay}
        compactHeader
      />

      {/* Manual Save Footer Button */}
      {onSaveManual && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onSaveManual}
            className={`w-full py-3.5 px-4 rounded-2xl border text-xs font-extrabold transition-all shadow-md flex items-center justify-center gap-2 ${
              saveSuccess
                ? 'bg-[#e7f9f1] text-[#1d9a6c] border-[#9be3c5]'
                : 'bg-gradient-to-r from-[#ff758c] to-[#ff758c] hover:from-[#ff5c89] hover:to-[#ff5c89] text-white border-transparent'
            }`}
          >
            {saveSuccess ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Progresso salvo com sucesso!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Salvar progresso</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
};

export { formatDateStr };
