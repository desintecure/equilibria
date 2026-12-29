import {
  DayData,
  WeekData,
  UserSettings,
  DailyProductivitySummary,
} from '../types';
import { formatDateStr, getMondayOfWeek, addDays } from './calculator';

export function getDayDataSafe(
  weeksData: Record<string, WeekData>,
  dateStr: string,
  settings: UserSettings
): DayData {
  const dateObj = new Date(dateStr + 'T00:00:00');
  const mondayStr = formatDateStr(getMondayOfWeek(dateObj));
  const week = weeksData[mondayStr];
  const existing = week?.days?.[dateStr];
  const defaultWorkoutDays = settings.defaultWorkoutDays || [1, 2, 3, 4, 5];
  const dayOfWeek = dateObj.getDay();

  return {
    dateStr,
    dayOfWeek,
    consumedCalories: existing?.consumedCalories ?? '',
    isFinalized: existing?.isFinalized ?? false,
    isFreeDay: existing?.isFreeDay ?? false,
    exerciseStatus: existing?.exerciseStatus ?? 'pendente',
    exerciseMinutesDone: existing?.exerciseMinutesDone ?? '',
    enabledWorkout: existing?.enabledWorkout ?? defaultWorkoutDays.includes(dayOfWeek),
    studies: Array.isArray(existing?.studies) ? existing!.studies! : [],
    reading: existing?.reading ?? { done: false, note: '' },
    hobbies: Array.isArray(existing?.hobbies) ? existing!.hobbies! : [],
    customHobby: typeof existing?.customHobby === 'string' ? existing!.customHobby : '',
    noDoomscrolling:
      existing?.noDoomscrolling === true
        ? true
        : existing?.noDoomscrolling === false
        ? false
        : null,
  };
}

export function evaluateDayProductivity(
  day: DayData,
  _minPillars: 1 | 2 = 1
): DailyProductivitySummary {
  const studies = day.studies || [];
  const doneSessions = studies.filter((s) => s.done);
  const studied = doneSessions.length > 0;
  const studyMinutes = doneSessions.reduce(
    (acc, s) => acc + (s.minutes !== '' && s.minutes !== undefined ? Number(s.minutes) : 0),
    0
  );

  const read = Boolean(day.reading?.done);
  const hobbies = day.hobbies || [];
  const didHobby = hobbies.length > 0;

  const exercised =
    day.exerciseStatus === 'feito' ||
    (day.exerciseMinutesDone !== '' &&
      day.exerciseMinutesDone !== undefined &&
      Number(day.exerciseMinutesDone) > 0);

  const doomscrollingLogged = day.noDoomscrolling === true || day.noDoomscrolling === false;
  const avoidedDoomscrolling = day.noDoomscrolling === true;

  const caloriesLogged =
    day.consumedCalories !== '' &&
    day.consumedCalories !== undefined &&
    Number(day.consumedCalories) > 0;

  // Core 4 pillars for "Dia produtivo": Estudo, Leitura, Hobbie, Exercício
  const pillarsDone = [studied, read, didHobby, exercised].filter(Boolean).length;
  const checklistDone = [
    studied,
    read,
    didHobby,
    avoidedDoomscrolling,
    exercised,
    caloriesLogged,
  ].filter(Boolean).length;

  // Productive day requires at least 4 of the 6 checklist items (4/6, 5/6, or 6/6)
  const isProductive = checklistDone >= 4;

  let statusLabel: 'CUMPRIDO' | 'INCOMPLETO' | 'ZERADO' = 'ZERADO';
  if (checklistDone === 0) {
    statusLabel = 'ZERADO';
  } else if (isProductive) {
    statusLabel = 'CUMPRIDO';
  } else {
    statusLabel = 'INCOMPLETO';
  }

  return {
    studied,
    studySessionsDone: doneSessions.length,
    studyMinutes,
    read,
    didHobby,
    hobbiesCount: hobbies.length,
    avoidedDoomscrolling,
    doomscrollingLogged,
    exercised,
    caloriesLogged,
    pillarsDone,
    checklistDone,
    isProductive,
    statusLabel,
  };
}

