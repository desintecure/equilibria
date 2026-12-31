import { UserSettings, WeekData, DayData } from '../types';
import { formatDateStr } from './calculator';

export const STORAGE_KEY = 'equilibra-v1';
export const BACKUP_VERSION = 2;

export interface AppState {
  settings: UserSettings;
  weeksData: Record<string, WeekData>;
}

export interface BackupPayload {
  app: 'Equilibra';
  version: number;
  exportedAt: string;
  settings: UserSettings;
  weeksData: Record<string, WeekData>;
}

export interface BackupSummary {
  weeksCount: number;
  daysCount: number;
  weightEntries: number;
  booksCount: number;
  unlockedMilestonesCount: number;
  exportedAt: string | null;
}

export const defaultSettings: UserSettings = {
  initialWeight: 87,
  targetWeight: 77,
  currentWeight: 84,
  weeklyCalories: 10000,
  dailySafetyFloor: 1200,
  freeDayValue: 2200,
  saturdayValue: 1800,
  sundayValue: 1450,
  freeDayRule: 'calendar',
  calorieCompensationMode: 'free_day',
  creditUnusedCalories: true,
  weeklyExerciseMinutes: 150,
  defaultWorkoutDays: [1, 2, 3, 4, 5],
  exerciseRedistributionMode: 'add_delay',
  weightHistory: [
    { date: '01/12', weight: 87 },
    { date: '10/12', weight: 85.8 },
    { date: '20/12', weight: 84.5 },
    { date: 'Hoje', weight: 84 },
  ],
  productivityCfg: {
    minPillarsForProductiveDay: 1,
    alertAfterZeroDays: 3,
  },
  annualGoals: {
    english: {
      status: 'Estudando',
      note: '',
    },
    concurso: {
      status: 'Estudando',
      note: '',
    },
    cnh: {
      stagesCompleted: [],
      note: '',
    },
    doomscrolling: {
      note: '',
    },
    books: {
      count: 0,
      titles: '',
    },
  },
  hasSeenStartWelcome: false,
  lastCelebratedMilestone: 0,
  lastCelebratedChecklistDate: undefined,
  unlockedMilestones: [],
  usedCelebrationImages: [],
  lastCelebrationImgIdx: -1,
  lastBackupDate: null,
  doomAlertEnabled: true,
  doomHoursEstimate: 6,
};

