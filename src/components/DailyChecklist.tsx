import React, { useState } from 'react';
import {
  DayData,
  CalculatedDayResult,
  CalculatedWeekResult,
  UserSettings,
  StudySubject,
  StudySession,
  HobbyType,
} from '../types';
import { evaluateDayProductivity } from '../utils/productivity';
import { formatFriendlyDate } from '../utils/calculator';
import {
  BookOpen,
  BookMarked,
  Sparkles,
  Smartphone,
  Dumbbell,
  Flame,
  Award,
  AlertCircle,
  Plus,
  Trash2,
  Check,
  CheckCircle2,
  XCircle,
  Save,
  Send,
} from 'lucide-react';

const STUDY_SUBJECTS: StudySubject[] = [
  'Pedagogia',
  'Inglês',
  'Matemática',
  'CNH',
  'Outros',
];

const HOBBIES_LIST: HobbyType[] = ['Escrita', 'Música', 'Dança', 'Outro'];

interface DailyChecklistProps {
  dateStr: string;
  dayRaw: DayData;
  dayCalc: CalculatedDayResult;
  calculatedWeek: CalculatedWeekResult;
  userSettings: UserSettings;
  onUpdateDay: (dateStr: string, partial: Partial<DayData>) => void;
  onToggleFreeDay: (dateStr: string) => void;
  onEnableWeekendWorkout?: () => void;
  onDoomscrollingFallen?: (dateStr: string) => void;
  showMoveFreeDayWarning: string | null;
  onCancelMoveFreeDay: () => void;
  onConfirmMoveFreeDay: (dateStr: string) => void;
  compactHeader?: boolean;
}