export interface RealityCheckStats {
  consecutiveZeroDays: number; // previous full consecutive days with zero productivity
  daysSinceStudy: number;
  daysSinceWorkout: number;
  shouldTriggerAlert: boolean;
  todaySummary: DailyProductivitySummary;
}

export function getRealityCheckStats(
  weeksData: Record<string, WeekData>,
  settings: UserSettings,
  todayStr: string = formatDateStr(new Date())
): RealityCheckStats {
  const minPillars = settings.productivityCfg?.minPillarsForProductiveDay || 1;
  const threshold = Math.max(1, settings.productivityCfg?.alertAfterZeroDays ?? 3);
  const todayObj = new Date(todayStr + 'T00:00:00');
  const todayDay = getDayDataSafe(weeksData, todayStr, settings);
  const todaySummary = evaluateDayProductivity(todayDay, minPillars);

  // Count consecutive full previous days that were NOT productive (zeroed)
  let consecutiveZeroDays = 0;
  for (let i = 1; i <= 60; i++) {
    const dStr = formatDateStr(addDays(todayObj, -i));
    const day = getDayDataSafe(weeksData, dStr, settings);
    const summary = evaluateDayProductivity(day, minPillars);
    if (!summary.isProductive) {
      consecutiveZeroDays++;
    } else {
      break;
    }
  }

  // Count consecutive previous days without study (capped at 30 for clean display if never studied)
  let daysSinceStudy = 0;
  if (!todaySummary.studied) {
    for (let i = 1; i <= 60; i++) {
      const dStr = formatDateStr(addDays(todayObj, -i));
      const day = getDayDataSafe(weeksData, dStr, settings);
      const summary = evaluateDayProductivity(day, minPillars);
      if (!summary.studied) {
        daysSinceStudy++;
      } else {
        break;
      }
    }
  }

  // Count consecutive previous days without workout
  let daysSinceWorkout = 0;
  if (!todaySummary.exercised) {
    for (let i = 1; i <= 60; i++) {
      const dStr = formatDateStr(addDays(todayObj, -i));
      const day = getDayDataSafe(weeksData, dStr, settings);
      const summary = evaluateDayProductivity(day, minPillars);
      if (!summary.exercised) {
        daysSinceWorkout++;
      } else {
        break;
      }
    }
  }

  // Trigger alert when previous consecutive zeroed days >= threshold (default: 3 full previous days -> entering 4th day)
  const shouldTriggerAlert = consecutiveZeroDays >= threshold;

  return {
    consecutiveZeroDays,
    daysSinceStudy,
    daysSinceWorkout,
    shouldTriggerAlert,
    todaySummary,
  };
}

export interface WeeklyProductivitySummary {
  studiedDays: number;
  readDays: number;
  hobbyDays: number;
  avoidedDoomscrollingDays: number;
  exercisedDays: number;
  productiveDays: number;
}

export function getWeeklyProductivitySummary(
  mondayDateStr: string,
  weeksData: Record<string, WeekData>,
  settings: UserSettings
): WeeklyProductivitySummary {
  const minPillars = settings.productivityCfg?.minPillarsForProductiveDay || 1;
  const monday = new Date(mondayDateStr + 'T00:00:00');
  let studiedDays = 0;
  let readDays = 0;
  let hobbyDays = 0;
  let avoidedDoomscrollingDays = 0;
  let exercisedDays = 0;
  let productiveDays = 0;

  for (let i = 0; i < 7; i++) {
    const dStr = formatDateStr(addDays(monday, i));
    const day = getDayDataSafe(weeksData, dStr, settings);
    const s = evaluateDayProductivity(day, minPillars);
    if (s.studied) studiedDays++;
    if (s.read) readDays++;
    if (s.didHobby) hobbyDays++;
    if (s.avoidedDoomscrolling) avoidedDoomscrollingDays++;
    if (s.exercised) exercisedDays++;
    if (s.isProductive) productiveDays++;
  }

  return {
    studiedDays,
    readDays,
    hobbyDays,
    avoidedDoomscrollingDays,
    exercisedDays,
    productiveDays,
  };
}

