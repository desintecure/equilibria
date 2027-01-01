import React, { useEffect, useRef, useState } from 'react';
import {
  UserSettings,
  CalorieCompensationMode,
  ExerciseRedistributionMode,
} from '../types';
import {
  AppState,
  BackupSummary,
  daysSinceDate,
  formatBackupDateBR,
  importState,
  parseManualWeight,
} from '../utils/storage';
import { getMilestoneLabel } from '../data/celebrations';
import { PWAInstallButton } from './PWAInstallButton';
import {
  Scale,
  Flame,
  Dumbbell,
  Zap,
  RotateCcw,
  Trash2,
  AlertCircle,
  Plus,
  TrendingDown,
  Database,
  Download,
  Upload,
  Sparkles,
  CheckCircle2,
  ImageDown,
  Trophy,
} from 'lucide-react';

interface PesoTabProps {
  userSettings: UserSettings;
  hasLoggedData: boolean;
  onUpdateSettings: (newSettings: UserSettings) => void;
  onResetDefaults: () => void;
  onClearCurrentWeek: () => void;
  onOpenTestCelebration: () => void;
  onExportBackup: () => void;
  onImportBackup: (state: AppState) => void;
}

function drawEquilibraIcon(size: number, maskable: boolean): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#9cc2ff');
  grad.addColorStop(1, '#ff758c');
  ctx.fillStyle = grad;

  if (maskable) {
    ctx.fillRect(0, 0, size, size);
  } else {
    const r = size * 0.22;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(size - r, 0);
    ctx.quadraticCurveTo(size, 0, size, r);
    ctx.lineTo(size, size - r);
    ctx.quadraticCurveTo(size, size, size - r, size);
    ctx.lineTo(r, size);
    ctx.quadraticCurveTo(0, size, 0, size - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fill();
  }

  // Draw crisp centered white cloud outline inside safe zone (smaller scale for maskable)
  const scale = maskable ? size / 145 : size / 105;
  ctx.save();
  ctx.translate(size / 2, size / 2 + (maskable ? 2 * scale : 1 * scale));
  ctx.scale(scale, scale);
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#ffffff';
  ctx.fillStyle = 'rgba(255,255,255,0.22)';

  ctx.beginPath();
  ctx.moveTo(-16, 14);
  ctx.lineTo(15, 14);
  ctx.bezierCurveTo(24, 14, 29, 7, 29, -1);
  ctx.bezierCurveTo(29, -8, 24, -14, 17, -15);
  ctx.bezierCurveTo(15, -24, 6, -30, -3, -28);
  ctx.bezierCurveTo(-12, -27, -19, -20, -20, -11);
  ctx.bezierCurveTo(-26, -10, -30, -4, -30, 2);
  ctx.bezierCurveTo(-30, 9, -24, 14, -16, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  return canvas.toDataURL('image/png');
}

export const PesoTab: React.FC<PesoTabProps> = ({
  userSettings,
  hasLoggedData,
  onUpdateSettings,
  onResetDefaults,
  onClearCurrentWeek,
  onOpenTestCelebration,
  onExportBackup,
  onImportBackup,
}) => {
  const [saveMessage, setSaveMessage] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  // Manual keyboard text states for weights (no forced arrow/stepper UX)
  const [initialWeightText, setInitialWeightText] = useState(String(userSettings.initialWeight));
  const [currentWeightText, setCurrentWeightText] = useState(String(userSettings.currentWeight));
  const [targetWeightText, setTargetWeightText] = useState(String(userSettings.targetWeight));

  const [newWeightVal, setNewWeightVal] = useState<string>('');
  const [newWeightDate, setNewWeightDate] = useState<string>(
    new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
  );
  const [weightError, setWeightError] = useState<string | null>(null);

  // Backup import/export feedback states
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupNotice, setBackupNotice] = useState<{ type: 'ok' | 'error'; text: string } | null>(
    null
  );
  const [pendingImport, setPendingImport] = useState<{
    state: AppState;
    summary: BackupSummary;
  } | null>(null);
  const [iconsFeedback, setIconsFeedback] = useState<string | null>(null);

  useEffect(() => {
    setInitialWeightText(String(userSettings.initialWeight));
  }, [userSettings.initialWeight]);

  useEffect(() => {
    setCurrentWeightText(String(userSettings.currentWeight));
  }, [userSettings.currentWeight]);

  useEffect(() => {
    setTargetWeightText(String(userSettings.targetWeight));
  }, [userSettings.targetWeight]);

  const triggerSaved = () => {
    setSaveMessage(true);
    setTimeout(() => setSaveMessage(false), 1800);
  };

  const handleChange = <K extends keyof UserSettings>(
    field: K,
    value: UserSettings[K]
  ) => {
    onUpdateSettings({ ...userSettings, [field]: value });
    triggerSaved();
  };

  const commitManualWeightField = (
    field: 'initialWeight' | 'currentWeight' | 'targetWeight',
    raw: string,
    fallbackSetter: (v: string) => void
  ) => {
    const parsed = parseManualWeight(raw);
    if (parsed === null) {
      fallbackSetter(String(userSettings[field]));
      return;
    }
    handleChange(field, parsed);
    fallbackSetter(String(parsed));
  };

  const handleAddWeightEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const numericWeight = parseManualWeight(newWeightVal);
    if (numericWeight === null) {
      setWeightError('Digite um peso válido usando o teclado (ex.: 83,5).');
      return;
    }
    setWeightError(null);

    const history = userSettings.weightHistory || [];
    const updatedHistory = [
      ...history,
      { date: newWeightDate.trim() || 'Hoje', weight: numericWeight },
    ];

    onUpdateSettings({
      ...userSettings,
      currentWeight: numericWeight,
      weightHistory: updatedHistory,
    });
    setNewWeightVal('');
    triggerSaved();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = importState(content);
      if (!result.ok) {
        setPendingImport(null);
        setBackupNotice({ type: 'error', text: result.error });
      } else {
        setBackupNotice(null);
        setPendingImport({ state: result.state, summary: result.summary });
      }
    };
    reader.onerror = () => {
      setBackupNotice({ type: 'error', text: 'Não foi possível ler o arquivo selecionado.' });
    };
    reader.readAsText(file);
  };

  const handleExportClick = () => {
    onExportBackup();
    setBackupNotice({ type: 'ok', text: 'Backup .json baixado com sucesso.' });
    setTimeout(() => setBackupNotice(null), 3500);
  };

  const handleConfirmImport = () => {
    if (!pendingImport) return;
    onImportBackup(pendingImport.state);
    setPendingImport(null);
    setBackupNotice({ type: 'ok', text: 'Dados restaurados com sucesso!' });
    setTimeout(() => setBackupNotice(null), 3500);
  };

  const handleGeneratePwaIcons = () => {
    const files: Array<{ name: string; size: number; maskable: boolean }> = [
      { name: 'icon-192.png', size: 192, maskable: false },
      { name: 'icon-512.png', size: 512, maskable: false },
      { name: 'icon-maskable-512.png', size: 512, maskable: true },
      { name: 'apple-touch-icon.png', size: 180, maskable: false },
    ];
    files.forEach((item, idx) => {
      setTimeout(() => {
        const dataUrl = drawEquilibraIcon(item.size, item.maskable);
        if (!dataUrl) return;
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = item.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }, idx * 220);
    });
    setIconsFeedback('4 ícones PNG enviados para download (192, 512, maskable e Apple 180).');
    setTimeout(() => setIconsFeedback(null), 4500);
  };

  const daysOfWeek = [
    { id: 0, label: 'D' },
    { id: 1, label: 'S' },
    { id: 2, label: 'T' },
    { id: 3, label: 'Q' },
    { id: 4, label: 'Q' },
    { id: 5, label: 'S' },
    { id: 6, label: 'S' },
  ];

  const toggleWorkoutDay = (dayId: number) => {
    const currentDays = userSettings.defaultWorkoutDays || [1, 2, 3, 4, 5];
    let updatedDays = [...currentDays];
    if (updatedDays.includes(dayId)) {
      if (updatedDays.length === 1) return;
      updatedDays = updatedDays.filter((d) => d !== dayId);
    } else {
      updatedDays.push(dayId);
    }
    handleChange('defaultWorkoutDays', updatedDays);
  };

  const history =
    userSettings.weightHistory && userSettings.weightHistory.length > 0
      ? userSettings.weightHistory
      : [
          { date: 'Início', weight: userSettings.initialWeight || 87 },
          { date: 'Atual', weight: userSettings.currentWeight || 84 },
        ];

  const weights = history.map((h) => h.weight);
  const minW = Math.min(...weights, userSettings.targetWeight || 77) - 1;
  const maxW = Math.max(...weights, userSettings.initialWeight || 87) + 1;
  const rangeW = maxW - minW || 1;

  const chartWidth = 280;
  const chartHeight = 120;
  const padX = 22;
  const points = history.map((h, i) => {
    const x =
      history.length === 1
        ? chartWidth / 2
        : (i / (history.length - 1)) * (chartWidth - padX * 2) + padX;
    const y = chartHeight - ((h.weight - minW) / rangeW) * (chartHeight - 40) - 22;
    return { x, y, ...h };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const targetLineY =
    chartHeight - ((userSettings.targetWeight - minW) / rangeW) * (chartHeight - 40) - 22;

  const prodCfg = userSettings.productivityCfg || {
    minPillarsForProductiveDay: 1,
    alertAfterZeroDays: 3,
  };
  const doomAlertEnabled = userSettings.doomAlertEnabled !== false;
  const unlockedMilestones = userSettings.unlockedMilestones || [];

  const formattedLastBackup = formatBackupDateBR(userSettings.lastBackupDate);
  const daysSinceBackup = daysSinceDate(userSettings.lastBackupDate);
  const needsBackupReminder =
    hasLoggedData && (daysSinceBackup === null || daysSinceBackup > 7);

  return (
    <div className="pb-28 pt-4 px-4 max-w-md mx-auto space-y-4 text-left animate-fadeIn">
      {/* Weight Progress Card & Line Chart */}
      <div className="app-card p-5 space-y-4 overflow-hidden">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
            <Scale className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">
              Acompanhamento de Peso & Curva
            </h4>
            <p className="text-[11px] font-semibold text-[#9c6375]">
              Digite os valores pelo teclado rumo aos {userSettings.targetWeight} kg
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="min-w-0">
            <label className="text-[11px] font-bold text-[#9c6375] block">Inicial</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="87"
              value={initialWeightText}
              onChange={(e) => {
                setInitialWeightText(e.target.value);
                const parsed = parseManualWeight(e.target.value);
                if (parsed !== null) {
                  handleChange('initialWeight', parsed);
                }
              }}
              onBlur={() =>
                commitManualWeightField('initialWeight', initialWeightText, setInitialWeightText)
              }
              className="w-full min-w-0 mt-1 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-2.5 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[11px] font-bold text-[#9c6375] block">Atual</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="84,0"
              value={currentWeightText}
              onChange={(e) => {
                setCurrentWeightText(e.target.value);
                const parsed = parseManualWeight(e.target.value);
                if (parsed !== null) {
                  handleChange('currentWeight', parsed);
                }
              }}
              onBlur={() =>
                commitManualWeightField('currentWeight', currentWeightText, setCurrentWeightText)
              }
              className="w-full min-w-0 mt-1 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-2.5 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[11px] font-bold text-[#9c6375] block">Meta Final</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="77"
              value={targetWeightText}
              onChange={(e) => {
                setTargetWeightText(e.target.value);
                const parsed = parseManualWeight(e.target.value);
                if (parsed !== null) {
                  handleChange('targetWeight', parsed);
                }
              }}
              onBlur={() =>
                commitManualWeightField('targetWeight', targetWeightText, setTargetWeightText)
              }
              className="w-full min-w-0 mt-1 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-2.5 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          </div>
        </div>

        {/* Responsive SVG Weight Loss Line Chart */}
        <div className="bg-[#fff0f3] p-3.5 rounded-2xl border border-[#ffb3c6] space-y-2">
          <div className="w-full flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#6b3a4a] flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5 text-[#ff758c]" /> Curva de Queda
            </span>
            <span className="text-[10px] font-bold text-[#9c6375]">
              Meta: {userSettings.targetWeight} kg
            </span>
          </div>

          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-auto block"
              preserveAspectRatio="xMidYMid meet"
            >
              <line
                x1="10"
                y1={targetLineY}
                x2={chartWidth - 10}
                y2={targetLineY}
                stroke="#7ba4f4"
                strokeDasharray="4 4"
                strokeWidth="1.5"
                opacity="0.7"
              />
              {points.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#ff758c"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
              )}
              {points.map((p, idx) => (
                <g key={idx}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4.5"
                    fill="#ffffff"
                    stroke="#ff758c"
                    strokeWidth="2.5"
                  />
                  <text
                    x={p.x}
                    y={p.y - 9}
                    textAnchor="middle"
                    fontSize="9.5"
                    fontWeight="800"
                    fill="#6b3a4a"
                  >
                    {p.weight}
                  </text>
                  <text
                    x={p.x}
                    y={chartHeight - 4}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="#9c6375"
                  >
                    {p.date}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Manual keyboard entry form (no arrow/step selection) */}
        <form onSubmit={handleAddWeightEntry} className="space-y-2 pt-0.5">
          <div className="grid grid-cols-12 gap-2">
            <input
              type="text"
              placeholder="Data (ex: 29/12)"
              value={newWeightDate}
              onChange={(e) => setNewWeightDate(e.target.value)}
              className="col-span-5 min-w-0 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-semibold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
            <input
              type="text"
              inputMode="decimal"
              placeholder="Digite o peso (ex: 83,5)"
              value={newWeightVal}
              onChange={(e) => {
                setNewWeightVal(e.target.value);
                if (weightError) setWeightError(null);
              }}
              className="col-span-7 min-w-0 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          </div>
          {weightError && (
            <p className="text-[11px] font-bold text-[#d94b64]">{weightError}</p>
          )}
          <button
            type="submit"
            className="w-full py-2.5 bg-[#ff758c] hover:bg-[#ff5c89] text-white rounded-full text-xs font-extrabold shadow-xs transition-all flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Inserir peso atual
          </button>
        </form>
      </div>

      {/* Calories Parameters */}
      <div className="app-card p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">
              Parâmetros de Calorias
            </h4>
            <p className="text-[11px] font-semibold text-[#9c6375]">
              Banco semanal e piso de segurança
            </p>
          </div>
        </div>

        <p className="text-xs text-[#9c6375] text-left font-bold">
          {saveMessage ? '✓ Salvo automaticamente' : 'Alterações salvas automaticamente'}
        </p>

        <div className="grid grid-cols-2 gap-3">
          <div className="min-w-0">
            <label className="text-[11px] font-bold text-[#9c6375] block">
              Meta Semanal (kcal)
            </label>
            <input
              type="number"
              value={userSettings.weeklyCalories}
              onChange={(e) => handleChange('weeklyCalories', Number(e.target.value))}
              className="w-full min-w-0 mt-1 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[11px] font-bold text-[#9c6375] block">
              Piso Mínimo (kcal)
            </label>
            <input
              type="number"
              value={userSettings.dailySafetyFloor}
              onChange={(e) => handleChange('dailySafetyFloor', Number(e.target.value))}
              className="w-full min-w-0 mt-1 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[11px] font-bold text-[#9c6375] block">
              Dia Livre (kcal)
            </label>
            <input
              type="number"
              value={userSettings.freeDayValue}
              onChange={(e) => handleChange('freeDayValue', Number(e.target.value))}
              className="w-full min-w-0 mt-1 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          </div>
          <div className="min-w-0">
            <label className="text-[11px] font-bold text-[#9c6375] block">
              Sábado (kcal)
            </label>
            <input
              type="number"
              value={userSettings.saturdayValue}
              onChange={(e) => handleChange('saturdayValue', Number(e.target.value))}
              className="w-full min-w-0 mt-1 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          </div>
          <div className="min-w-0 col-span-2">
            <label className="text-[11px] font-bold text-[#9c6375] block">
              Domingo (kcal)
            </label>
            <input
              type="number"
              value={userSettings.sundayValue}
              onChange={(e) => handleChange('sundayValue', Number(e.target.value))}
              className="w-full min-w-0 mt-1 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-[#9c6375] block">
            Compensação de Excesso
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'free_day', label: 'Dia Livre' },
                { id: 'divide_remaining', label: 'Dividir' },
                { id: 'next_day', label: 'Dia seguinte' },
              ] as Array<{ id: CalorieCompensationMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChange('calorieCompensationMode', opt.id)}
                className={`py-2 px-1.5 rounded-xl text-[11px] font-bold border transition-all ${
                  (userSettings.calorieCompensationMode || 'free_day') === opt.id
                    ? 'bg-[#ffe6ed] border-[#ff758c] text-[#6b3a4a]'
                    : 'bg-white border-[#ffb3c6] text-[#9c6375]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-[#9c6375] block">
            Regra do Próximo Dia Livre
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleChange('freeDayRule', 'calendar')}
              className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border ${
                (userSettings.freeDayRule || 'calendar') === 'calendar'
                  ? 'bg-[#ffe6ed] border-[#ff758c] text-[#6b3a4a]'
                  : 'bg-white border-[#ffb3c6] text-[#9c6375]'
              }`}
            >
              Semana Calendário
            </button>
            <button
              type="button"
              onClick={() => handleChange('freeDayRule', 'rolling')}
              className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border ${
                userSettings.freeDayRule === 'rolling'
                  ? 'bg-[#ffe6ed] border-[#ff758c] text-[#6b3a4a]'
                  : 'bg-white border-[#ffb3c6] text-[#9c6375]'
              }`}
            >
              Intervalo 7 Dias
            </button>
          </div>
        </div>

        <label className="flex items-center justify-between gap-2 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2.5 cursor-pointer">
          <span className="text-xs font-bold text-[#6b3a4a]">
            Creditar sobra no Dia Livre / fim de semana
          </span>
          <input
            type="checkbox"
            checked={Boolean(userSettings.creditUnusedCalories)}
            onChange={(e) => handleChange('creditUnusedCalories', e.target.checked)}
            className="w-4 h-4 accent-[#ff758c]"
          />
        </label>
      </div>

      {/* Exercise Parameters */}
      <div className="app-card p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
            <Dumbbell className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">
              Parâmetros de Exercícios
            </h4>
            <p className="text-[11px] font-semibold text-[#9c6375]">
              Minutos semanais e dias padrão
            </p>
          </div>
        </div>

        <div>
          <label className="text-[11px] font-bold text-[#9c6375] block">
            Minutos Semanais
          </label>
          <input
            type="number"
            value={userSettings.weeklyExerciseMinutes}
            onChange={(e) => handleChange('weeklyExerciseMinutes', Number(e.target.value))}
            className="w-full min-w-0 mt-1 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-[#9c6375] block mb-1.5">
            Dias Padrão de Treino
          </label>
          <div className="flex justify-between gap-1">
            {daysOfWeek.map((day) => {
              const isActive = (userSettings.defaultWorkoutDays || [1, 2, 3, 4, 5]).includes(
                day.id
              );
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => toggleWorkoutDay(day.id)}
                  className={`w-9 h-9 rounded-xl text-xs font-extrabold transition-all border ${
                    isActive
                      ? 'bg-[#ff758c] text-white border-[#ff758c] shadow-xs'
                      : 'bg-[#fff0f3] text-[#9c6375] border-[#ffb3c6]'
                  }`}
                >
                  {day.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-[#9c6375] block">
            Redistribuição de Atraso
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'add_delay', label: 'Somar atraso' },
                { id: 'equal_division', label: 'Divisão igual' },
              ] as Array<{ id: ExerciseRedistributionMode; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChange('exerciseRedistributionMode', opt.id)}
                className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all ${
                  (userSettings.exerciseRedistributionMode || 'add_delay') === opt.id
                    ? 'bg-[#ffe6ed] border-[#ff758c] text-[#6b3a4a]'
                    : 'bg-white border-[#ffb3c6] text-[#9c6375]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Productivity Parameters Card */}
      <div className="app-card p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">
              Parâmetros de Produtividade
            </h4>
            <p className="text-[11px] font-semibold text-[#9c6375]">
              Rigor do dia produtivo, alerta e marcos
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-[#9c6375] block">
            Critério de dia produtivo
          </label>
          <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2.5 text-xs font-bold text-[#6b3a4a]">
            Mínimo 4/6 itens cumpridos (estudo, leitura, hobby, sem doomscrolling, exercício e calorias).
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-[#9c6375] block">
            Dias seguidos zerados para alerta
          </label>
          <input
            type="number"
            min="1"
            max="14"
            value={prodCfg.alertAfterZeroDays}
            onChange={(e) =>
              handleChange('productivityCfg', {
                ...prodCfg,
                alertAfterZeroDays: Math.max(1, Number(e.target.value) || 3),
              })
            }
            className="w-full min-w-0 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 text-xs font-bold text-[#6b3a4a] focus:outline-none focus:border-[#ff758c]"
          />
          <p className="text-[10px] font-semibold text-[#9c6375]">
            Padrão: 3 dias completos zerados (entrando no 4º dia dispara o banner coral na aba Hoje).
          </p>
        </div>

        {/* Toggle for doomscrolling reality-check modal */}
        <label className="flex items-center justify-between gap-2 bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2.5 cursor-pointer">
          <span className="text-xs font-bold text-[#6b3a4a] leading-snug">
            Mostrar alerta de choque ao marcar doomscrolling
          </span>
          <input
            type="checkbox"
            checked={doomAlertEnabled}
            onChange={(e) => handleChange('doomAlertEnabled', e.target.checked)}
            className="w-4 h-4 accent-[#ff758c] shrink-0"
          />
        </label>

        {/* Unlocked milestones history */}
        {unlockedMilestones.length > 0 && (
          <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-2xl p-3 space-y-2">
            <p className="text-[11px] font-extrabold text-[#6b3a4a] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[#f5b942]" />
              Marcos já desbloqueados
            </p>
            <div className="flex flex-wrap gap-1.5">
              {unlockedMilestones.map((m) => (
                <span
                  key={m}
                  className="px-2.5 py-0.5 rounded-full bg-white border border-[#ffb3c6] text-[10px] font-extrabold text-[#6b3a4a]"
                >
                  {getMilestoneLabel(m)}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Discreet test celebration button */}
        <button
          type="button"
          onClick={onOpenTestCelebration}
          className="w-full py-2 px-3 rounded-full bg-[#fff0f3] hover:bg-[#ffe6ed] border border-[#ffb3c6] text-[#6b3a4a] text-[11px] font-bold transition-all flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#ff758c]" />
          Testar tela de parabéns
        </button>
      </div>

      {/* NEW: Dados & Backup (.json) + PWA Card */}
      <div className="app-card p-5 space-y-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#ffe6ed] flex items-center justify-center text-[#ff758c] shrink-0">
            <Database className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-extrabold text-[#6b3a4a]">Dados & Backup</h4>
            <p className="text-[11px] font-semibold text-[#9c6375]">
              Exporte ou restaure seu histórico em .json
            </p>
          </div>
        </div>

        <div className="bg-[#fff0f3] border border-[#ffb3c6] rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-[11px] font-bold text-[#9c6375]">
          <span>
            Último backup:{' '}
            <strong className="text-[#6b3a4a]">
              {formattedLastBackup || 'Nenhum backup feito ainda'}
            </strong>
          </span>
        </div>

        {needsBackupReminder && (
          <div className="bg-[#fff8e6] border border-[#f5d892] rounded-xl px-3 py-2 flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-[#b7791f] shrink-0 mt-0.5" />
            <p className="text-[11px] font-bold text-[#7a520e]">
              {daysSinceBackup === null
                ? 'Você já tem dados salvos. Vale exportar um backup .json para guardar fora do navegador.'
                : `Faz ${daysSinceBackup} dias desde o último backup. Considere exportar uma cópia atualizada.`}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExportClick}
            className="w-full py-2.5 px-3 rounded-full bg-[#ff758c] hover:bg-[#ff5c89] text-white text-xs font-extrabold shadow-xs transition-all flex items-center justify-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar backup (.json)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-full bg-white hover:bg-[#ffe6ed] border border-[#ffb3c6] text-[#6b3a4a] text-xs font-extrabold transition-all flex items-center justify-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-[#ff758c]" />
            Importar backup (.json)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        {backupNotice && (
          <div
            className={`rounded-xl px-3 py-2 text-[11px] font-bold flex items-center gap-2 border ${
              backupNotice.type === 'ok'
                ? 'bg-[#e7f9f1] border-[#9be3c5] text-[#1d9a6c]'
                : 'bg-[#ffe8ec] border-[#f7bcc8] text-[#d94b64]'
            }`}
          >
            {backupNotice.type === 'ok' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{backupNotice.text}</span>
          </div>
        )}

        {/* Inline 2-step confirmation for JSON Import */}
        {pendingImport && (
          <div className="bg-[#fff8e6] border-2 border-[#f5d892] rounded-2xl p-3.5 space-y-2.5 animate-fadeIn">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-[#b7791f] shrink-0 mt-0.5" />
              <div className="space-y-1 text-[11px] font-bold text-[#7a520e]">
                <p>Backup validado! O que será restaurado:</p>
                <ul className="list-disc list-inside font-semibold space-y-0.5">
                  <li>{pendingImport.summary.weeksCount} semana(s) e {pendingImport.summary.daysCount} dia(s) registrados</li>
                  <li>{pendingImport.summary.weightEntries} registro(s) de peso</li>
                  <li>{pendingImport.summary.booksCount} livro(s) na meta anual</li>
                  {pendingImport.summary.unlockedMilestonesCount > 0 && (
                    <li>{pendingImport.summary.unlockedMilestonesCount} marco(s) desbloqueado(s)</li>
                  )}
                </ul>
                <p className="pt-0.5">Substituir os dados atuais por este backup?</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-3 py-1.5 rounded-full text-xs font-bold bg-white text-[#7a520e] border border-[#f5d892]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="px-3 py-1.5 rounded-full text-xs font-extrabold bg-[#f5b942] text-white shadow-xs"
              >
                Confirmar restauração
              </button>
            </div>
          </div>
        )}

        {/* In-app PWA install prompt (auto-hides if standalone) */}
        <div className="pt-1 border-t border-[#ffb3c6]/70 space-y-2">
          <PWAInstallButton />
          <button
            type="button"
            onClick={handleGeneratePwaIcons}
            className="w-full py-2 px-3 rounded-full bg-[#fff0f3] hover:bg-[#ffe6ed] border border-[#ffb3c6] text-[#9c6375] hover:text-[#6b3a4a] text-[11px] font-bold transition-all flex items-center justify-center gap-1.5"
          >
            <ImageDown className="w-3.5 h-3.5" />
            Gerar ícones PWA (PNG)
          </button>
          {iconsFeedback && (
            <p className="text-[10px] font-bold text-[#1d9a6c] text-center">{iconsFeedback}</p>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3 pt-1">
        <button
          type="button"
          onClick={() => setShowResetConfirm(true)}
          className="w-full py-3 bg-white border-2 border-[#ffb3c6] text-[#6b3a4a] rounded-full text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-[#ffe6ed] transition-all shadow-xs"
        >
          <RotateCcw className="w-4 h-4 text-[#ff758c]" /> Restaurar Padrões
        </button>

        <button
          type="button"
          onClick={() => setShowClearConfirm(true)}
          className="w-full py-3 bg-[#ffe8ec] border-2 border-[#f7bcc8] text-[#d94b64] rounded-full text-xs font-extrabold flex items-center justify-center gap-2 hover:bg-[#ffdbe2] transition-all shadow-xs"
        >
          <Trash2 className="w-4 h-4 text-[#d94b64]" /> Limpar Dados da Semana Atual
        </button>
      </div>

      {/* Inline Reset Defaults Confirmation */}
      {showResetConfirm && (
        <div className="bg-[#fff8e6] border-2 border-[#f5d892] rounded-3xl p-4 space-y-3 animate-fadeIn">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-[#b7791f] shrink-0 mt-0.5" />
            <p className="text-xs font-bold text-[#7a520e] text-left">
              Restaurar todos os parâmetros para os valores padrão? (Seus registros de dias e objetivos não serão apagados.)
            </p>
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowResetConfirm(false)}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-[#7a520e] border border-[#f5d892]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                onResetDefaults();
                setShowResetConfirm(false);
              }}
              className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#f5b942] text-white shadow-xs"
            >
              Sim, restaurar
            </button>
          </div>
        </div>
      )}

      {/* Inline Clear Current Week Confirmation */}
      {showClearConfirm && (
        <div className="app-card-coral p-4 space-y-3 animate-fadeIn">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-[#d94b64] shrink-0 mt-0.5" />
            <p className="text-xs font-bold text-[#7d1f32] text-left">
              Limpar todos os registros desta semana (calorias, treinos e checklist)? Toque para confirmar.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 justify-end">
            <button
              type="button"
              onClick={() => setShowClearConfirm(false)}
              className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-white text-[#d94b64] border border-[#f7bcc8]"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                onClearCurrentWeek();
                setShowClearConfirm(false);
              }}
              className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#d94b64] text-white shadow-xs"
            >
              Sim, limpar semana
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
