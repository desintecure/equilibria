import React from 'react';
import {
  UserSettings,
  WeekData,
  EnglishGoalStatus,
  ConcursoGoalStatus,
  CnhStage,
} from '../types';
import { getDoomscrollingStats } from '../utils/productivity';
import {
  Trophy,
  Languages,
  Landmark,
  Car,
  Smartphone,
  BookOpen,
  Scale,
  Plus,
  Minus,
  Check,
  Flame,
} from 'lucide-react';

const ENGLISH_STATUSES: EnglishGoalStatus[] = [
  'Não iniciado',
  'Estudando',
  'Simulados',
  'Prova marcada',
  'Concluído',
];

const CONCURSO_STATUSES: ConcursoGoalStatus[] = [
  'Estudando',
  'Edital aberto',
  'Inscrita',
  'Aprovada',
];

const CNH_STAGES: CnhStage[] = [
  'Matrícula',
  'Aulas teóricas',
  'Prova teórica',
  'Aulas práticas',
  'Exame prático',
  'Aprovada',
];

interface ObjetivosTabProps {
  userSettings: UserSettings;
  weeksData: Record<string, WeekData>;
  onUpdateSettings: (updated: UserSettings) => void;
  onGoToPeso: () => void;
}

export const ObjetivosTab: React.FC<ObjetivosTabProps> = ({
  userSettings,
  weeksData,
  onUpdateSettings,
  onGoToPeso,
}) => {
  const goals = userSettings.annualGoals;
  const doomStats = getDoomscrollingStats(weeksData, userSettings);

  const updateGoals = (partial: Partial<UserSettings['annualGoals']>) => {
    onUpdateSettings({
      ...userSettings,
      annualGoals: {
        ...goals,
        ...partial,
      },
    });
  };

  // Goal 5: Books (0-10 blue bar with fixed marker at 10; 11+ gold bar + extra badge)
  const bookCount = Math.max(0, goals.books.count || 0);
  const bookExtra = Math.max(0, bookCount - 10);
  const isOverBookGoal = bookCount > 10;
  const bookVisualMax = Math.max(10, isOverBookGoal ? Math.min(20, bookCount + 1) : 10);
  const marker10Left = (10 / bookVisualMax) * 100;
  const fillWidth = Math.min(100, (bookCount / bookVisualMax) * 100);
  const baseFillWidth = Math.min(marker10Left, fillWidth);
  const extraFillWidth = isOverBookGoal ? fillWidth - marker10Left : 0;

  // Goal 6: Reach the 70s (79.9 kg) and final configured target weight (synced from Peso tab)
  const initialW = userSettings.initialWeight || 87;
  const currentW = userSettings.currentWeight || initialW;
  const finalTargetW = userSettings.targetWeight || 77;
  const threshold70s = 79.9;

  const reached70s = currentW <= threshold70s;
  const totalTo70s = Math.max(0.1, initialW - threshold70s);
  const lostSoFar = Math.max(0, initialW - currentW);
  const progressTo70s = reached70s
    ? 100
    : Math.min(100, Math.round((lostSoFar / totalTo70s) * 100));

  const totalToFinal = Math.max(0.1, initialW - finalTargetW);
  const progressToFinal = Math.min(
    100,
    Math.max(0, Math.round((lostSoFar / totalToFinal) * 100))
  );
  const remainingTo70s = Math.max(0, Number((currentW - threshold70s).toFixed(1)));
  const remainingToFinal = Math.max(0, Number((currentW - finalTargetW).toFixed(1)));

  const toggleCnhStage = (stage: CnhStage) => {
    const current = goals.cnh.stagesCompleted || [];
    const exists = current.includes(stage);
    const updated = exists
      ? current.filter((s) => s !== stage)
      : [...current, stage];
    updateGoals({
      cnh: { ...goals.cnh, stagesCompleted: updated },
    });
  };

  const cnhPct = Math.round(((goals.cnh.stagesCompleted || []).length / CNH_STAGES.length) * 100);

  return (
    <div className="pb-28 pt-4 px-4 max-w-md mx-auto space-y-4 text-left animate-fadeIn">
      {/* Banner header */}
      <div className="app-card p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#e6f0ff] to-[#5289f6] flex items-center justify-center text-white shrink-0 shadow-xs">
          <Trophy className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-[#2a437e]">6 Objetivos do Ano</h2>
          <p className="text-xs font-semibold text-[#6b8ec4]">
            Execução diária transforma meta em resultado.
          </p>
        </div>
      </div>

      {/* 1. English B2+ */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#e6f0ff] flex items-center justify-center text-[#5289f6] shrink-0">
              <Languages className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#2a437e] leading-tight">
              1. Conseguir certificado B2 ou acima no inglês
            </h3>
          </div>
          {goals.english.status === 'Concluído' && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#e7f9f1] text-[#1d9a6c] shrink-0">
              Batida
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {ENGLISH_STATUSES.map((status) => {
            const active = goals.english.status === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => updateGoals({ english: { ...goals.english, status } })}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all ${
                  active
                    ? status === 'Concluído'
                      ? 'bg-[#3ecf8e] text-white border-[#3ecf8e]'
                      : 'bg-[#5289f6] text-white border-[#5289f6]'
                    : 'bg-[#f2f7ff] text-[#2a437e] border-[#cde1ff] hover:bg-[#e6f0ff]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          placeholder="Nota curta (ex.: prova Cambridge / TOEIC, metas da semana)"
          value={goals.english.note}
          onChange={(e) =>
            updateGoals({ english: { ...goals.english, note: e.target.value } })
          }
          className="w-full min-w-0 bg-[#f2f7ff] border border-[#cde1ff] rounded-xl px-3 py-2 text-xs font-semibold text-[#2a437e] focus:outline-none focus:border-[#5289f6]"
        />
      </div>

      {/* 2. Concurso público */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#e6f0ff] flex items-center justify-center text-[#5289f6] shrink-0">
              <Landmark className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#2a437e] leading-tight">
              2. Passar em um concurso público
            </h3>
          </div>
          {goals.concurso.status === 'Aprovada' && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#e7f9f1] text-[#1d9a6c] shrink-0">
              Aprovada!
            </span>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CONCURSO_STATUSES.map((status) => {
            const active = goals.concurso.status === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => updateGoals({ concurso: { ...goals.concurso, status } })}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all ${
                  active
                    ? status === 'Aprovada'
                      ? 'bg-[#3ecf8e] text-white border-[#3ecf8e]'
                      : 'bg-[#5289f6] text-white border-[#5289f6]'
                    : 'bg-[#f2f7ff] text-[#2a437e] border-[#cde1ff] hover:bg-[#e6f0ff]'
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          placeholder="Nota curta (ex.: banca, matérias em foco, data da prova)"
          value={goals.concurso.note}
          onChange={(e) =>
            updateGoals({ concurso: { ...goals.concurso, note: e.target.value } })
          }
          className="w-full min-w-0 bg-[#f2f7ff] border border-[#cde1ff] rounded-xl px-3 py-2 text-xs font-semibold text-[#2a437e] focus:outline-none focus:border-[#5289f6]"
        />
      </div>

      {/* 3. CNH */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#e6f0ff] flex items-center justify-center text-[#5289f6] shrink-0">
              <Car className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#2a437e] leading-tight">
              3. Conseguir minha carteira de motorista (CNH)
            </h3>
          </div>
          <span className="text-[11px] font-extrabold text-[#5289f6] shrink-0">
            {cnhPct}%
          </span>
        </div>

        <div className="w-full h-2.5 bg-[#f2f7ff] rounded-full overflow-hidden border border-[#cde1ff]">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              cnhPct === 100 ? 'bg-[#3ecf8e]' : 'bg-[#5289f6]'
            }`}
            style={{ width: `${cnhPct}%` }}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CNH_STAGES.map((stage) => {
            const done = (goals.cnh.stagesCompleted || []).includes(stage);
            return (
              <button
                key={stage}
                type="button"
                onClick={() => toggleCnhStage(stage)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all ${
                  done
                    ? 'bg-[#e7f9f1] text-[#1d9a6c] border-[#9be3c5]'
                    : 'bg-[#f2f7ff] text-[#2a437e] border-[#cde1ff] hover:bg-[#e6f0ff]'
                }`}
              >
                {done && <Check className="w-3 h-3 stroke-[3]" />}
                {stage}
              </button>
            );
          })}
        </div>

        <input
          type="text"
          placeholder="Nota curta (ex.: autoescola, horários das aulas)"
          value={goals.cnh.note}
          onChange={(e) => updateGoals({ cnh: { ...goals.cnh, note: e.target.value } })}
          className="w-full min-w-0 bg-[#f2f7ff] border border-[#cde1ff] rounded-xl px-3 py-2 text-xs font-semibold text-[#2a437e] focus:outline-none focus:border-[#5289f6]"
        />
      </div>

      {/* 4. Doomscrolling (auto from daily checklist) */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#e6f0ff] flex items-center justify-center text-[#5289f6] shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-[#2a437e] leading-tight">
              4. Reduzir o doomscrolling
            </h3>
            <p className="text-[11px] font-semibold text-[#6b8ec4]">
              Atualizado automaticamente pelo checklist diário
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-[#f2f7ff] border border-[#cde1ff] rounded-2xl p-3">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#6b8ec4] flex items-center gap-1">
              <Flame className="w-3 h-3 text-[#5289f6]" /> Sequência limpa
            </p>
            <p className="text-xl font-extrabold text-[#2a437e] mt-0.5">
              {doomStats.streak}{' '}
              <span className="text-xs font-bold text-[#6b8ec4]">
                {doomStats.streak === 1 ? 'dia' : 'dias'}
              </span>
            </p>
          </div>
          <div className="bg-[#f2f7ff] border border-[#cde1ff] rounded-2xl p-3">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#6b8ec4]">
              Últimos 30 dias
            </p>
            <p
              className={`text-xl font-extrabold mt-0.5 ${
                doomStats.last30DaysLogged === 0
                  ? 'text-[#6b8ec4]'
                  : doomStats.ratePercent >= 70
                  ? 'text-[#1d9a6c]'
                  : doomStats.ratePercent >= 40
                  ? 'text-[#b7791f]'
                  : 'text-[#d94b64]'
              }`}
            >
              {doomStats.last30DaysLogged > 0 ? `${doomStats.ratePercent}%` : '—'}
            </p>
            <p className="text-[10px] font-semibold text-[#6b8ec4]">
              {doomStats.last30DaysAvoided}/{doomStats.last30DaysLogged} dias registrados
            </p>
          </div>
        </div>

        <input
          type="text"
          placeholder="Nota curta (ex.: bloqueador de app, horários sem Twitter)"
          value={goals.doomscrolling.note}
          onChange={(e) =>
            updateGoals({ doomscrolling: { ...goals.doomscrolling, note: e.target.value } })
          }
          className="w-full min-w-0 bg-[#f2f7ff] border border-[#cde1ff] rounded-xl px-3 py-2 text-xs font-semibold text-[#2a437e] focus:outline-none focus:border-[#5289f6]"
        />
      </div>

      {/* 5. Read at least 10 books — color shifts past 10 with fixed 10 marker */}
      <div className={`${isOverBookGoal ? 'app-card-gold' : 'app-card'} p-5 space-y-3`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                isOverBookGoal
                  ? 'bg-[#f5b942]/25 text-[#b7791f]'
                  : 'bg-[#e6f0ff] text-[#5289f6]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#2a437e] leading-tight">
              5. Ler no mínimo 10 livros no ano
            </h3>
          </div>
          {isOverBookGoal ? (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#f5b942] text-white shrink-0 shadow-xs">
              {bookCount} / 10 (+{bookExtra} além da meta!)
            </span>
          ) : bookCount === 10 ? (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#3ecf8e] text-white shrink-0">
              10 / 10 · Meta batida!
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#e6f0ff] text-[#2a437e] shrink-0">
              {bookCount} / 10
            </span>
          )}
        </div>

        {/* Counter controls */}
        <div className="flex items-center justify-between bg-[#f2f7ff] border border-[#cde1ff] rounded-2xl px-4 py-2.5">
          <button
            type="button"
            onClick={() =>
              updateGoals({
                books: { ...goals.books, count: Math.max(0, bookCount - 1) },
              })
            }
            className="w-10 h-10 rounded-full bg-white border border-[#cde1ff] text-[#2a437e] flex items-center justify-center font-extrabold hover:bg-[#e6f0ff] active:scale-95 transition-all"
            aria-label="Diminuir livros"
          >
            <Minus className="w-4 h-4" />
          </button>

          <div className="text-center">
            <p className="text-2xl font-extrabold text-[#2a437e] leading-none">
              {bookCount}
            </p>
            <p className="text-[11px] font-bold text-[#6b8ec4] mt-0.5">
              {bookCount === 1 ? 'livro lido' : 'livros lidos'}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              updateGoals({
                books: { ...goals.books, count: bookCount + 1 },
              })
            }
            className={`w-10 h-10 rounded-full text-white flex items-center justify-center font-extrabold active:scale-95 transition-all shadow-xs ${
              bookCount >= 10
                ? 'bg-[#f5b942] hover:bg-[#e0a630]'
                : 'bg-[#5289f6] hover:bg-[#4178e8]'
            }`}
            aria-label="Aumentar livros"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Progress bar with fixed marker at 10 */}
        <div className="space-y-1.5 pt-1">
          <div className="relative w-full h-4 bg-[#f2f7ff] rounded-full border border-[#cde1ff] overflow-hidden">
            {/* Base portion (0 -> 10) in primary blue */}
            <div
              className="h-full bg-[#5289f6] transition-all duration-500 absolute left-0 top-0"
              style={{ width: `${baseFillWidth}%` }}
            />
            {/* Overflow portion (11+) in vibrant gold */}
            {isOverBookGoal && (
              <div
                className="h-full bg-[#f5b942] transition-all duration-500 absolute top-0"
                style={{
                  left: `${marker10Left}%`,
                  width: `${extraFillWidth}%`,
                }}
              />
            )}
            {/* Fixed marker line at 10 */}
            <div
              className="absolute top-0 bottom-0 w-[2.5px] bg-[#2a437e]/80 z-10"
              style={{ left: `calc(${marker10Left}% - 1px)` }}
              title="Meta: 10 livros"
            />
          </div>

          <div className="relative h-4 text-[10px] font-extrabold text-[#6b8ec4]">
            <span className="absolute left-0">0</span>
            <span
              className="absolute -translate-x-1/2 text-[#2a437e]"
              style={{ left: `${marker10Left}%` }}
            >
              10
            </span>
            {isOverBookGoal && (
              <span className="absolute right-0 text-[#b7791f]">
                +{bookExtra} bônus
              </span>
            )}
          </div>
        </div>

        <textarea
          rows={2}
          placeholder="Títulos lidos (opcional, um por linha ou separados por vírgula)"
          value={goals.books.titles}
          onChange={(e) =>
            updateGoals({ books: { ...goals.books, titles: e.target.value } })
          }
          className="w-full min-w-0 bg-white/90 border border-[#cde1ff] rounded-xl px-3 py-2 text-xs font-semibold text-[#2a437e] focus:outline-none focus:border-[#5289f6] resize-none"
        />
      </div>

      {/* 6. Reach the 70s kg (synced automatically with Peso tab) */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#e6f0ff] flex items-center justify-center text-[#5289f6] shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-[#2a437e] leading-tight">
                6. Chegar à casa dos 70 kg
              </h3>
              <p className="text-[11px] font-semibold text-[#6b8ec4]">
                Sincronizado com a aba Peso
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToPeso}
            className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#e6f0ff] text-[#5289f6] hover:bg-[#d6e4ff] shrink-0"
          >
            Atualizar peso
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-[#f2f7ff] border border-[#cde1ff] rounded-2xl p-2.5">
            <p className="text-[10px] font-bold text-[#6b8ec4]">Inicial</p>
            <p className="text-sm font-extrabold text-[#2a437e]">{initialW} kg</p>
          </div>
          <div className="bg-[#e6f0ff] border border-[#5289f6]/40 rounded-2xl p-2.5">
            <p className="text-[10px] font-bold text-[#5289f6]">Atual</p>
            <p className="text-sm font-extrabold text-[#2a437e]">{currentW} kg</p>
          </div>
          <div className="bg-[#f2f7ff] border border-[#cde1ff] rounded-2xl p-2.5">
            <p className="text-[10px] font-bold text-[#6b8ec4]">Meta final</p>
            <p className="text-sm font-extrabold text-[#2a437e]">{finalTargetW} kg</p>
          </div>
        </div>

        {/* Bar 1: enter 70s (79.9 kg) */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-[#2a437e]">Entrar nos 70 (79,9 kg)</span>
            <span className={reached70s ? 'text-[#1d9a6c]' : 'text-[#5289f6]'}>
              {reached70s ? 'Conquistado!' : `Faltam ${remainingTo70s} kg · ${progressTo70s}%`}
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#f2f7ff] rounded-full overflow-hidden border border-[#cde1ff]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                reached70s ? 'bg-[#3ecf8e]' : 'bg-[#5289f6]'
              }`}
              style={{ width: `${progressTo70s}%` }}
            />
          </div>
        </div>

        {/* Bar 2: final target weight */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-[#2a437e]">Rumo à meta final ({finalTargetW} kg)</span>
            <span className={currentW <= finalTargetW ? 'text-[#1d9a6c]' : 'text-[#6b8ec4]'}>
              {currentW <= finalTargetW
                ? 'Meta final batida!'
                : `Faltam ${remainingToFinal} kg · ${progressToFinal}%`}
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#f2f7ff] rounded-full overflow-hidden border border-[#cde1ff]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                currentW <= finalTargetW
                  ? 'bg-[#3ecf8e]'
                  : 'bg-gradient-to-r from-[#8eb6ff] to-[#5289f6]'
              }`}
              style={{ width: `${progressToFinal}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