export interface DoomscrollingStats {
  streak: number;
  last30DaysAvoided: number;
  last30DaysLogged: number;
  ratePercent: number;
}

export function getDoomscrollingStats(
  weeksData: Record<string, WeekData>,
  settings: UserSettings,
  todayStr: string = formatDateStr(new Date())
): DoomscrollingStats {
  const todayObj = new Date(todayStr + 'T00:00:00');

  // Streak: start from today if marked true, otherwise start checking from yesterday
  let streak = 0;
  const todayDay = getDayDataSafe(weeksData, todayStr, settings);
  const startOffset = todayDay.noDoomscrolling === true ? 0 : todayDay.noDoomscrolling === false ? -1 : 1;

  if (startOffset !== -1) {
    for (let i = startOffset; i < 365; i++) {
      const dStr = formatDateStr(addDays(todayObj, -i));
      const day = getDayDataSafe(weeksData, dStr, settings);
      if (day.noDoomscrolling === true) {
        streak++;
      } else {
        break;
      }
    }
  }

  // Last 30 days rate (includes today)
  let last30DaysAvoided = 0;
  let last30DaysLogged = 0;
  for (let i = 0; i < 30; i++) {
    const dStr = formatDateStr(addDays(todayObj, -i));
    const day = getDayDataSafe(weeksData, dStr, settings);
    if (day.noDoomscrolling === true) {
      last30DaysAvoided++;
      last30DaysLogged++;
    } else if (day.noDoomscrolling === false) {
      last30DaysLogged++;
    }
  }

  const ratePercent = last30DaysLogged > 0 ? Math.round((last30DaysAvoided / last30DaysLogged) * 100) : 0;

  return {
    streak,
    last30DaysAvoided,
    last30DaysLogged,
    ratePercent,
  };
}

export function getProductiveStreak(
  weeksData: Record<string, WeekData>,
  settings: UserSettings,
  todayStr: string = formatDateStr(new Date())
): number {
  const minPillars = settings.productivityCfg?.minPillarsForProductiveDay || 1;
  const todayObj = new Date(todayStr + 'T00:00:00');
  const todayDay = getDayDataSafe(weeksData, todayStr, settings);
  const todayProd = evaluateDayProductivity(todayDay, minPillars).isProductive;

  let streak = 0;
  // If today is already productive, count starting today; otherwise count consecutive days ending yesterday
  const startOffset = todayProd ? 0 : 1;

  for (let i = startOffset; i <= 1500; i++) {
    const dStr = formatDateStr(addDays(todayObj, -i));
    const day = getDayDataSafe(weeksData, dStr, settings);
    if (evaluateDayProductivity(day, minPillars).isProductive) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function hasAnyLoggedData(weeksData: Record<string, WeekData>): boolean {
  for (const week of Object.values(weeksData)) {
    if (!week?.days) continue;
    for (const d of Object.values(week.days)) {
      if (!d) continue;
      if (d.consumedCalories !== '' && d.consumedCalories !== undefined && Number(d.consumedCalories) > 0) return true;
      if (d.exerciseStatus === 'feito' || d.exerciseStatus === 'pulado' || d.exerciseStatus === 'descanso') return true;
      if (d.exerciseMinutesDone !== '' && d.exerciseMinutesDone !== undefined && Number(d.exerciseMinutesDone) > 0) return true;
      if (Array.isArray(d.studies) && d.studies.length > 0) return true;
      if (d.reading?.done || (d.reading?.note && d.reading.note.trim().length > 0)) return true;
      if (Array.isArray(d.hobbies) && d.hobbies.length > 0) return true;
      if (d.noDoomscrolling === true || d.noDoomscrolling === false) return true;
      if (d.isFinalized || d.isFreeDay) return true;
    }
  }
  return false;
}

