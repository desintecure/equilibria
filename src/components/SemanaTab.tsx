import React, { useState } from 'react';
import {
  WeekData,
  CalculatedWeekResult,
  UserSettings,
  WeekFormat,
} from '../types';
import { getWeeklyProductivitySummary } from '../utils/productivity';
import { formatDateStr } from '../utils/calculator';
import {
  Sparkles,
  Award,
  Flame,
  Dumbbell,
  Plus,
  Check,
  BookOpen,
  BookMarked,
  Smartphone,
  Target,
} from 'lucide-react';

interface SemanaTabProps {
  currentWeekData: WeekData;
  weeksData: Record<string, WeekData>;
  calculatedWeek: CalculatedWeekResult;
  userSettings: UserSettings;
  onUpdateWeekData: (updated: WeekData) => void;
  onApplyExtraToCalories: (calories: number, targetMode: 'free_day' | 'divide') => void;
}

export const SemanaTab: React.FC<SemanaTabProps> = ({
  currentWeekData,
  weeksData,
  calculatedWeek,
  userSettings,
  onUpdateWeekData,
  onApplyExtraToCalories,
}) => {
  const [extraName, setExtraName] = useState('');
  const [extraCalories, setExtraCalories] = useState<number | ''>('');
  const [extraMode, setExtraMode] = useState<'free_day' | 'divide'>('free_day');
  const [extraSuccessMsg, setExtraSuccessMsg] = useState(false);

  const totalConsumed = calculatedWeek.totalConsumedCalories;
  const totalTarget = calculatedWeek.totalTargetCalories;
  const remainingCalories = totalTarget - totalConsumed;
  const caloriePercent = Math.min(100, Math.round((totalConsumed / Math.max(1, totalTarget)) * 100));

  const totalExerciseDone = calculatedWeek.totalExerciseDone;
  const targetExercise = calculatedWeek.totalTargetExercise;
  const exercisePercent = Math.min(100, Math.round((totalExerciseDone / Math.max(1, targetExercise)) * 100));

  const weeklyProd = getWeeklyProductivitySummary(
    calculatedWeek.mondayDateStr,
    weeksData,
    userSettings
  );

  const handleFormatChange = (newFormat: WeekFormat) => {
    onUpdateWeekData({
      ...currentWeekData,
      format: newFormat,
    });
  };

  const extraKcalNum = extraCalories === '' ? 0 : Math.max(0, Number(extraCalories));
  const previewFreeDay = calculatedWeek.freeDayDateStr
    ? calculatedWeek.days[calculatedWeek.freeDayDateStr]?.effectiveCalories ?? (userSettings.freeDayValue || 2200)
    : userSettings.saturdayValue || 1800;
  const floor = userSettings.dailySafetyFloor || 1200;

  const handleAddExtra = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extraCalories || Number(extraCalories) <= 0) return;

    const kcal = Number(extraCalories);
    const newExtra = {
      id: Date.now().toString(),
      name: extraName.trim() || 'Item extra',
      calories: kcal,
      targetDate: formatDateStr(new Date()),
    };

    const extras = currentWeekData.extraItems
      ? [...currentWeekData.extraItems, newExtra]
      : [newExtra];

    onUpdateWeekData({
      ...currentWeekData,
      extraItems: extras,
    });

    onApplyExtraToCalories(kcal, extraMode);

    setExtraName('');
    setExtraCalories('');
    setExtraSuccessMsg(true);
    setTimeout(() => setExtraSuccessMsg(false), 3000);
  };

  return (
    <div className="pb-28 pt-4 px-4 max-w-md mx-auto space-y-4 text-left animate-fadeIn">
      {/* Weekly Circular Progress Card */}
      <div className="app-card p-6 flex flex-col items-center text-center relative overflow-hidden">
        <div className="w-full flex justify-start">
          <div className="bg-[#ffe6ed] px-3 py-1 rounded-full text-xs font-extrabold text-[#6b3a4a] inline-flex items-center gap-1.5 border border-[#ffb3c6]">
            <Target className="w-3.5 h-3.5 text-[#ff758c]" /> Banco Semanal
          </div>
        </div>

        {/* Circular SVG Ring */}
        <div className="relative w-48 h-48 my-3 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="42"
              className="stroke-[#ffe0e6]"
              strokeWidth="10"
              fill="none"
            />
            <circle
              cx="50"
              cy="50"
              r="42"
              className={`transition-all duration-700 ease-out ${
                remainingCalories < 0 ? 'stroke-[#d94b64]' : 'stroke-[#ff758c]'
              }`}
              strokeWidth="10"
              strokeDasharray={264}
              strokeDashoffset={264 - (264 * caloriePercent) / 100}
              strokeLinecap="round"
              fill="none"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
            <span className="text-2xl font-extrabold text-[#6b3a4a]">
              {totalConsumed.toLocaleString('pt-BR')}
            </span>
            <span className="text-xs font-semibold text-[#9c6375]">
              de {totalTarget.toLocaleString('pt-BR')} kcal
            </span>
            <span
              className={`text-[11px] font-extrabold mt-1 ${
                remainingCalories >= 0 ? 'text-[#ff758c]' : 'text-[#d94b64]'
              }`}
            >
              {remainingCalories >= 0
                ? `${remainingCalories.toLocaleString('pt-BR')} kcal restando`
                : `+${Math.abs(remainingCalories).toLocaleString('pt-BR')} kcal acima`}
            </span>
          </div>
        </div>

        {/* Exercise Bar */}
        <div className="w-full bg-[#fff0f3] p-4 rounded-2xl border border-[#ffb3c6] space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="text-[#6b3a4a] flex items-center gap-1.5">
              <Dumbbell className="w-3.5 h-3.5 text-[#ff758c]" /> Exercícios da Semana
            </span>
            <span className="text-[#9c6375]">
              {totalExerciseDone} / {targetExercise} min
            </span>
          </div>
          <div className="w-full h-3 bg-white rounded-full overflow-hidden p-0.5 border border-[#ffb3c6]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                exercisePercent >= 100
                  ? 'bg-[#3ecf8e]'
                  : 'bg-gradient-to-r from-[#ffb3c6] to-[#ff758c]'
              }`}
              style={{ width: `${exercisePercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* NEW: Weekly Productivity Summary Card */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-extrabold text-[#6b3a4a]">
                Produtividade da Semana
              </h4>
              <p className="text-[11px] font-semibold text-[#9c6375]">
                Consistência real de segunda a domingo
              </p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#ffe6ed] text-[#6b3a4a] shrink-0">
            {weeklyProd.productiveDays}/7 prod.
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl p-3 flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-[#ff758c] shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-[#9c6375] uppercase">Estudo</p>
              <p className="text-sm font-extrabold text-[#6b3a4a]">{weeklyProd.studiedDays}/7 dias</p>
            </div>
          </div>

          <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl p-3 flex items-center gap-2.5">
            <BookMarked className="w-4 h-4 text-[#ff758c] shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-[#9c6375] uppercase">Leitura</p>
              <p className="text-sm font-extrabold text-[#6b3a4a]">{weeklyProd.readDays}/7 dias</p>
            </div>
          </div>

          <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl p-3 flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-[#ff758c] shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-[#9c6375] uppercase">Hobbies</p>
              <p className="text-sm font-extrabold text-[#6b3a4a]">{weeklyProd.hobbyDays}/7 dias</p>
            </div>
          </div>

          <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl p-3 flex items-center gap-2.5">
            <Smartphone className="w-4 h-4 text-[#ff758c] shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-[#9c6375] uppercase">Sem Twitter</p>
              <p className="text-sm font-extrabold text-[#6b3a4a]">
                {weeklyProd.avoidedDoomscrollingDays}/7 dias
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Highlight Card: Next Free Day */}
      <div className="app-card p-5 bg-gradient-to-br from-[#ffe6ed]/60 to-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#fff8e6] border border-[#f5d892] flex items-center justify-center text-[#b7791f] shrink-0 shadow-xs">
            <Award className="w-5 h-5 fill-[#f5b942] text-[#b7791f]" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">
              Próximo Dia Livre Disponível
            </h4>
            <p className="text-xs font-extrabold text-[#ff758c]">
              {calculatedWeek.nextFreeDayText}
            </p>
          </div>
        </div>
      </div>

      {/* Weekly Status & Discipline Guide */}
      {calculatedWeek.weeklyAdvice && (
        <div className="app-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-extrabold text-[#6b3a4a]">
                Status da Semana
              </h4>
              <p
                className={`text-xs font-extrabold ${
                  remainingCalories < 0 ? 'text-[#d94b64]' : 'text-[#ff758c]'
                }`}
              >
                {calculatedWeek.weeklyAdvice.status}
              </p>
            </div>
          </div>

          <div className="space-y-2 pt-1 border-t border-[#ffb3c6]/60 text-xs">
            <div className="bg-[#fff0f3] p-3 rounded-2xl border border-[#ffb3c6]/60 space-y-1">
              <span className="font-extrabold text-[#6b3a4a] block">O que fazer:</span>
              <p className="text-[#4d6d9e] font-semibold">{calculatedWeek.weeklyAdvice.whatToDo}</p>
            </div>
            <div className="bg-[#ffe8ec]/60 p-3 rounded-2xl border border-[#f7bcc8] space-y-1">
              <span className="font-extrabold text-[#d94b64] block">O que não fazer:</span>
              <p className="text-[#7d1f32] font-semibold">{calculatedWeek.weeklyAdvice.whatNotToDo}</p>
            </div>
          </div>
        </div>
      )}

      {/* Week Format Selector */}
      <div className="app-card p-5 space-y-3">
        <h4 className="text-sm font-extrabold text-[#6b3a4a]">
          Formato da Semana
        </h4>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'sat_sun' as WeekFormat, label: 'Sáb livre + Dom ok' },
            { id: 'one_free' as WeekFormat, label: '1 dia bem livre' },
            { id: 'linear' as WeekFormat, label: 'Linear' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleFormatChange(opt.id)}
              className={`py-2.5 px-2 rounded-2xl text-[11px] font-extrabold transition-all border leading-tight ${
                (currentWeekData.format || 'sat_sun') === opt.id
                  ? 'bg-[#ffe6ed] border-[#ff758c] text-[#6b3a4a] shadow-xs'
                  : 'bg-white border-[#ffb3c6] text-[#9c6375]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Encaixar um extra Card */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c]">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">
              Encaixar um Extra
            </h4>
            <p className="text-[11px] font-semibold text-[#9c6375]">
              Lance o extra e veja o impacto antes de confirmar
            </p>
          </div>
        </div>

        <form onSubmit={handleAddExtra} className="space-y-3">
          <div className="grid grid-cols-12 gap-2">
            <input
              type="text"
              placeholder="Ex: Sorvete"
              value={extraName}
              onChange={(e) => setExtraName(e.target.value)}
              className="col-span-8 min-w-0 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-semibold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
            <input
              type="number"
              min="1"
              placeholder="Kcal"
              value={extraCalories}
              onChange={(e) =>
                setExtraCalories(e.target.value === '' ? '' : Number(e.target.value))
              }
              className="col-span-4 min-w-0 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setExtraMode('free_day')}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                extraMode === 'free_day'
                  ? 'bg-[#ffe6ed] border-[#ff758c] text-[#6b3a4a]'
                  : 'bg-white border-[#ffb3c6] text-[#9c6375]'
              }`}
            >
              Abater do Dia Livre
            </button>
            <button
              type="button"
              onClick={() => setExtraMode('divide')}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                extraMode === 'divide'
                  ? 'bg-[#ffe6ed] border-[#ff758c] text-[#6b3a4a]'
                  : 'bg-white border-[#ffb3c6] text-[#9c6375]'
              }`}
            >
              Dividir nos próximos
            </button>
          </div>

          {extraKcalNum > 0 && (
            <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-[11px] font-bold text-[#6b3a4a]">
              {extraMode === 'free_day'
                ? `Prévia: Dia Livre/maior meta cai de ${previewFreeDay} para ${Math.max(
                    floor,
                    previewFreeDay - extraKcalNum
                  )} kcal (piso ${floor} kcal).`
                : `Prévia: +${extraKcalNum} kcal somados hoje e divididos entre os dias abertos.`}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-2.5 bg-[#ff758c] hover:bg-[#ff5c89] text-white rounded-full text-xs font-extrabold shadow-xs transition-all flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Confirmar e descontar do banco
          </button>
        </form>

        {extraSuccessMsg && (
          <div className="bg-[#e7f9f1] border border-[#9be3c5] p-2.5 rounded-xl text-center text-xs font-extrabold text-[#1d9a6c] animate-fadeIn">
            Extra registrado e saldo recalculado.
          </div>
        )}

        {currentWeekData.extraItems && currentWeekData.extraItems.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-[#ffb3c6]">
            <span className="text-[11px] font-bold text-[#9c6375] block">
              Extras registrados na semana:
            </span>
            {currentWeekData.extraItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-xs bg-[#fff0f3] px-3 py-1.5 rounded-xl border border-[#ffb3c6]/60"
              >
                <span className="font-bold text-[#6b3a4a] truncate">{item.name}</span>
                <span className="font-extrabold text-[#ff758c] shrink-0">
                  +{item.calories} kcal
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Compact Mon-Sun List */}
      <div className="app-card p-5 space-y-3">
        <h4 className="text-sm font-extrabold text-[#6b3a4a]">
          Metas Calculadas da Semana
        </h4>
        <div className="space-y-2">
          {Object.values(calculatedWeek.days).map((dayCalc) => {
            const dObj = new Date(dayCalc.dateStr + 'T00:00:00');
            return (
              <div
                key={dayCalc.dateStr}
                className="p-3 bg-[#fff0f3] rounded-2xl border border-[#ffb3c6] flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-white flex items-center justify-center font-extrabold text-xs text-[#6b3a4a] border border-[#ffb3c6] shrink-0">
                    {dObj.getDate()}
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-extrabold text-[#6b3a4a] capitalize block truncate">
                      {dObj.toLocaleDateString('pt-BR', { weekday: 'long' })}
                    </span>
                    <p className="text-[10px] font-semibold text-[#9c6375] truncate">
                      {dayCalc.effectiveCalories} kcal · {dayCalc.effectiveExerciseMinutes} min
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {dayCalc.isFreeDay && (
                    <Award className="w-3.5 h-3.5 text-[#b7791f] fill-[#f5b942]" />
                  )}
                  {dayCalc.isCompletedNicely && (
                    <Check className="w-4 h-4 text-[#1d9a6c] stroke-[3]" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