// Migração segura: preserva integralmente todos os dados salvos (pesos, calorias, treinos, parâmetros)
// e apenas preenche campos novos ausentes com valores padrão.
export function migrateSettings(raw: unknown): UserSettings {
  if (!raw || typeof raw !== 'object') return defaultSettings;
  const saved = raw as Partial<UserSettings>;

  return {
    ...defaultSettings,
    ...saved,
    weightHistory:
      Array.isArray(saved.weightHistory) && saved.weightHistory.length > 0
        ? saved.weightHistory
        : defaultSettings.weightHistory,
    defaultWorkoutDays:
      Array.isArray(saved.defaultWorkoutDays) && saved.defaultWorkoutDays.length > 0
        ? saved.defaultWorkoutDays
        : defaultSettings.defaultWorkoutDays,
    productivityCfg: {
      minPillarsForProductiveDay:
        saved.productivityCfg?.minPillarsForProductiveDay === 2 ? 2 : 1,
      alertAfterZeroDays:
        typeof saved.productivityCfg?.alertAfterZeroDays === 'number' &&
        saved.productivityCfg.alertAfterZeroDays >= 1
          ? saved.productivityCfg.alertAfterZeroDays
          : 3,
    },
    annualGoals: {
      english: {
        status:
          saved.annualGoals?.english?.status || defaultSettings.annualGoals.english.status,
        note: saved.annualGoals?.english?.note ?? '',
        subtasks: Array.isArray(saved.annualGoals?.english?.subtasks)
          ? saved.annualGoals.english.subtasks
          : [],
      },
      concurso: {
        status:
          saved.annualGoals?.concurso?.status || defaultSettings.annualGoals.concurso.status,
        note: saved.annualGoals?.concurso?.note ?? '',
        subtasks: Array.isArray(saved.annualGoals?.concurso?.subtasks)
          ? saved.annualGoals.concurso.subtasks
          : [],
      },
      cnh: {
        stagesCompleted: Array.isArray(saved.annualGoals?.cnh?.stagesCompleted)
          ? saved.annualGoals!.cnh!.stagesCompleted
          : [],
        note: saved.annualGoals?.cnh?.note ?? '',
        subtasks: Array.isArray(saved.annualGoals?.cnh?.subtasks)
          ? saved.annualGoals.cnh.subtasks
          : [],
      },
      doomscrolling: {
        note: saved.annualGoals?.doomscrolling?.note ?? '',
        subtasks: Array.isArray(saved.annualGoals?.doomscrolling?.subtasks)
          ? saved.annualGoals.doomscrolling.subtasks
          : [],
      },
      books: {
        count:
          typeof saved.annualGoals?.books?.count === 'number'
            ? saved.annualGoals.books.count
            : 0,
        titles: saved.annualGoals?.books?.titles ?? '',
        bookList: Array.isArray(saved.annualGoals?.books?.bookList)
          ? saved.annualGoals.books.bookList
          : [],
      },
    },
    hasSeenStartWelcome:
      typeof saved.hasSeenStartWelcome === 'boolean' ? saved.hasSeenStartWelcome : false,
    lastCelebratedMilestone:
      typeof saved.lastCelebratedMilestone === 'number' &&
      saved.lastCelebratedMilestone >= 0
        ? saved.lastCelebratedMilestone
        : 0,
    lastCelebratedChecklistDate:
      typeof saved.lastCelebratedChecklistDate === 'string'
        ? saved.lastCelebratedChecklistDate
        : undefined,
    unlockedMilestones: Array.isArray(saved.unlockedMilestones)
      ? Array.from(
          new Set(saved.unlockedMilestones.filter((m) => typeof m === 'number' && m > 0))
        ).sort((a, b) => a - b)
      : [],
    usedCelebrationImages: Array.isArray(saved.usedCelebrationImages)
      ? Array.from(
          new Set(saved.usedCelebrationImages.filter((idx) => typeof idx === 'number' && idx >= 0))
        )
      : [],
    lastCelebrationImgIdx:
      typeof saved.lastCelebrationImgIdx === 'number' ? saved.lastCelebrationImgIdx : -1,
    lastBackupDate:
      typeof saved.lastBackupDate === 'string' ? saved.lastBackupDate : null,
    doomAlertEnabled:
      typeof saved.doomAlertEnabled === 'boolean' ? saved.doomAlertEnabled : true,
    doomHoursEstimate:
      typeof saved.doomHoursEstimate === 'number' &&
      saved.doomHoursEstimate > 0 &&
      saved.doomHoursEstimate <= 24
        ? saved.doomHoursEstimate
        : 6,
  };
}

export function migrateWeeksData(raw: unknown): Record<string, WeekData> {
  if (!raw || typeof raw !== 'object') return {};
  const saved = raw as Record<string, WeekData>;
  const migrated: Record<string, WeekData> = {};

  Object.entries(saved).forEach(([weekKey, week]) => {
    if (!week || typeof week !== 'object') return;
    const days: Record<string, DayData> = {};
    if (week.days && typeof week.days === 'object') {
      Object.entries(week.days).forEach(([dayKey, d]) => {
        if (!d || typeof d !== 'object') return;
        days[dayKey] = {
          ...d,
          studies: Array.isArray(d.studies) ? d.studies : [],
          reading: d.reading ?? { done: false, note: '' },
          hobbies: Array.isArray(d.hobbies) ? d.hobbies : [],
          customHobby: typeof d.customHobby === 'string' ? d.customHobby : '',
          noDoomscrolling:
            d.noDoomscrolling === true
              ? true
              : d.noDoomscrolling === false
              ? false
              : null,
        };
      });
    }
    migrated[weekKey] = {
      ...week,
      weekStartDate: week.weekStartDate || weekKey,
      format: week.format || 'sat_sun',
      days,
      extraItems: Array.isArray(week.extraItems) ? week.extraItems : [],
    };
  });

  return migrated;
}

