import React, { useState } from 'react';
import {
  UserSettings,
  WeekData,
  EnglishGoalStatus,
  ConcursoGoalStatus,
} from '../types';
import { getDoomscrollingStats } from '../utils/productivity';
import { CELEBRATION_IMAGES, CELEBRATION_MESSAGES } from '../data/celebrations';
import {
  Trophy,
  Languages,
  Landmark,
  Smartphone,
  BookOpen,
  Scale,
  Plus,
  Minus,
  Check,
  Flame,
  Award,
  Sparkles,
  Lock,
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

const GoalSubtaskWidget: React.FC<{
  subtasks: Array<{ id: string; title: string; completed: boolean }>;
  onAdd: (title: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  placeholder?: string;
}> = ({ subtasks = [], onAdd, onToggle, onDelete, placeholder = 'Adicionar tarefa...' }) => {
  const [inputVal, setInputVal] = useState('');

  const handleAdd = () => {
    if (!inputVal.trim()) return;
    onAdd(inputVal.trim());
    setInputVal('');
  };

  return (
    <div className="space-y-2 pt-1">
      <div className="flex gap-2">
        <input
          type="text"
          placeholder={placeholder}
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          className="flex-1 min-w-0 bg-white border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-semibold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
        />
        <button
          type="button"
          onClick={handleAdd}
          className="px-3.5 py-2 rounded-xl bg-[#ff758c] text-white text-xs font-extrabold hover:bg-[#ff5c89] shrink-0 shadow-xs transition-all flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Adicionar</span>
        </button>
      </div>

      <div className="bg-white/80 border border-[#ffb3c6] rounded-2xl p-2.5 space-y-1.5">
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9c6375]">
          Tarefas / Checklist ({subtasks.length})
        </p>
        {subtasks.length === 0 ? (
          <p className="text-xs font-medium text-[#9c6375] italic py-0.5 text-center">
            Nenhuma tarefa adicionada ainda.
          </p>
        ) : (
          <div className="space-y-1 max-h-40 overflow-y-auto pr-1">
            {subtasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-2 bg-[#fff0f3] border border-[#ffb3c6]/70 rounded-xl px-3 py-1.5 text-xs"
              >
                <label className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => onToggle(task.id)}
                    className="w-4 h-4 rounded text-[#ff758c] focus:ring-[#ff758c] cursor-pointer"
                  />
                  <span
                    className={`font-bold truncate ${
                      task.completed
                        ? 'line-through text-[#9c6375]'
                        : 'text-[#6b3a4a]'
                    }`}
                  >
                    {task.title}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => onDelete(task.id)}
                  className="text-[#9c6375] hover:text-[#d94b64] px-1.5 py-0.5 transition-colors text-[11px] font-bold shrink-0 rounded-lg hover:bg-[#ffe8ec]"
                  title="Excluir tarefa"
                >
                  Excluir
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface ObjetivosTabProps {
  userSettings: UserSettings;
  weeksData: Record<string, WeekData>;
  onUpdateSettings: (updated: UserSettings) => void;
  onGoToPeso: () => void;
  productiveStreak?: number;
}

export const ObjetivosTab: React.FC<ObjetivosTabProps> = ({
  userSettings,
  weeksData,
  onUpdateSettings,
  onGoToPeso,
  productiveStreak = 0,
}) => {
  const goals = userSettings.annualGoals;
  const doomStats = getDoomscrollingStats(weeksData, userSettings);

  const [newBookTitle, setNewBookTitle] = useState('');
  const bookList = goals.books.bookList || [];

  const handleAddBook = () => {
    if (!newBookTitle.trim()) return;
    const item = {
      id: Date.now().toString(),
      title: newBookTitle.trim(),
      completed: true,
    };
    const updatedList = [...bookList, item];
    const newCompletedCount = updatedList.filter((b) => b.completed).length;
    updateGoals({
      books: {
        ...goals.books,
        count: newCompletedCount,
        bookList: updatedList,
      },
    });
    setNewBookTitle('');
  };

  const handleToggleBook = (id: string) => {
    const updatedList = bookList.map((b) =>
      b.id === id ? { ...b, completed: !b.completed } : b
    );
    const newCompletedCount = updatedList.filter((b) => b.completed).length;
    updateGoals({
      books: {
        ...goals.books,
        count: newCompletedCount,
        bookList: updatedList,
      },
    });
  };

  const handleDeleteBook = (id: string) => {
    const updatedList = bookList.filter((b) => b.id !== id);
    const newCompletedCount = updatedList.filter((b) => b.completed).length;
    updateGoals({
      books: {
        ...goals.books,
        count: newCompletedCount,
        bookList: updatedList,
      },
    });
  };

  const handleAddSubtask = (goalKey: 'english' | 'concurso' | 'doomscrolling', title: string) => {
    const currentGoal = goals[goalKey];
    const subtasks = currentGoal.subtasks || [];
    const newItem = { id: Date.now().toString(), title, completed: true };
    updateGoals({
      [goalKey]: {
        ...currentGoal,
        subtasks: [...subtasks, newItem],
      },
    });
  };

  const handleToggleSubtask = (goalKey: 'english' | 'concurso' | 'doomscrolling', id: string) => {
    const currentGoal = goals[goalKey];
    const subtasks = currentGoal.subtasks || [];
    const updated = subtasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
    updateGoals({
      [goalKey]: {
        ...currentGoal,
        subtasks: updated,
      },
    });
  };

  const handleDeleteSubtask = (goalKey: 'english' | 'concurso' | 'doomscrolling', id: string) => {
    const currentGoal = goals[goalKey];
    const subtasks = currentGoal.subtasks || [];
    const updated = subtasks.filter((t) => t.id !== id);
    updateGoals({
      [goalKey]: {
        ...currentGoal,
        subtasks: updated,
      },
    });
  };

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

  return (
    <div className="pb-28 pt-4 px-4 max-w-md mx-auto space-y-4 text-left animate-fadeIn">
      {/* Banner header */}
      <div className="app-card p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#ffe6ed] to-[#ff758c] flex items-center justify-center text-white shrink-0 shadow-xs">
          <Trophy className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-base font-extrabold text-[#6b3a4a]">6 Objetivos do Ano</h2>
          <p className="text-xs font-semibold text-[#9c6375]">
            Execução diária transforma meta em resultado.
          </p>
        </div>
      </div>

      {/* 1. English B2+ */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
              <Languages className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#6b3a4a] leading-tight">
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
                      : 'bg-[#ff758c] text-white border-[#ff758c]'
                    : 'bg-[#fff0f3] text-[#6b3a4a] border-[#ffb3c6] hover:bg-[#ffe6ed]'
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
          className="w-full min-w-0 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-semibold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
        />

        <GoalSubtaskWidget
          subtasks={goals.english.subtasks || []}
          onAdd={(title) => handleAddSubtask('english', title)}
          onToggle={(id) => handleToggleSubtask('english', id)}
          onDelete={(id) => handleDeleteSubtask('english', id)}
          placeholder="Adicionar tarefa de inglês..."
        />
      </div>

      {/* 2. Concurso público */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
              <Landmark className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#6b3a4a] leading-tight">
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
                      : 'bg-[#ff758c] text-white border-[#ff758c]'
                    : 'bg-[#fff0f3] text-[#6b3a4a] border-[#ffb3c6] hover:bg-[#ffe6ed]'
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
          className="w-full min-w-0 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-semibold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
        />

        <GoalSubtaskWidget
          subtasks={goals.concurso.subtasks || []}
          onAdd={(title) => handleAddSubtask('concurso', title)}
          onToggle={(id) => handleToggleSubtask('concurso', id)}
          onDelete={(id) => handleDeleteSubtask('concurso', id)}
          placeholder="Adicionar tarefa do concurso..."
        />
      </div>



      {/* 4. Doomscrolling (auto from daily checklist) */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-[#6b3a4a] leading-tight">
              4. Reduzir o doomscrolling
            </h3>
            <p className="text-[11px] font-semibold text-[#9c6375]">
              Atualizado automaticamente pelo checklist diário
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl p-3">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9c6375] flex items-center gap-1">
              <Flame className="w-3 h-3 text-[#ff758c]" /> Sequência limpa
            </p>
            <p className="text-xl font-extrabold text-[#6b3a4a] mt-0.5">
              {doomStats.streak}{' '}
              <span className="text-xs font-bold text-[#9c6375]">
                {doomStats.streak === 1 ? 'dia' : 'dias'}
              </span>
            </p>
          </div>
          <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl p-3">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9c6375]">
              Últimos 30 dias
            </p>
            <p
              className={`text-xl font-extrabold mt-0.5 ${
                doomStats.last30DaysLogged === 0
                  ? 'text-[#9c6375]'
                  : doomStats.ratePercent >= 70
                  ? 'text-[#1d9a6c]'
                  : doomStats.ratePercent >= 40
                  ? 'text-[#b7791f]'
                  : 'text-[#d94b64]'
              }`}
            >
              {doomStats.last30DaysLogged > 0 ? `${doomStats.ratePercent}%` : '—'}
            </p>
            <p className="text-[10px] font-semibold text-[#9c6375]">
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
          className="w-full min-w-0 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-semibold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
        />

        <GoalSubtaskWidget
          subtasks={goals.doomscrolling.subtasks || []}
          onAdd={(title) => handleAddSubtask('doomscrolling', title)}
          onToggle={(id) => handleToggleSubtask('doomscrolling', id)}
          onDelete={(id) => handleDeleteSubtask('doomscrolling', id)}
          placeholder="Adicionar meta anti-doomscrolling..."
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
                  : 'bg-[#ffe6ed] text-[#ff758c]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-extrabold text-[#6b3a4a] leading-tight">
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
            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#ffe6ed] text-[#6b3a4a] shrink-0">
              {bookCount} / 10
            </span>
          )}
        </div>

        {/* Counter controls */}
        <div className="flex items-center justify-between bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl px-4 py-2.5">
          <button
            type="button"
            onClick={() =>
              updateGoals({
                books: { ...goals.books, count: Math.max(0, bookCount - 1) },
              })
            }
            className="w-10 h-10 rounded-full bg-white border border-[#ffb3c6] text-[#6b3a4a] flex items-center justify-center font-extrabold hover:bg-[#ffe6ed] active:scale-95 transition-all"
            aria-label="Diminuir livros"
          >
            <Minus className="w-4 h-4" />
          </button>

          <div className="text-center">
            <p className="text-2xl font-extrabold text-[#6b3a4a] leading-none">
              {bookCount}
            </p>
            <p className="text-[11px] font-bold text-[#9c6375] mt-0.5">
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
                : 'bg-[#ff758c] hover:bg-[#ff5c89]'
            }`}
            aria-label="Aumentar livros"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Progress bar with fixed marker at 10 */}
        <div className="space-y-1.5 pt-1">
          <div className="relative w-full h-4 bg-[#fff0f3] rounded-full border border-[#ffb3c6] overflow-hidden">
            {/* Base portion (0 -> 10) in primary blue */}
            <div
              className="h-full bg-[#ff758c] transition-all duration-500 absolute left-0 top-0"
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
              className="absolute top-0 bottom-0 w-[2.5px] bg-[#6b3a4a]/80 z-10"
              style={{ left: `calc(${marker10Left}% - 1px)` }}
              title="Meta: 10 livros"
            />
          </div>

          <div className="relative h-4 text-[10px] font-extrabold text-[#9c6375]">
            <span className="absolute left-0">0</span>
            <span
              className="absolute -translate-x-1/2 text-[#6b3a4a]"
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

        {/* Book checklist input & persistent list */}
        <div className="space-y-2.5 pt-1">
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Digite o nome do livro..."
              value={newBookTitle}
              onChange={(e) => setNewBookTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddBook();
                }
              }}
              className="flex-1 min-w-0 bg-white border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-semibold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
            <button
              type="button"
              onClick={handleAddBook}
              className="px-3.5 py-2 rounded-xl bg-[#ff758c] text-white text-xs font-extrabold hover:bg-[#ff5c89] shrink-0 shadow-xs transition-all flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Adicionar</span>
            </button>
          </div>

          <div className="bg-white/90 border border-[#ffb3c6] rounded-2xl p-3 space-y-2">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9c6375]">
              Lista de Livros ({bookList.length})
            </p>
            {bookList.length === 0 ? (
              <p className="text-xs font-medium text-[#9c6375] italic py-1 text-center">
                Nenhum livro cadastrado ainda. Adicione acima!
              </p>
            ) : (
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                {bookList.map((book) => (
                  <div
                    key={book.id}
                    className="flex items-center justify-between gap-2 bg-[#fff0f3] border border-[#ffb3c6]/70 rounded-xl px-3 py-2 text-xs"
                  >
                    <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={book.completed}
                        onChange={() => handleToggleBook(book.id)}
                        className="w-4 h-4 rounded text-[#ff758c] focus:ring-[#ff758c] cursor-pointer"
                      />
                      <span
                        className={`font-bold truncate ${
                          book.completed
                            ? 'line-through text-[#9c6375]'
                            : 'text-[#6b3a4a]'
                        }`}
                      >
                        {book.title}
                      </span>
                    </label>
                    <button
                      type="button"
                      onClick={() => handleDeleteBook(book.id)}
                      className="text-[#9c6375] hover:text-[#d94b64] px-2 py-1 transition-colors text-[11px] font-bold shrink-0 rounded-lg hover:bg-[#ffe8ec]"
                      title="Excluir livro"
                    >
                      Excluir
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 6. Reach the 70s kg (synced automatically with Peso tab) */}
      <div className="app-card p-5 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
              <Scale className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-[#6b3a4a] leading-tight">
                6. Chegar à casa dos 70 kg
              </h3>
              <p className="text-[11px] font-semibold text-[#9c6375]">
                Sincronizado com a aba Peso
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onGoToPeso}
            className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#ffe6ed] text-[#ff758c] hover:bg-[#ffd1dc] shrink-0"
          >
            Atualizar peso
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl p-2.5">
            <p className="text-[10px] font-bold text-[#9c6375]">Inicial</p>
            <p className="text-sm font-extrabold text-[#6b3a4a]">{initialW} kg</p>
          </div>
          <div className="bg-[#ffe6ed] border border-[#ff758c]/40 rounded-2xl p-2.5">
            <p className="text-[10px] font-bold text-[#ff758c]">Atual</p>
            <p className="text-sm font-extrabold text-[#6b3a4a]">{currentW} kg</p>
          </div>
          <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl p-2.5">
            <p className="text-[10px] font-bold text-[#9c6375]">Meta final</p>
            <p className="text-sm font-extrabold text-[#6b3a4a]">{finalTargetW} kg</p>
          </div>
        </div>

        {/* Bar 1: enter 70s (79.9 kg) */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-[#6b3a4a]">Entrar nos 70 (79,9 kg)</span>
            <span className={reached70s ? 'text-[#1d9a6c]' : 'text-[#ff758c]'}>
              {reached70s ? 'Conquistado!' : `Faltam ${remainingTo70s} kg · ${progressTo70s}%`}
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#fff0f3] rounded-full overflow-hidden border border-[#ffb3c6]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                reached70s ? 'bg-[#3ecf8e]' : 'bg-[#ff758c]'
              }`}
              style={{ width: `${progressTo70s}%` }}
            />
          </div>
        </div>

        {/* Bar 2: final target weight */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-[#6b3a4a]">Rumo à meta final ({finalTargetW} kg)</span>
            <span className={currentW <= finalTargetW ? 'text-[#1d9a6c]' : 'text-[#9c6375]'}>
              {currentW <= finalTargetW
                ? 'Meta final batida!'
                : `Faltam ${remainingToFinal} kg · ${progressToFinal}%`}
            </span>
          </div>
          <div className="w-full h-2.5 bg-[#fff0f3] rounded-full overflow-hidden border border-[#ffb3c6]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                currentW <= finalTargetW
                  ? 'bg-[#3ecf8e]'
                  : 'bg-gradient-to-r from-[#ffb3c6] to-[#ff758c]'
              }`}
              style={{ width: `${progressToFinal}%` }}
            />
          </div>
        </div>
      </div>

      {/* Galeria de Conquistas no final da página Objetivos */}
      <div className="app-card p-5 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#ffe6ed] to-[#ff758c] flex items-center justify-center text-white shrink-0 shadow-xs">
            <Award className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-[#6b3a4a]">Galeria de Conquistas</h3>
            <p className="text-[11px] font-semibold text-[#9c6375]">
              Sequência atual: <span className="text-[#ff758c] font-extrabold">{productiveStreak} dias</span> produtivos
            </p>
          </div>
        </div>

        {(() => {
          const unlocked = userSettings.unlockedMilestones || [];
          const milestones = [1, 2, 3, 4, 5, 7, 10, 14, 21, 30, 45, 60, 75, 90, 120];

          if (unlocked.length === 0) {
            return (
              <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl p-6 text-center space-y-2">
                <div className="w-10 h-10 rounded-xl bg-white text-[#ff758c] flex items-center justify-center mx-auto shadow-2xs">
                  <Lock className="w-5 h-5" />
                </div>
                <p className="text-xs font-extrabold text-[#6b3a4a]">Nenhuma conquista desbloqueada ainda</p>
                <p className="text-[11px] font-semibold text-[#9c6375] leading-relaxed">
                  Complete dias produtivos (4/6 no checklist diário) para desbloquear marcos de 1, 2, 3, 4, 5, 7, 10, 14, 21, 30, 45, 60, 75, 90 e 120 dias com GIFs e mensagens fofinhas do Ahof!
                </p>
              </div>
            );
          }

          return (
            <div className="space-y-3">
              {milestones.map((m) => {
                const isUnlocked = unlocked.includes(m);
                if (!isUnlocked) return null;

                const imgIndex = (m * 7) % CELEBRATION_IMAGES.length;
                const msgIndex = (m * 13) % CELEBRATION_MESSAGES.length;
                const imgSrc = CELEBRATION_IMAGES[imgIndex];
                const msgText = CELEBRATION_MESSAGES[msgIndex];

                return (
                  <div key={m} className="app-card p-4 space-y-3 border-2 border-[#9be3c5] bg-gradient-to-br from-white to-[#f0faf5]">
                    <div className="flex items-center justify-between">
                      <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-[#e7f9f1] text-[#1d9a6c] flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Marco de {m} {m === 1 ? 'dia' : 'dias'}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1d9a6c]">
                        Desbloqueado ✓
                      </span>
                    </div>

                    <div className="w-full h-48 rounded-2xl overflow-hidden bg-[#ffe6ed] border border-[#ffb3c6] shadow-xs relative">
                      <img
                        src={imgSrc}
                        alt={`Conquista ${m} dias`}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="bg-white/90 border border-[#ffb3c6] rounded-2xl p-3 shadow-2xs">
                      <p className="text-xs font-bold text-[#6b3a4a] leading-relaxed text-center">
                        "{msgText}"
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  );
};