export const DailyChecklist: React.FC<DailyChecklistProps> = ({
  dateStr,
  dayRaw,
  dayCalc,
  calculatedWeek,
  userSettings,
  onUpdateDay,
  onToggleFreeDay,
  onEnableWeekendWorkout,
  onDoomscrollingFallen,
  showMoveFreeDayWarning,
  onCancelMoveFreeDay,
  onConfirmMoveFreeDay,
  compactHeader = false,
}) => {
  const [newSubject, setNewSubject] = useState<StudySubject>('Pedagogia');
  const [customSubject, setCustomSubject] = useState<string>('');
  const [newMinutes, setNewMinutes] = useState<string>('');
  const [showConfirmSubmit, setShowConfirmSubmit] = useState(false);
  const [saveToast, setSaveToast] = useState(false);
  const [backupSynced, setBackupSynced] = useState(dayRaw.isFinalized);

  const handleSaveIncremental = () => {
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 3000);
  };

  const handleConfirmSubmitDay = () => {
    onUpdateDay(dateStr, { isFinalized: true });
    setShowConfirmSubmit(false);
    setBackupSynced(true);
  };

  const minPillars = userSettings.productivityCfg?.minPillarsForProductiveDay || 1;
  const summary = evaluateDayProductivity(dayRaw, minPillars);
  const studies = dayRaw.studies || [];
  const reading = dayRaw.reading || { done: false, note: '' };
  const hobbies = dayRaw.hobbies || [];

  const handleAddStudy = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCustom = customSubject.trim();
    if (newSubject === 'Outros' && !cleanedCustom) return;

    const session: StudySession = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      subject: newSubject,
      customSubject: newSubject === 'Outros' ? cleanedCustom : undefined,
      done: true,
      minutes: newMinutes === '' ? '' : Math.max(0, Number(newMinutes)),
    };

    onUpdateDay(dateStr, { studies: [...studies, session] });
    if (newSubject === 'Outros') setCustomSubject('');
    setNewMinutes('');
  };

  const handleToggleStudyDone = (id: string) => {
    onUpdateDay(dateStr, {
      studies: studies.map((s) => (s.id === id ? { ...s, done: !s.done } : s)),
    });
  };

  const handleRemoveStudy = (id: string) => {
    onUpdateDay(dateStr, {
      studies: studies.filter((s) => s.id !== id),
    });
  };

  const handleToggleHobby = (hobby: HobbyType) => {
    const exists = hobbies.includes(hobby);
    const updated = exists ? hobbies.filter((h) => h !== hobby) : [...hobbies, hobby];
    onUpdateDay(dateStr, { hobbies: updated });
  };

  const dateObj = new Date(dateStr + 'T00:00:00');
  const showOver60Warning =
    dayRaw.exerciseStatus === 'pendente' &&
    dayCalc.effectiveExerciseMinutes > 60 &&
    Boolean(onEnableWeekendWorkout);

  return (
    <div className="app-card p-4 sm:p-5 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2 border-b border-[#d4e3fc] pb-3">
        <div className="min-w-0">
          <h3 className="text-base font-extrabold text-[#6b3a4a] capitalize text-left truncate">
            {compactHeader ? 'Checklist de hoje' : formatFriendlyDate(dateObj)}
          </h3>
          <p className="text-xs font-semibold text-[#9c6375] text-left">
            {dayCalc.isFreeDay ? 'Dia Livre ativo' : 'Cumpra os pilares sem negociar'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onToggleFreeDay(dateStr)}
          className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all flex items-center gap-1.5 shrink-0 border ${
            dayCalc.isFreeDay
              ? 'bg-[#fff8e6] text-[#b7791f] border-[#f5d892]'
              : 'bg-[#fff0f3] text-[#6b3a4a] border-[#ffb3c6] hover:bg-[#ffe6ed]'
          }`}
        >
          <Award
            className={`w-3.5 h-3.5 ${
              dayCalc.isFreeDay ? 'fill-[#f5b942] text-[#b7791f]' : 'text-[#ff758c]'
            }`}
          />
          {dayCalc.isFreeDay ? 'Dia Livre' : 'Marcar Livre'}
        </button>
      </div>

      {/* Inline Warning for Free Day Move */}
      {showMoveFreeDayWarning && (
        <div className="bg-[#fff8e6] border border-[#f5d892] p-3.5 rounded-2xl space-y-2.5 animate-fadeIn">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#b7791f] mt-0.5 shrink-0" />
            <p className="text-xs text-[#7a520e] font-semibold text-left">
              Já existe um Dia Livre nesta semana (limite: 1 por semana). Mover para este dia?
            </p>
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            <button
              type="button"
              onClick={onCancelMoveFreeDay}
              className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-[#7a520e] border border-[#f5d892]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => onConfirmMoveFreeDay(showMoveFreeDayWarning)}
              className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#f5b942] text-white shadow-xs"
            >
              Mover o Dia Livre para este dia
            </button>
          </div>
        </div>
      )}

      {/* 1. ESTUDAR */}
      <div className="bg-[#fff0f3]/80 p-3.5 rounded-2xl border border-[#ffb3c6] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="text-left min-w-0">
              <h4 className="text-sm font-extrabold text-[#6b3a4a]">Estudar</h4>
              <p className="text-[11px] font-medium text-[#9c6375]">
                {summary.studied
                  ? `${summary.studySessionsDone} sessão(ões) concluída(s)${
                      summary.studyMinutes > 0 ? ` · ${summary.studyMinutes} min` : ''
                    }`
                  : 'Nenhuma sessão concluída ainda'}
              </p>
            </div>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
              summary.studied
                ? 'bg-[#e7f9f1] text-[#1d9a6c]'
                : 'bg-[#ffe8ec] text-[#d94b64]'
            }`}
          >
            {summary.studied ? 'Feito' : 'Pendente'}
          </span>
        </div>

        {/* Existing study sessions */}
        {studies.length > 0 && (
          <div className="space-y-1.5">
            {studies.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-2 bg-white border border-[#ffb3c6] rounded-xl px-2.5 py-2"
              >
                <button
                  type="button"
                  onClick={() => handleToggleStudyDone(s.id)}
                  className="flex items-center gap-2 min-w-0 flex-1 text-left"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      s.done
                        ? 'bg-[#ff758c] border-[#ff758c] text-white'
                        : 'bg-white border-[#ffb3c6]'
                    }`}
                  >
                    {s.done && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </span>
                  <span
                    className={`text-xs font-bold truncate ${
                      s.done ? 'text-[#6b3a4a]' : 'text-[#9c6375]'
                    }`}
                  >
                    {s.subject === 'Outros' && s.customSubject ? s.customSubject : s.subject}
                  </span>
                  {s.minutes !== '' && s.minutes !== undefined && Number(s.minutes) > 0 && (
                    <span className="text-[10px] font-bold text-[#9c6375] shrink-0">
                      {s.minutes} min
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveStudy(s.id)}
                  className="p-1 text-[#9c6375] hover:text-[#d94b64] shrink-0"
                  aria-label="Remover sessão"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add study session form */}
        <form onSubmit={handleAddStudy} className="space-y-2">
          <div className="grid grid-cols-12 gap-2">
            <select
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value as StudySubject)}
              className="col-span-6 min-w-0 bg-white border border-[#ffb3c6] rounded-xl px-2.5 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            >
              {STUDY_SUBJECTS.map((subj) => (
                <option key={subj} value={subj}>
                  {subj}
                </option>
              ))}
            </select>
            <input
              type="number"
              min="0"
              placeholder="Min (opc.)"
              value={newMinutes}
              onChange={(e) => setNewMinutes(e.target.value)}
              className="col-span-3 min-w-0 bg-white border border-[#ffb3c6] rounded-xl px-2 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
            <button
              type="submit"
              className="col-span-3 inline-flex items-center justify-center gap-1 rounded-xl bg-[#ff758c] hover:bg-[#ff5c89] text-white text-xs font-extrabold px-2 py-2 shadow-xs transition-all"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {newSubject === 'Outros' && (
            <input
              type="text"
              placeholder="Digite o assunto livre..."
              value={customSubject}
              onChange={(e) => setCustomSubject(e.target.value)}
              className="w-full min-w-0 bg-white border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-semibold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          )}
        </form>
      </div>

      {/* 2. LEITURA */}
      <div className="bg-[#fff0f3]/80 p-3.5 rounded-2xl border border-[#ffb3c6] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateDay(dateStr, { reading: { ...reading, done: !reading.done } })
            }
            className="flex items-center gap-2.5 min-w-0 text-left flex-1"
          >
            <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
              <BookMarked className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-sm font-extrabold text-[#6b3a4a]">Leitura</h4>
              <p className="text-[11px] font-medium text-[#9c6375]">
                {reading.done ? 'Li hoje confirmado' : 'Marque se você leu hoje'}
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateDay(dateStr, { reading: { ...reading, done: !reading.done } })
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold border transition-all shrink-0 ${
              reading.done
                ? 'bg-[#e7f9f1] text-[#1d9a6c] border-[#9be3c5]'
                : 'bg-white text-[#6b3a4a] border-[#ffb3c6]'
            }`}
          >
            <Check className={`w-3.5 h-3.5 ${reading.done ? 'opacity-100' : 'opacity-30'}`} />
            Li hoje
          </button>
        </div>

        <input
          type="text"
          placeholder="Livro ou páginas (opcional)"
          value={reading.note}
          onChange={(e) =>
            onUpdateDay(dateStr, { reading: { ...reading, note: e.target.value } })
          }
          className="w-full min-w-0 bg-white border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-semibold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
        />
      </div>

      {/* 3. HOBBIES */}
      <div className="bg-[#fff0f3]/80 p-3.5 rounded-2xl border border-[#ffb3c6] space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">Hobbies</h4>
            <p className="text-[11px] font-medium text-[#9c6375]">
              Marque um ou vários feitos hoje
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {HOBBIES_LIST.map((hobby) => {
            const active = hobbies.includes(hobby);
            return (
              <button
                key={hobby}
                type="button"
                onClick={() => handleToggleHobby(hobby)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  active
                    ? 'bg-[#ff758c] text-white border-[#ff758c] shadow-xs'
                    : 'bg-white text-[#6b3a4a] border-[#ffb3c6] hover:bg-[#ffe6ed]'
                }`}
              >
                {active ? `✓ ${hobby}` : hobby}
              </button>
            );
          })}
        </div>
        {hobbies.includes('Outro') && (
          <input
            type="text"
            placeholder="Qual outro hobby? (ex.: desenho, crochê, jardim...)"
            value={dayRaw.customHobby || ''}
            onChange={(e) => onUpdateDay(dateStr, { customHobby: e.target.value })}
            className="w-full min-w-0 bg-white border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-semibold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
          />
        )}
      </div>

      {/* 4. DOOMSCROLLING */}
      <div className="bg-[#fff0f3]/80 p-3.5 rounded-2xl border border-[#ffb3c6] space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="text-left">
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">Twitter / Doomscrolling</h4>
            <p className="text-[11px] font-medium text-[#9c6375]">
              Seja honesta. Alimenta sua meta anual.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateDay(dateStr, {
                noDoomscrolling: dayRaw.noDoomscrolling === true ? null : true,
              })
            }
            className={`py-2 px-2.5 rounded-xl text-[11px] font-extrabold border transition-all flex items-center justify-center gap-1 ${
              dayRaw.noDoomscrolling === true
                ? 'bg-[#e7f9f1] text-[#1d9a6c] border-[#9be3c5] shadow-xs'
                : 'bg-white text-[#6b3a4a] border-[#ffb3c6]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Evitei hoje</span>
          </button>
          <button
            type="button"
            onClick={() => {
              const nextValue = dayRaw.noDoomscrolling === false ? null : false;
              onUpdateDay(dateStr, { noDoomscrolling: nextValue });
              if (nextValue === false && onDoomscrollingFallen) {
                onDoomscrollingFallen(dateStr);
              }
            }}
            className={`py-2 px-2.5 rounded-xl text-[11px] font-extrabold border transition-all flex items-center justify-center gap-1 ${
              dayRaw.noDoomscrolling === false
                ? 'bg-[#ffe8ec] text-[#d94b64] border-[#f7bcc8] shadow-xs'
                : 'bg-white text-[#6b3a4a] border-[#ffb3c6]'
            }`}
          >
            <XCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Caí no doomscrolling</span>
          </button>
        </div>
      </div>

      {/* 5. EXERCÍCIO */}
      <div className="bg-[#fff0f3]/80 p-3.5 rounded-2xl border border-[#ffb3c6] space-y-2.5">
        <div className="flex items-start gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
            <Dumbbell className="w-4 h-4" />
          </div>
          <div className="text-left min-w-0">
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">Exercício</h4>
            <p className="text-[11px] font-medium text-[#9c6375] break-words">
              {dayCalc.exerciseCalculationNote}
            </p>
          </div>
        </div>

        <p className="text-xs font-extrabold text-[#6b3a4a] text-left">
          Meta do dia: {dayCalc.effectiveExerciseMinutes} min
        </p>

        {showOver60Warning && (
          <div className="bg-[#fff8e6] border border-[#f5d892] p-2.5 rounded-xl space-y-2">
            <p className="text-[11px] font-bold text-[#7a520e] text-left">
              A meta passou de 60 min por acúmulo. Quer dividir ativando sábado ou domingo?
            </p>
            <button
              type="button"
              onClick={onEnableWeekendWorkout}
              className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-[#ff758c] text-white"
            >
              Ativar sábado/domingo como treino
            </button>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => onUpdateDay(dateStr, { exerciseStatus: 'feito' })}
            className={`py-2 rounded-xl text-xs font-extrabold transition-all border ${
              dayRaw.exerciseStatus === 'feito'
                ? 'bg-[#e7f9f1] text-[#1d9a6c] border-[#9be3c5] shadow-xs'
                : 'bg-white text-[#6b3a4a] border-[#ffb3c6]'
            }`}
          >
            Fiz
          </button>
          <button
            type="button"
            onClick={() => onUpdateDay(dateStr, { exerciseStatus: 'pulado', exerciseMinutesDone: '' })}
            className={`py-2 rounded-xl text-xs font-extrabold transition-all border ${
              dayRaw.exerciseStatus === 'pulado'
                ? 'bg-[#ffe8ec] text-[#d94b64] border-[#f7bcc8] shadow-xs'
                : 'bg-white text-[#6b3a4a] border-[#ffb3c6]'
            }`}
          >
            Não fiz
          </button>
          <button
            type="button"
            onClick={() => onUpdateDay(dateStr, { exerciseStatus: 'descanso', exerciseMinutesDone: '' })}
            className={`py-2 rounded-xl text-xs font-extrabold transition-all border ${
              dayRaw.exerciseStatus === 'descanso'
                ? 'bg-[#ffe6ed] text-[#6b3a4a] border-[#ff758c] shadow-xs'
                : 'bg-white text-[#6b3a4a] border-[#ffb3c6]'
            }`}
          >
            Descanso
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[140px]">
            <input
              type="number"
              min="0"
              placeholder="Minutos reais feitos"
              value={dayRaw.exerciseMinutesDone}
              onChange={(e) => {
                const val = e.target.value === '' ? '' : Number(e.target.value);
                onUpdateDay(dateStr, {
                  exerciseMinutesDone: val,
                  exerciseStatus:
                    val !== '' && Number(val) > 0 ? 'feito' : dayRaw.exerciseStatus,
                });
              }}
              className="w-full min-w-0 bg-white border border-[#ffb3c6] rounded-xl pl-3 pr-10 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
            <span className="absolute right-3 top-2 text-xs font-semibold text-[#9c6375]">
              min
            </span>
          </div>
          {!dayRaw.enabledWorkout && (
            <button
              type="button"
              onClick={() =>
                onUpdateDay(dateStr, { enabledWorkout: true, exerciseStatus: 'pendente' })
              }
              className="px-3 py-2 bg-[#ffe6ed] text-[#6b3a4a] border border-[#ffb3c6] text-xs font-bold rounded-xl hover:bg-[#ffd1dc] transition-all"
            >
              Ativar treino neste dia
            </button>
          )}
        </div>
      </div>

      {/* 6. CALORIAS */}
      <div className="bg-[#fff0f3]/80 p-3.5 rounded-2xl border border-[#ffb3c6] space-y-2.5">
        <div className="flex items-start gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div className="text-left min-w-0">
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">Calorias</h4>
            <p className="text-[11px] font-medium text-[#9c6375] break-words">
              {dayCalc.calorieCalculationNote}
            </p>
          </div>
        </div>

        {/* Bold left-aligned calorie target right under note (no overflowing pill) */}
        <p className="text-xs font-extrabold text-[#6b3a4a] text-left">
          Meta do dia: {dayCalc.effectiveCalories} kcal
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[120px]">
            <input
              type="number"
              min="0"
              placeholder="Ex: 1350"
              value={dayRaw.consumedCalories}
              onChange={(e) => {
                const val = e.target.value === '' ? '' : Number(e.target.value);
                onUpdateDay(dateStr, { consumedCalories: val });
              }}
              className="w-full min-w-0 bg-white border border-[#ffb3c6] rounded-xl pl-3 pr-11 py-2 text-sm font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
            <span className="absolute right-3 top-2.5 text-xs font-semibold text-[#9c6375]">
              kcal
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {[-50, 50, 100].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() => {
                  const current = Number(dayRaw.consumedCalories) || 0;
                  onUpdateDay(dateStr, { consumedCalories: Math.max(0, current + delta) });
                }}
                className="px-2.5 py-2 rounded-xl bg-white border border-[#ffb3c6] text-xs font-extrabold text-[#6b3a4a] hover:bg-[#ffe6ed]"
              >
                {delta > 0 ? `+${delta}` : delta}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={handleSaveIncremental}
            className="py-2.5 px-3 rounded-xl bg-white text-[#6b3a4a] border border-[#ffb3c6] hover:bg-[#ffe6ed] text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Save className="w-4 h-4 text-[#ff758c]" />
            <span>Salvar progresso</span>
          </button>
          <button
            type="button"
            onClick={() => setShowConfirmSubmit(true)}
            className="py-2.5 px-3 rounded-xl bg-[#ff758c] hover:bg-[#ff5c89] text-white text-xs font-extrabold transition-all flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Send className="w-4 h-4" />
            <span>Enviar / Registrar</span>
          </button>
        </div>

        {saveToast && (
          <div className="bg-[#e7f9f1] border border-[#9be3c5] text-[#1d9a6c] px-3 py-2 rounded-xl text-xs font-bold text-center animate-fadeIn">
            Progresso do dia salvo com sucesso!
          </div>
        )}

        {(backupSynced || dayRaw.isFinalized) && (
          <div className="bg-[#e7f9f1] border border-[#9be3c5] text-[#1d9a6c] px-3.5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 shadow-xs animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Backup diário sincronizado ✓</span>
          </div>
        )}

        {/* Confirmation Modal for Submitting/Registering Day */}
        {showConfirmSubmit && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c2f5c]/55 backdrop-blur-sm animate-fadeIn p-4">
            <div className="bg-white border-2 border-[#ffb3c6] rounded-[28px] max-w-[360px] w-full p-6 text-center space-y-4 shadow-2xl">
              <div className="w-12 h-12 rounded-2xl bg-[#ffe6ed] border border-[#ffb3c6] text-[#ff758c] flex items-center justify-center mx-auto">
                <Send className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-[#6b3a4a]">
                  Confirmar Envio do Dia
                </h4>
                <p className="text-xs font-semibold text-[#9c6375]">
                  Tem certeza que deseja registrar e enviar o dia assim? Esta ação finaliza o checklist e sincroniza o backup na nuvem.
                </p>
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowConfirmSubmit(false)}
                  className="flex-1 py-2.5 rounded-full bg-[#fff0f3] text-[#6b3a4a] border border-[#ffb3c6] text-xs font-extrabold hover:bg-[#ffe6ed] transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirmSubmitDay}
                  className="flex-1 py-2.5 rounded-full bg-[#ff758c] hover:bg-[#ff5c89] text-white text-xs font-extrabold shadow-md transition-all"
                >
                  Sim, enviar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {calculatedWeek.surplusMessage && (
        <div className="bg-[#ffe8ec] border border-[#f7bcc8] p-3 rounded-2xl flex items-start gap-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-[#d94b64] mt-0.5 shrink-0" />
          <p className="text-xs text-[#9c2840] font-semibold text-left">
            {calculatedWeek.surplusMessage}
          </p>
        </div>
      )}

      {/* Daily Closing Summary */}
      <div
        className={`rounded-2xl px-4 py-3 border flex items-center justify-between gap-2 ${
          summary.statusLabel === 'ZERADO'
            ? 'bg-[#ffe8ec] border-[#f7bcc8] text-[#d94b64]'
            : summary.isProductive
            ? 'bg-[#e7f9f1] border-[#9be3c5] text-[#1d9a6c]'
            : 'bg-[#ffe6ed] border-[#ffb3c6] text-[#6b3a4a]'
        }`}
      >
        <span className="text-xs font-extrabold">
          {summary.checklistDone}/6 cumpridos ·{' '}
          {summary.isProductive
            ? 'Dia produtivo'
            : 'Ainda não produtivo (mín. 4/6)'}
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-white/80 text-[10px] font-extrabold tracking-wide shrink-0">
          {summary.statusLabel}
        </span>
      </div>
    </div>
  );
};