export function loadState(): AppState {
  let settings = defaultSettings;
  let weeksData: Record<string, WeekData> = {};

  try {
    const savedSettings = localStorage.getItem(`${STORAGE_KEY}-settings`);
    if (savedSettings) {
      settings = migrateSettings(JSON.parse(savedSettings));
    }
  } catch (e) {
    console.error('Erro ao carregar configurações:', e);
  }

  try {
    const savedWeeks = localStorage.getItem(`${STORAGE_KEY}-weeks`);
    if (savedWeeks) {
      weeksData = migrateWeeksData(JSON.parse(savedWeeks));
    }
  } catch (e) {
    console.error('Erro ao carregar semanas:', e);
  }

  return { settings, weeksData };
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(`${STORAGE_KEY}-settings`, JSON.stringify(state.settings));
  } catch (e) {
    console.error('Erro ao salvar configurações:', e);
  }
  try {
    localStorage.setItem(`${STORAGE_KEY}-weeks`, JSON.stringify(state.weeksData));
  } catch (e) {
    console.error('Erro ao salvar semanas:', e);
  }
}

export function exportState(state: AppState): { json: string; filename: string; exportedAt: string } {
  const now = new Date();
  const dateStr = formatDateStr(now);
  const exportedAt = now.toISOString();
  const payload: BackupPayload = {
    app: 'Equilibra',
    version: BACKUP_VERSION,
    exportedAt,
    settings: {
      ...state.settings,
      lastBackupDate: exportedAt,
    },
    weeksData: state.weeksData,
  };
  return {
    json: JSON.stringify(payload, null, 2),
    filename: `equilibra-backup-${dateStr}.json`,
    exportedAt,
  };
}

export type ImportResult =
  | { ok: true; state: AppState; summary: BackupSummary }
  | { ok: false; error: string };

export function importState(rawJson: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'O arquivo não é um JSON válido.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Formato de backup inválido.' };
  }

  const obj = parsed as Record<string, unknown>;
  const rawSettings = obj.settings ?? obj['equilibra-v1-settings'];
  const rawWeeks = obj.weeksData ?? obj.weeks ?? obj['equilibra-v1-weeks'];

  if (!rawSettings && !rawWeeks) {
    return {
      ok: false,
      error: 'Este arquivo não contém dados reconhecidos do Equilibra (settings ou weeksData).',
    };
  }

  if (rawSettings !== undefined && (typeof rawSettings !== 'object' || rawSettings === null)) {
    return { ok: false, error: 'O campo de configurações no backup está inválido.' };
  }

  if (rawWeeks !== undefined && (typeof rawWeeks !== 'object' || rawWeeks === null || Array.isArray(rawWeeks))) {
    return { ok: false, error: 'O campo de semanas no backup está inválido.' };
  }

  const settings = migrateSettings(rawSettings ?? defaultSettings);
  const weeksData = migrateWeeksData(rawWeeks ?? {});

  const weekKeys = Object.keys(weeksData);
  const daysCount = weekKeys.reduce(
    (acc, k) => acc + Object.keys(weeksData[k]?.days || {}).length,
    0
  );

  const summary: BackupSummary = {
    weeksCount: weekKeys.length,
    daysCount,
    weightEntries: settings.weightHistory?.length || 0,
    booksCount: settings.annualGoals?.books?.count || 0,
    unlockedMilestonesCount: settings.unlockedMilestones?.length || 0,
    exportedAt: typeof obj.exportedAt === 'string' ? obj.exportedAt : null,
  };

  return { ok: true, state: { settings, weeksData }, summary };
}

export function formatBackupDateBR(isoDate: string | null | undefined): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function daysSinceDate(isoDate: string | null | undefined): number | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (isNaN(parsed.getTime())) return null;
  const diffMs = Date.now() - parsed.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

export function parseManualWeight(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.').replace(/[^0-9.]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0 || num > 400) return null;
  return Math.round(num * 100) / 100;
}
