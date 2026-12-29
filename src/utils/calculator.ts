import { WeekData, UserSettings, CalculatedWeekResult, CalculatedDayResult } from '../types';

// Helper to get date string YYYY-MM-DD
export function formatDateStr(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Get Monday of a given date's week
export function getMondayOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

// Add days to date
export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Get array of 7 dates for the week starting on Monday
export function getWeekDaysArray(mondayDate: Date): Date[] {
  const dates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    dates.push(addDays(mondayDate, i));
  }
  return dates;
}

// Format friendly date e.g. "21 de dezembro"
export function formatFriendlyDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
}

export function formatShortDay(date: Date): string {
  return date.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric' });
}

export function calcWeek(
  mondayDateStr: string,
  weekData: WeekData,
  settings: UserSettings
): CalculatedWeekResult {
  const mondayDate = new Date(mondayDateStr + 'T00:00:00');
  const weekDates = getWeekDaysArray(mondayDate);
  const format = weekData.format || 'sat_sun';

  // 1. Base calorie distribution for 7 days (Mon-Sun: indexes 0 to 6)
  const baseCalories: number[] = new Array(7).fill(0);
  const totalCal = settings.weeklyCalories || 10000;

  let freeDayIndex = -1;
  weekDates.forEach((d, idx) => {
    const dStr = formatDateStr(d);
    if (weekData.days[dStr]?.isFreeDay) {
      freeDayIndex = idx;
    }
  });

  if (format === 'one_free' || freeDayIndex !== -1) {
    if (freeDayIndex === -1) freeDayIndex = 5; // default Saturday
    const freeVal = settings.freeDayValue || 2200;
    const remainingForSix = totalCal - freeVal;
    const baseOther = Math.floor(remainingForSix / 6);
    const remOther = remainingForSix - baseOther * 6;
    let remIdx = 0;

    for (let i = 0; i < 7; i++) {
      if (i === freeDayIndex) {
        baseCalories[i] = freeVal;
      } else {
        baseCalories[i] = baseOther + (remIdx < remOther ? 1 : 0);
        remIdx++;
      }
    }
  } else if (format === 'linear') {
    const perDay = Math.floor(totalCal / 7);
    const remainder = totalCal - perDay * 7;
    for (let i = 0; i < 7; i++) {
      baseCalories[i] = perDay + (i < remainder ? 1 : 0);
    }
  } else {
    // 'sat_sun' default: Mon-Fri = 1350, Sat = 1800, Sun = 1450 (sum = 10000)
    const satVal = settings.saturdayValue || 1800;
    const sunVal = settings.sundayValue || 1450;
    const remainingWeekdays = totalCal - satVal - sunVal;
    const perWeekday = Math.floor(remainingWeekdays / 5);
    const remWeekday = remainingWeekdays - perWeekday * 5;
    for (let i = 0; i < 5; i++) {
      baseCalories[i] = perWeekday + (i < remWeekday ? 1 : 0);
    }
    baseCalories[5] = satVal;
    baseCalories[6] = sunVal;
  }

  // 2. Base exercise distribution (150 min default: Mon-Fri 30 min, Sat-Sun 0)
  // Default workout days carry the base share; extra enabled weekend days start at 0 base
  // so skipping Mon-Wed (90 min) with Thu/Fri gives 75/75, and enabling Sat gives 60/60/30.
  const baseExercise: number[] = new Array(7).fill(0);
  const targetExercise = settings.weeklyExerciseMinutes || 150;
  const defaultWorkoutDays =
    settings.defaultWorkoutDays && settings.defaultWorkoutDays.length > 0
      ? settings.defaultWorkoutDays
      : [1, 2, 3, 4, 5];

  const defaultDayIndices: number[] = [];
  weekDates.forEach((d, idx) => {
    const dStr = formatDateStr(d);
    const status = weekData.days[dStr]?.exerciseStatus;
    if (defaultWorkoutDays.includes(d.getDay()) && status !== 'descanso') {
      defaultDayIndices.push(idx);
    }
  });

  const baseCount = defaultDayIndices.length || defaultWorkoutDays.length || 5;
  const baseMinutesPerDefault = Math.floor(targetExercise / baseCount);
  const remMinutes = targetExercise - baseMinutesPerDefault * baseCount;

  let defCounter = 0;
  weekDates.forEach((d, idx) => {
    const dStr = formatDateStr(d);
    const status = weekData.days[dStr]?.exerciseStatus;
    const isDefault = defaultWorkoutDays.includes(d.getDay());
    if (isDefault && status !== 'descanso') {
      baseExercise[idx] = baseMinutesPerDefault + (defCounter < remMinutes ? 1 : 0);
      defCounter++;
    } else {
      baseExercise[idx] = 0;
    }
  });

  // 3. Exercise Redistribution Logic
  let missedMinutesTotal = 0;
  let bonusMinutesTotal = 0;
  const effectiveExerciseMinutes = [...baseExercise];
  const exerciseNotes: string[] = new Array(7).fill('');

  const isWorkoutEnabled = (d: Date, idx: number): boolean => {
    const dStr = formatDateStr(d);
    const dayData = weekData.days[dStr];
    const isDefault = defaultWorkoutDays.includes(d.getDay());
    const enabled = dayData ? dayData.enabledWorkout : isDefault;
    return enabled && dayData?.exerciseStatus !== 'descanso';
  };

  let remainingTargetFromZero = targetExercise;

  weekDates.forEach((d, idx) => {
    const dStr = formatDateStr(d);
    const dayData = weekData.days[dStr];
    const status = dayData?.exerciseStatus || 'pendente';
    const done =
      dayData?.exerciseMinutesDone !== '' && dayData?.exerciseMinutesDone !== undefined
        ? Number(dayData.exerciseMinutesDone)
        : null;

    if (status === 'pulado') {
      missedMinutesTotal += baseExercise[idx];
      effectiveExerciseMinutes[idx] = 0;
      exerciseNotes[idx] = '0 min · não feito';
    } else if (status === 'descanso') {
      effectiveExerciseMinutes[idx] = 0;
      exerciseNotes[idx] = '0 min · descanso';
    } else if (done !== null && done > 0) {
      effectiveExerciseMinutes[idx] = done;
      remainingTargetFromZero -= done;
      const diff = done - baseExercise[idx];
      if (diff > 0) {
        bonusMinutesTotal += diff;
        exerciseNotes[idx] = `${done} min · ${baseExercise[idx]} base + ${diff} bônus`;
      } else if (diff < 0) {
        missedMinutesTotal += Math.abs(diff);
        exerciseNotes[idx] = `${done} min · ${baseExercise[idx]} base − ${Math.abs(diff)} pendente`;
      } else {
        exerciseNotes[idx] = `${done} min · concluído`;
      }
    } else if (status === 'feito') {
      const completedMin = baseExercise[idx];
      effectiveExerciseMinutes[idx] = completedMin;
      remainingTargetFromZero -= completedMin;
      exerciseNotes[idx] = `${completedMin} min · concluído`;
    } else {
      exerciseNotes[idx] = baseExercise[idx] > 0 ? `${baseExercise[idx]} min base` : '0 min · descanso';
    }
  });

  // Collect remaining pending workout days
  const pendingIndexes: number[] = [];
  weekDates.forEach((d, idx) => {
    const dStr = formatDateStr(d);
    const dayData = weekData.days[dStr];
    const status = dayData?.exerciseStatus || 'pendente';
    const done =
      dayData?.exerciseMinutesDone !== '' && dayData?.exerciseMinutesDone !== undefined
        ? Number(dayData.exerciseMinutesDone)
        : null;
    if (status === 'pendente' && (done === null || done === 0) && isWorkoutEnabled(d, idx)) {
      pendingIndexes.push(idx);
    }
  });

  const redistMode = settings.exerciseRedistributionMode || 'add_delay';

  if (pendingIndexes.length > 0) {
    if (redistMode === 'equal_division' && (missedMinutesTotal > 0 || bonusMinutesTotal > 0)) {
      const toDivide = Math.max(0, remainingTargetFromZero);
      const perDay = Math.floor(toDivide / pendingIndexes.length);
      const rem = toDivide - perDay * pendingIndexes.length;
      pendingIndexes.forEach((idx, i) => {
        const val = perDay + (i < rem ? 1 : 0);
        effectiveExerciseMinutes[idx] = val;
        exerciseNotes[idx] = `${val} min · divisão igual`;
      });
    } else if (missedMinutesTotal > 0) {
      const addPerDay = Math.floor(missedMinutesTotal / pendingIndexes.length);
      const rem = missedMinutesTotal - addPerDay * pendingIndexes.length;
      pendingIndexes.forEach((idx, i) => {
        const add = addPerDay + (i < rem ? 1 : 0);
        effectiveExerciseMinutes[idx] = baseExercise[idx] + add;
        exerciseNotes[idx] = `${effectiveExerciseMinutes[idx]} min · ${baseExercise[idx]} base + ${add} acumulados`;
      });
    } else if (bonusMinutesTotal > 0) {
      const subPerDay = Math.floor(bonusMinutesTotal / pendingIndexes.length);
      const rem = bonusMinutesTotal - subPerDay * pendingIndexes.length;
      pendingIndexes.forEach((idx, i) => {
        const sub = subPerDay + (i < rem ? 1 : 0);
        effectiveExerciseMinutes[idx] = Math.max(0, baseExercise[idx] - sub);
        exerciseNotes[idx] = `${effectiveExerciseMinutes[idx]} min · ${baseExercise[idx]} base − ${sub} bônus`;
      });
    }
  }

  // 4. Calorie Recalculation (Surplus / Deficit & Safety Floor)
  const effectiveCalories = [...baseCalories];
  const calorieNotes: string[] = new Array(7).fill('');
  const safetyFloor = settings.dailySafetyFloor || 1200;

  let accumulatedSurplus = 0;
  let accumulatedDeficit = 0;
  const consumedDayIndices = new Set<number>();

  weekDates.forEach((d, idx) => {
    const dStr = formatDateStr(d);
    const dayData = weekData.days[dStr];
    const consumed =
      dayData?.consumedCalories !== '' && dayData?.consumedCalories !== undefined
        ? Number(dayData.consumedCalories)
        : null;
    const base = baseCalories[idx];

    if (consumed !== null && consumed > 0) {
      consumedDayIndices.add(idx);
      const diff = consumed - base;
      if (diff > 0) {
        accumulatedSurplus += diff;
        calorieNotes[idx] = `${consumed} kcal · ${base} base + ${diff} excesso`;
      } else if (diff < 0) {
        const deficit = Math.abs(diff);
        accumulatedDeficit += deficit;
        calorieNotes[idx] = `${consumed} kcal · ${base} base − ${deficit} sobra`;
      } else {
        calorieNotes[idx] = `${consumed} kcal · meta exata`;
      }
    } else {
      calorieNotes[idx] = `${base} kcal base`;
    }
  });

  let surplusRemaining = accumulatedSurplus;
  const compMode = settings.calorieCompensationMode || 'free_day';

  if (surplusRemaining > 0) {
    const openIndices: number[] = [];
    for (let i = 0; i < 7; i++) {
      if (!consumedDayIndices.has(i)) openIndices.push(i);
    }

    const applyDeduction = (idx: number, amount: number, label: string) => {
      const room = Math.max(0, effectiveCalories[idx] - safetyFloor);
      const deduct = Math.min(room, amount);
      if (deduct > 0) {
        const before = effectiveCalories[idx];
        effectiveCalories[idx] -= deduct;
        calorieNotes[idx] = `${effectiveCalories[idx]} kcal · ${before} base − ${deduct} (${label})`;
        surplusRemaining -= deduct;
      }
    };

    if (compMode === 'divide_remaining' && openIndices.length > 0) {
      const share = Math.ceil(surplusRemaining / openIndices.length);
      for (const idx of openIndices) {
        if (surplusRemaining <= 0) break;
        applyDeduction(idx, Math.min(share, surplusRemaining), 'compensação');
      }
    } else if (compMode === 'next_day' && openIndices.length > 0) {
      for (const idx of openIndices) {
        if (surplusRemaining <= 0) break;
        applyDeduction(idx, surplusRemaining, 'compensação');
      }
    } else {
      // Default: 'free_day' — deduct from Free Day first, then weekend / highest room days
      const orderedTargets = [...openIndices].sort((a, b) => {
        if (a === freeDayIndex) return -1;
        if (b === freeDayIndex) return 1;
        return effectiveCalories[b] - effectiveCalories[a];
      });
      for (const idx of orderedTargets) {
        if (surplusRemaining <= 0) break;
        const label = idx === freeDayIndex ? 'do Dia Livre' : 'compensação';
        applyDeduction(idx, surplusRemaining, label);
      }
    }
  } else if (accumulatedDeficit > 0 && settings.creditUnusedCalories) {
    // Credit unused calories to free day or Saturday/Sunday
    const creditTarget = freeDayIndex !== -1 ? freeDayIndex : 5;
    if (!consumedDayIndices.has(creditTarget)) {
      const before = effectiveCalories[creditTarget];
      effectiveCalories[creditTarget] += accumulatedDeficit;
      calorieNotes[creditTarget] = `${effectiveCalories[creditTarget]} kcal · ${before} base + ${accumulatedDeficit} crédito`;
    }
  }

  // Build final calculated results
  const daysResult: Record<string, CalculatedDayResult> = {};
  let totalConsumed = 0;
  let totalTarget = 0;
  let totalExerciseDone = 0;

  weekDates.forEach((d, idx) => {
    const dStr = formatDateStr(d);
    const dayData = weekData.days[dStr] || {
      dateStr: dStr,
      dayOfWeek: d.getDay(),
      consumedCalories: '',
      isFinalized: false,
      isFreeDay: idx === freeDayIndex,
      exerciseStatus: 'pendente' as const,
      exerciseMinutesDone: '',
      enabledWorkout: defaultWorkoutDays.includes(d.getDay()),
    };

    const consumed =
      dayData.consumedCalories !== '' && dayData.consumedCalories !== undefined
        ? Number(dayData.consumedCalories)
        : 0;
    const effCal = effectiveCalories[idx];
    const effMin = effectiveExerciseMinutes[idx];
    const doneMin =
      dayData.exerciseMinutesDone !== '' && dayData.exerciseMinutesDone !== undefined
        ? Number(dayData.exerciseMinutesDone)
        : 0;

    if (dayData.consumedCalories !== '' && dayData.consumedCalories !== undefined) {
      totalConsumed += consumed;
    }
    totalTarget += effCal;
    totalExerciseDone += doneMin > 0 ? doneMin : dayData.exerciseStatus === 'feito' ? effMin : 0;

    const isCompletedNicely =
      consumed > 0 &&
      consumed <= effCal + 50 &&
      (dayData.exerciseStatus === 'feito' || doneMin >= effMin);

    daysResult[dStr] = {
      dateStr: dStr,
      dayOfWeek: d.getDay(),
      baseCalories: baseCalories[idx],
      effectiveCalories: effCal,
      consumedCalories: consumed,
      isFinalized: dayData.isFinalized || consumed > 0,
      isFreeDay: idx === freeDayIndex || Boolean(dayData.isFreeDay),
      calorieCalculationNote: calorieNotes[idx],
      baseExerciseMinutes: baseExercise[idx],
      effectiveExerciseMinutes: effMin,
      exerciseMinutesDone: doneMin,
      exerciseStatus: dayData.exerciseStatus,
      exerciseCalculationNote: exerciseNotes[idx],
      enabledWorkout: dayData.enabledWorkout,
      isCompletedNicely,
    };
  });

  // Next free day text logic
  let nextFreeDayText = 'Disponível nesta semana';
  const hasFreeDayThisWeek = freeDayIndex !== -1;
  let freeDayDateStr: string | null = null;

  if (freeDayIndex !== -1) {
    const freeDate = weekDates[freeDayIndex];
    freeDayDateStr = formatDateStr(freeDate);
    nextFreeDayText = `${freeDate.toLocaleDateString('pt-BR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })}, ${(settings.freeDayValue || 2200).toLocaleString('pt-BR')} kcal`;
  } else {
    const satDate = weekDates[5];
    nextFreeDayText = `Sugestão: sáb, ${satDate.getDate()}/${satDate.getMonth() + 1}`;
  }

  let surplusMessage: string | null = null;
  if (accumulatedSurplus > 0) {
    const compensated = accumulatedSurplus - surplusRemaining;
    if (surplusRemaining > 0) {
      surplusMessage = `+${accumulatedSurplus} kcal acima da base. Descontamos ${compensated} kcal respeitando o piso de ${safetyFloor} kcal; ainda sobram +${surplusRemaining} kcal no saldo da semana. Segure a dieta nos próximos dias.`;
    } else {
      surplusMessage = `+${accumulatedSurplus} kcal acima da base. Já foi descontado automaticamente do Dia Livre / dias abertos (piso de ${safetyFloor} kcal respeitado). Cumpra a nova meta.`;
    }
  }

  const weeklyAdvice = {
    status:
      totalConsumed <= totalCal
        ? 'Dentro do limite semanal. Mantenha o ritmo.'
        : `Acima da meta semanal em +${totalConsumed - totalCal} kcal.`,
    whatToDo:
      totalConsumed <= totalCal
        ? 'Bata a proteína, beba água, cumpra os 150 min de treino e feche o dia sem negociar com extras.'
        : 'Corte extras imediatamente, priorize proteína e salada e feche todos os minutos de treino restantes.',
    whatNotToDo:
      'Não pule refeições para compensar, não caia no Twitter para fugir da rotina e não negocie com a preguiça.',
  };

  return {
    mondayDateStr,
    days: daysResult,
    totalConsumedCalories: totalConsumed,
    totalTargetCalories: totalCal,
    calorieBalance: totalCal - totalConsumed,
    totalExerciseDone,
    totalTargetExercise: targetExercise,
    nextFreeDayText,
    hasFreeDayThisWeek,
    freeDayDateStr,
    surplusMessage,
    surplusRemaining,
    weeklyAdvice,
  };
}
