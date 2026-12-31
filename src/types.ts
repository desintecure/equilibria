export type TabType = 'hoje' | 'agenda' | 'semana' | 'objetivos' | 'peso';

export type WeekFormat = 'sat_sun' | 'one_free' | 'linear';

export type CalorieCompensationMode = 'free_day' | 'divide_remaining' | 'next_day';

export type ExerciseStatus = 'pendente' | 'feito' | 'pulado' | 'descanso';

export type ExerciseRedistributionMode = 'add_delay' | 'equal_division';

export type FreeDayRule = 'calendar' | 'rolling';

export type StudySubject = 'Pedagogia' | 'Inglês' | 'Matemática' | 'CNH' | 'Outros';

export type HobbyType = 'Escrita' | 'Música' | 'Dança' | 'Outro';

export type EnglishGoalStatus =
  | 'Não iniciado'
  | 'Estudando'
  | 'Simulados'
  | 'Prova marcada'
  | 'Concluído';

export type ConcursoGoalStatus =
  | 'Estudando'
  | 'Edital aberto'
  | 'Inscrita'
  | 'Aprovada';

export type CnhStage =
  | 'Matrícula'
  | 'Aulas teóricas'
  | 'Prova teórica'
  | 'Aulas práticas'
  | 'Exame prático'
  | 'Aprovada';

export interface StudySession {
  id: string;
  subject: StudySubject;
  customSubject?: string;
  done: boolean;
  minutes?: number | '';
}

export interface ReadingLog {
  done: boolean;
  note: string;
}

export interface DayData {
  dateStr: string; // YYYY-MM-DD
  dayOfWeek: number; // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  consumedCalories: number | '';
  isFinalized: boolean;
  isFreeDay: boolean;
  exerciseStatus: ExerciseStatus;
  exerciseMinutesDone: number | '';
  enabledWorkout: boolean; // if rest day is enabled as workout
  // New productivity fields (all optional for safe migration from older localStorage)
  studies?: StudySession[];
  reading?: ReadingLog;
  hobbies?: HobbyType[];
  customHobby?: string;
  noDoomscrolling?: boolean | null; // true = evitei, false = caí, null/undefined = não marcado
}

export interface WeekData {
  weekStartDate: string; // Monday YYYY-MM-DD
  format: WeekFormat;
  freeDayDateStr?: string | null; // Date string of the free day if one_free or marked
  days: Record<string, DayData>; // keyed by dateStr
  extraItems?: Array<{ id: string; name: string; calories: number; targetDate: string }>;
}

export interface ProductivityConfig {
  minPillarsForProductiveDay: 1 | 2;
  alertAfterZeroDays: number; // default: 3 complete previous zeroed days
}

export interface GoalSubtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface AnnualGoals {
  english: {
    status: EnglishGoalStatus;
    note: string;
    subtasks?: GoalSubtask[];
  };
  concurso: {
    status: ConcursoGoalStatus;
    note: string;
    subtasks?: GoalSubtask[];
  };
  cnh: {
    stagesCompleted: CnhStage[];
    note: string;
    subtasks?: GoalSubtask[];
  };
  doomscrolling: {
    note: string;
    subtasks?: GoalSubtask[];
  };
  books: {
    count: number;
    titles: string;
    bookList?: Array<{ id: string; title: string; completed: boolean }>;
  };
}

export interface UserSettings {
  initialWeight: number;
  targetWeight: number;
  currentWeight: number;
  weeklyCalories: number;
  dailySafetyFloor: number;
  freeDayValue: number;
  saturdayValue: number;
  sundayValue: number;
  freeDayRule: FreeDayRule;
  calorieCompensationMode: CalorieCompensationMode;
  creditUnusedCalories: boolean;
  weeklyExerciseMinutes: number;
  defaultWorkoutDays: number[]; // e.g. [1,2,3,4,5]
  exerciseRedistributionMode: ExerciseRedistributionMode;
  weightHistory?: Array<{ date: string; weight: number }>;
  // New fields added with safe migration
  productivityCfg: ProductivityConfig;
  annualGoals: AnnualGoals;
  // Celebration, doomscrolling alert, and backup meta fields (all optional for safe migration)
  hasSeenStartWelcome?: boolean;
  lastCelebratedMilestone?: number;
  lastCelebratedChecklistDate?: string;
  unlockedMilestones?: number[];
  usedCelebrationImages?: number[];
  lastCelebrationImgIdx?: number;
  lastBackupDate?: string | null;
  doomAlertEnabled?: boolean;
  doomHoursEstimate?: number;
}

export interface CalculatedDayResult {
  dateStr: string;
  dayOfWeek: number;
  baseCalories: number;
  effectiveCalories: number;
  consumedCalories: number;
  isFinalized: boolean;
  isFreeDay: boolean;
  calorieCalculationNote?: string;
  baseExerciseMinutes: number;
  effectiveExerciseMinutes: number;
  exerciseMinutesDone: number;
  exerciseStatus: ExerciseStatus;
  exerciseCalculationNote?: string;
  enabledWorkout: boolean;
  isCompletedNicely: boolean;
}

export interface CalculatedWeekResult {
  mondayDateStr: string;
  days: Record<string, CalculatedDayResult>;
  totalConsumedCalories: number;
  totalTargetCalories: number;
  calorieBalance: number;
  totalExerciseDone: number;
  totalTargetExercise: number;
  nextFreeDayText: string;
  hasFreeDayThisWeek: boolean;
  freeDayDateStr: string | null;
  surplusMessage?: string | null;
  surplusRemaining?: number;
  weeklyAdvice?: { status: string; whatToDo: string; whatNotToDo: string };
}

export type DayStatusLabel = 'CUMPRIDO' | 'INCOMPLETO' | 'ZERADO';

export interface DailyProductivitySummary {
  studied: boolean;
  studySessionsDone: number;
  studyMinutes: number;
  read: boolean;
  didHobby: boolean;
  hobbiesCount: number;
  avoidedDoomscrolling: boolean;
  doomscrollingLogged: boolean;
  exercised: boolean;
  caloriesLogged: boolean;
  pillarsDone: number; // of the 4 core pillars: estudo, leitura, hobbie, exercício
  checklistDone: number; // of 6 total items: estudo, leitura, hobbie, doomscrolling, exercício, calorias
  isProductive: boolean;
  statusLabel: DayStatusLabel;
}
