import React, { useMemo, useState } from 'react';
import {
  DayData,
  WeekData,
  CalculatedWeekResult,
  UserSettings,
} from '../types';
import {
  calcWeek,
  formatDateStr,
  getMondayOfWeek,
  addDays,
  formatFriendlyDate,
} from '../utils/calculator';
import {
  getDayDataSafe,
  evaluateDayProductivity,
} from '../utils/productivity';
import { ChevronLeft, ChevronRight, Award, Dumbbell, Check } from 'lucide-react';

interface AgendaTabProps {
  todayStr: string;
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  weeksData: Record<string, WeekData>;
  calculatedWeek: CalculatedWeekResult;
  userSettings: UserSettings;
  onUpdateDay: (dateStr: string, partial: Partial<DayData>) => void;
  onToggleFreeDay: (dateStr: string) => void;
  onEnableWeekendWorkout: (weekMondayStr: string) => void;
  onDoomscrollingFallen?: (dateStr: string) => void;
  showMoveFreeDayWarning: string | null;
  onCancelMoveFreeDay: () => void;
  onConfirmMoveFreeDay: (dateStr: string) => void;
}

export const AgendaTab: React.FC<AgendaTabProps> = ({
  todayStr,
  selectedDate,
  onSelectDate,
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
}) => {
  const [viewMode, setViewMode] = useState<'month' | 'week'>('month');
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(
    () => new Date(selectedDate + 'T00:00:00')
  );

  const selectedMondayStr = formatDateStr(
    getMondayOfWeek(new Date(selectedDate + 'T00:00:00'))
  );
  const selectedMondayDate = new Date(selectedMondayStr + 'T00:00:00');

  // Ensure displayed week calculation matches the currently selected date's week
  const activeWeekData: WeekData = weeksData[selectedMondayStr] || {
    weekStartDate: selectedMondayStr,
    format: 'sat_sun',
    days: {},
    extraItems: [],
  };

  const activeCalcWeek = useMemo(() => {
    if (calculatedWeek.mondayDateStr === selectedMondayStr) return calculatedWeek;
    return calcWeek(selectedMondayStr, activeWeekData, userSettings);
  }, [calculatedWeek, selectedMondayStr, activeWeekData, userSettings]);

  const minPillars = userSettings.productivityCfg?.minPillarsForProductiveDay || 1;

  const handlePrevPeriod = () => {
    if (viewMode === 'month') {
      const newM = new Date(currentMonthDate);
      newM.setMonth(newM.getMonth() - 1);
      setCurrentMonthDate(newM);
    } else {
      const prevMon = addDays(selectedMondayDate, -7);
      const prevStr = formatDateStr(prevMon);
      onSelectDate(prevStr);
      setCurrentMonthDate(prevMon);
    }
  };

  const handleNextPeriod = () => {
    if (viewMode === 'month') {
      const newM = new Date(currentMonthDate);
      newM.setMonth(newM.getMonth() + 1);
      setCurrentMonthDate(newM);
    } else {
      const nextMon = addDays(selectedMondayDate, 7);
      const nextStr = formatDateStr(nextMon);
      onSelectDate(nextStr);
      setCurrentMonthDate(nextMon);
    }
  };

  const handleJumpToday = () => {
    const today = new Date(todayStr + 'T00:00:00');
    setCurrentMonthDate(today);
    onSelectDate(todayStr);
  };

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const startingDayOfWeek = firstDayOfMonth.getDay();
  const totalDaysInMonth = lastDayOfMonth.getDate();

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
  ];

  // Cache weekly calculations for the visible month
  const monthWeeksCalc = useMemo(() => {
    const cache: Record<string, CalculatedWeekResult> = {};
    for (let dayNum = 1; dayNum <= totalDaysInMonth; dayNum++) {
      const dObj = new Date(year, month, dayNum);
      const monStr = formatDateStr(getMondayOfWeek(dObj));
      if (!cache[monStr]) {
        const wData: WeekData = weeksData[monStr] || {
          weekStartDate: monStr,
          format: 'sat_sun',
          days: {},
          extraItems: [],
        };
        cache[monStr] = calcWeek(monStr, wData, userSettings);
      }
    }
    return cache;
  }, [year, month, totalDaysInMonth, weeksData, userSettings]);

  // Calculate month statistics (count of days in month where checklist >= 4/6)
  const monthStats = useMemo(() => {
    let monthElapsed = 0;
    let productiveCount = 0;
    const nowStr = formatDateStr(new Date());
    for (let dayNum = 1; dayNum <= totalDaysInMonth; dayNum++) {
      const dObj = new Date(year, month, dayNum);
      const dStr = formatDateStr(dObj);
      if (dStr <= nowStr) {
        monthElapsed++;
        const raw = getDayDataSafe(weeksData, dStr, userSettings);
        const prod = evaluateDayProductivity(raw, minPillars);
        if (prod.isProductive) {
          productiveCount++;
        }
      }
    }
    const rate = monthElapsed > 0 ? Math.round((productiveCount / monthElapsed) * 100) : 0;
    return { monthElapsed, productiveCount, rate };
  }, [year, month, totalDaysInMonth, weeksData, userSettings, minPillars, todayStr]);

  // Calculate week statistics (count of days in selected week where checklist >= 4/6)
  const weekStats = useMemo(() => {
    let weekElapsed = 0;
    let productiveCount = 0;
    const nowStr = formatDateStr(new Date());
    Object.values(activeCalcWeek.days).forEach((dCalc) => {
      if (dCalc.dateStr <= nowStr) {
        weekElapsed++;
        const raw = getDayDataSafe(weeksData, dCalc.dateStr, userSettings);
        const prod = evaluateDayProductivity(raw, minPillars);
        if (prod.isProductive) {
          productiveCount++;
        }
      }
    });
    return { weekElapsed, productiveCount };
  }, [activeCalcWeek, weeksData, userSettings, minPillars, todayStr]);

  return (
    <div className="pb-28 pt-4 px-4 max-w-md mx-auto space-y-4 text-left animate-fadeIn">
      {/* Weekly & Monthly Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="app-card p-3.5 space-y-1">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9c6375]">
            Resumo da Semana
          </p>
          <p className={`text-xl font-extrabold ${weekStats.productiveCount >= 4 ? 'text-[#1d9a6c]' : 'text-[#d94b64]'}`}>
            {weekStats.productiveCount}/6 <span className="text-xs font-bold text-[#9c6375]">dias</span>
          </p>
          <p className="text-[11px] font-semibold text-[#9c6375]">
            Meta de 6 dias produtivos
          </p>
        </div>

        <div className="app-card p-3.5 space-y-1">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9c6375]">
            Resumo do Mês
          </p>
          <p className={`text-xl font-extrabold ${monthStats.productiveCount >= 15 ? 'text-[#1d9a6c]' : 'text-[#d94b64]'}`}>
            {monthStats.productiveCount} <span className="text-xs font-bold text-[#9c6375]">dias produtivos</span>
          </p>
          <p className="text-[11px] font-semibold text-[#9c6375]">
            {monthStats.productiveCount >= 15 ? 'Ritmo forte!' : 'Meta: 15+ dias'}
          </p>
        </div>
      </div>

      {/* Switcher & Header Controls */}
      <div className="app-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex bg-[#fff0f3] p-1 rounded-full border border-[#ffb3c6]/70">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                viewMode === 'month'
                  ? 'bg-[#ff758c] text-white shadow-xs'
                  : 'text-[#9c6375]'
              }`}
            >
              Mês
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                viewMode === 'week'
                  ? 'bg-[#ff758c] text-white shadow-xs'
                  : 'text-[#9c6375]'
              }`}
            >
              Semana
            </button>
          </div>
          <button
            type="button"
            onClick={handleJumpToday}
            className="text-xs font-bold px-3.5 py-1.5 bg-[#ffe6ed] text-[#6b3a4a] rounded-full hover:bg-[#ffd1dc] transition-all border border-[#ffb3c6]"
          >
            Hoje
          </button>
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={handlePrevPeriod}
            className="w-9 h-9 rounded-full bg-[#fff0f3] border border-[#ffb3c6] flex items-center justify-center text-[#6b3a4a] hover:bg-[#ffe6ed] transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h2 className="text-base font-extrabold text-[#6b3a4a] capitalize">
            {viewMode === 'month'
              ? `${monthNames[month]} de ${year}`
              : `Semana de ${selectedMondayDate.toLocaleDateString('pt-BR', {
                  day: 'numeric',
                  month: 'short',
                })}`}
          </h2>
          <button
            type="button"
            onClick={handleNextPeriod}
            className="w-9 h-9 rounded-full bg-[#fff0f3] border border-[#ffb3c6] flex items-center justify-center text-[#6b3a4a] hover:bg-[#ffe6ed] transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Calendar Grid */}
        {viewMode === 'month' && (
          <div className="pt-1 space-y-2">
            <div className="grid grid-cols-7 text-center text-xs font-extrabold text-[#9c6375]">
              <span>D</span><span>S</span><span>T</span><span>Q</span><span>Q</span><span>S</span><span>S</span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {Array.from({ length: startingDayOfWeek }).map((_, i) => (
                <div key={`empty-${i}`} className="h-14" />
              ))}

              {Array.from({ length: totalDaysInMonth }).map((_, i) => {
                const dayNum = i + 1;
                const dObj = new Date(year, month, dayNum);
                const dStr = formatDateStr(dObj);
                const monStr = formatDateStr(getMondayOfWeek(dObj));
                const isSelected = selectedDate === dStr;
                const isToday = todayStr === dStr;
                const isPast = dStr < todayStr;
                const dayCalc = monthWeeksCalc[monStr]?.days?.[dStr];
                const dayRaw = getDayDataSafe(weeksData, dStr, userSettings);
                const prod = evaluateDayProductivity(dayRaw, minPillars);

                const isFree = dayCalc?.isFreeDay && Boolean(weeksData[monStr]?.days?.[dStr]?.isFreeDay);
                const calPct =
                  dayCalc && dayCalc.effectiveCalories > 0 && dayCalc.consumedCalories > 0
                    ? Math.min(100, Math.round((dayCalc.consumedCalories / dayCalc.effectiveCalories) * 100))
                    : 0;
                const calOver = dayCalc && dayCalc.consumedCalories > dayCalc.effectiveCalories + 50;
                const isZeroedPast = isPast && !prod.isProductive && !prod.caloriesLogged;

                return (
                  <button
                    key={dStr}
                    type="button"
                    onClick={() => onSelectDate(dStr)}
                    className={`h-14 rounded-2xl flex flex-col items-center justify-between py-1.5 px-1 relative transition-all border ${
                      isSelected
                        ? 'border-[#ff758c] bg-[#ffe6ed] shadow-xs ring-2 ring-[#ff758c]/25'
                        : isZeroedPast
                        ? 'border-[#f7bcc8] bg-[#ffe8ec]/75 hover:border-[#d94b64]'
                        : prod.isProductive
                        ? 'border-[#9be3c5] bg-[#e7f9f1]/70 hover:border-[#3ecf8e]'
                        : isToday
                        ? 'border-[#ff758c]/60 bg-white'
                        : 'border-[#d4e3fc] bg-white hover:border-[#ff758c]'
                    }`}
                  >
                    <span
                      className={`text-[11px] font-extrabold leading-none ${
                        isSelected
                          ? 'text-[#ff758c]'
                          : isZeroedPast
                          ? 'text-[#d94b64]'
                          : 'text-[#6b3a4a]'
                      }`}
                    >
                      {dayNum}
                    </span>

                    {/* Icons row */}
                    <div className="flex items-center justify-center gap-0.5 h-3">
                      {isFree && (
                        <Award className="w-2.5 h-2.5 text-[#b7791f] fill-[#f5b942]" />
                      )}
                      {prod.exercised && (
                        <Dumbbell className="w-2.5 h-2.5 text-[#ff758c]" />
                      )}
                      {prod.isProductive && (
                        <Check className="w-2.5 h-2.5 text-[#1d9a6c] stroke-[3]" />
                      )}
                      {isZeroedPast && !prod.isProductive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#d94b64]" />
                      )}
                    </div>

                    {/* Mini calorie progress bar */}
                    <div className="w-full h-1 bg-[#ffe6ed] rounded-full overflow-hidden">
                      {calPct > 0 && (
                        <div
                          className={`h-full rounded-full ${
                            calOver ? 'bg-[#d94b64]' : 'bg-[#ff758c]'
                          }`}
                          style={{ width: `${calPct}%` }}
                        />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Subtle legend */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-[10px] font-bold text-[#9c6375]">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#e7f9f1] border border-[#9be3c5]" />
                Produtivo (4/6)
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffe8ec] border border-[#f7bcc8]" />
                Zerado
              </span>
              <span className="inline-flex items-center gap-1">
                <Award className="w-2.5 h-2.5 text-[#b7791f] fill-[#f5b942]" />
                Livre
              </span>
              <span className="inline-flex items-center gap-1">
                <Dumbbell className="w-2.5 h-2.5 text-[#ff758c]" />
                Treino
              </span>
            </div>
          </div>
        )}

        {/* Week view */}
        {viewMode === 'week' && (
          <div className="space-y-2 pt-1">
            {Object.values(activeCalcWeek.days).map((dayCalc) => {
              const dObj = new Date(dayCalc.dateStr + 'T00:00:00');
              const isSelected = selectedDate === dayCalc.dateStr;
              const raw = getDayDataSafe(weeksData, dayCalc.dateStr, userSettings);
              const prod = evaluateDayProductivity(raw, minPillars);
              const isPast = dayCalc.dateStr < todayStr;
              const isZeroed = isPast && !prod.isProductive && !prod.caloriesLogged;

              return (
                <div
                  key={dayCalc.dateStr}
                  className={`w-full p-3 rounded-2xl flex items-center justify-between gap-2 transition-all border text-left ${
                    isSelected
                      ? 'border-[#ff758c] bg-[#ffe6ed]'
                      : isZeroed
                      ? 'border-[#f7bcc8] bg-[#ffe8ec]/70'
                      : 'border-[#d4e3fc] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#fff0f3] border border-[#ffb3c6] flex flex-col items-center justify-center font-bold text-xs text-[#6b3a4a] shrink-0">
                      <span>{dObj.getDate()}</span>
                      <span className="text-[10px] text-[#9c6375] uppercase">
                        {dObj
                          .toLocaleDateString('pt-BR', { weekday: 'short' })
                          .replace('.', '')}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#6b3a4a] flex items-center gap-1 capitalize truncate">
                        {dayCalc.isFreeDay && raw.isFreeDay && (
                          <Award className="w-3 h-3 text-[#b7791f] fill-[#f5b942] shrink-0" />
                        )}
                        <span className="truncate">{formatFriendlyDate(dObj)}</span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#9c6375] truncate">
                        {dayCalc.consumedCalories > 0
                          ? `${dayCalc.consumedCalories} / ${dayCalc.effectiveCalories} kcal`
                          : `${dayCalc.effectiveCalories} kcal meta`}{' '}
                        · {dayCalc.exerciseStatus === 'feito' ? 'Treino feito' : `${dayCalc.effectiveExerciseMinutes} min`}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                      prod.isProductive
                        ? 'bg-[#e7f9f1] text-[#1d9a6c]'
                        : isZeroed
                        ? 'bg-[#ffe8ec] text-[#d94b64]'
                        : 'bg-[#ffe6ed] text-[#9c6375]'
                    }`}
                  >
                    {prod.checklistDone}/6
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
