export type ExerciseCategory =
  | 'cardio'
  | 'strength'
  | 'core'
  | 'mobility'
  | 'endurance'
  | 'custom';

export type AccentColor =
  | 'gold'
  | 'emerald'
  | 'cyan'
  | 'amber'
  | 'rose'
  | 'sky'
  | 'lime'
  | 'coral';

export type TimerMode = 'countdown' | 'stopwatch';

export interface ExerciseConfig {
  id: string;
  name: string;
  unit: string;
  defaultTarget: number;
  incrementStep: number;
  category: ExerciseCategory;
  accent: AccentColor;
  order: number;
  isSteps?: boolean;
  archived?: boolean;
  archivedAt?: string;
  createdAt: string;
  suggestedMode?: TimerMode;
  defaultDurationSec?: number;
}

export interface DailyLogEntry {
  completed: number;
  targetSnapshot: number;
  unitSnapshot?: string;
  updatedAt: string;
}

export interface DayLog {
  date: string; // YYYY-MM-DD
  entries: Record<string, DailyLogEntry>;
}

export interface AppPreferences {
  celebrationsEnabled: boolean;
}

export interface AppState {
  version: number;
  exercises: ExerciseConfig[];
  logs: Record<string, DayLog>;
  preferences: AppPreferences;
}

export interface ComputedExerciseDay {
  exercise: ExerciseConfig;
  target: number;
  completed: number;
  pending: number;
  extra: number;
  pct: number; // capped 0..100 for rings
  rawPct: number; // uncapped
  isDone: boolean;
  hasExplicitEntry: boolean;
}

export interface DaySummary {
  date: string;
  items: ComputedExerciseDay[];
  stepsItem: ComputedExerciseDay | null;
  totalTargets: number;
  targetsMet: number;
  completionPct: number; // average capped completion across active items
  pendingSteps: number;
  completedSteps: number;
  targetSteps: number;
  allDone: boolean;
  hasAnyActivity: boolean;
}

export interface MilestoneBadge {
  id: string;
  title: string;
  description: string;
  icon: string;
  accent: AccentColor;
  unlocked: boolean;
  progressText: string;
  progressPct: number;
  unlockedDate?: string;
}

export interface PersonalRecordsData {
  highestSteps: { value: number; date: string | null };
  longestStreak: number;
  currentStreak: number;
  mostTargetsHit: { count: number; total: number; date: string | null };
  perfectDays: number;
  totalDaysLogged: number;
  bestExercisePRs: Array<{
    id: string;
    name: string;
    unit: string;
    value: number;
    date: string;
    accent: AccentColor;
  }>;
  badges: MilestoneBadge[];
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'gold';
  actionLabel?: string;
  onAction?: () => void;
}
