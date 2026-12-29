import type {
  AccentColor,
  AppState,
  DayLog,
  ExerciseCategory,
  ExerciseConfig,
} from '../types';
import { addDays, getTodayKey } from './dates';

export const APP_SCHEMA_VERSION = 1;

export const ACCENT_META: Record<
  AccentColor,
  {
    label: string;
    hex: string;
    soft: string;
    ring: string;
    glow: string;
    text: string;
    bg: string;
    border: string;
  }
> = {
  gold: {
    label: 'Solar Gold',
    hex: '#f5b942',
    soft: 'rgba(245, 185, 66, 0.16)',
    ring: '#f5b942',
    glow: 'rgba(245, 185, 66, 0.42)',
    text: 'text-amber-300',
    bg: 'bg-amber-400/12',
    border: 'border-amber-400/35',
  },
  emerald: {
    label: 'Emerald',
    hex: '#10b981',
    soft: 'rgba(16, 185, 129, 0.16)',
    ring: '#34d399',
    glow: 'rgba(16, 185, 129, 0.42)',
    text: 'text-emerald-300',
    bg: 'bg-emerald-400/12',
    border: 'border-emerald-400/35',
  },
  cyan: {
    label: 'Glacier Cyan',
    hex: '#22d3ee',
    soft: 'rgba(34, 211, 238, 0.15)',
    ring: '#22d3ee',
    glow: 'rgba(34, 211, 238, 0.36)',
    text: 'text-cyan-300',
    bg: 'bg-cyan-400/12',
    border: 'border-cyan-400/35',
  },
  amber: {
    label: 'Ignition Amber',
    hex: '#fb923c',
    soft: 'rgba(251, 146, 60, 0.15)',
    ring: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.38)',
    text: 'text-orange-300',
    bg: 'bg-orange-400/12',
    border: 'border-orange-400/35',
  },
  sky: {
    label: 'Electric Sky',
    hex: '#38bdf8',
    soft: 'rgba(56, 189, 248, 0.15)',
    ring: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.36)',
    text: 'text-sky-300',
    bg: 'bg-sky-400/12',
    border: 'border-sky-400/35',
  },
  rose: {
    label: 'Pulse Rose',
    hex: '#fb7185',
    soft: 'rgba(251, 113, 133, 0.15)',
    ring: '#fb7185',
    glow: 'rgba(251, 113, 133, 0.36)',
    text: 'text-rose-300',
    bg: 'bg-rose-400/12',
    border: 'border-rose-400/35',
  },
  lime: {
    label: 'Kinetic Lime',
    hex: '#a3e635',
    soft: 'rgba(163, 230, 53, 0.15)',
    ring: '#a3e635',
    glow: 'rgba(163, 230, 53, 0.34)',
    text: 'text-lime-300',
    bg: 'bg-lime-400/12',
    border: 'border-lime-400/35',
  },
  coral: {
    label: 'Carbon Coral',
    hex: '#f97316',
    soft: 'rgba(249, 115, 22, 0.15)',
    ring: '#fb923c',
    glow: 'rgba(249, 115, 22, 0.36)',
    text: 'text-orange-300',
    bg: 'bg-orange-500/12',
    border: 'border-orange-500/35',
  },
};

export const CATEGORY_LABELS: Record<ExerciseCategory, string> = {
  cardio: 'Cardio',
  strength: 'Strength',
  core: 'Core',
  mobility: 'Mobility',
  endurance: 'Endurance',
  custom: 'Custom',
};

export const UNIT_SUGGESTIONS = ['reps', 'sets', 'min', 'sec', 'km', 'm', 'laps', 'cal', 'steps'];

export function createDefaultExercises(createdAt = getTodayKey()): ExerciseConfig[] {
  return [
    {
      id: 'steps',
      name: 'Steps',
      unit: 'steps',
      defaultTarget: 10000,
      incrementStep: 500,
      category: 'cardio',
      accent: 'gold',
      order: 0,
      isSteps: true,
      createdAt,
      suggestedMode: 'stopwatch',
      defaultDurationSec: 1800,
    },
    {
      id: 'push-ups',
      name: 'Push-ups',
      unit: 'reps',
      defaultTarget: 50,
      incrementStep: 10,
      category: 'strength',
      accent: 'emerald',
      order: 1,
      createdAt,
      suggestedMode: 'stopwatch',
      defaultDurationSec: 120,
    },
    {
      id: 'squats',
      name: 'Squats',
      unit: 'reps',
      defaultTarget: 60,
      incrementStep: 10,
      category: 'strength',
      accent: 'cyan',
      order: 2,
      createdAt,
      suggestedMode: 'stopwatch',
      defaultDurationSec: 180,
    },
    {
      id: 'pull-ups',
      name: 'Pull-ups',
      unit: 'reps',
      defaultTarget: 15,
      incrementStep: 3,
      category: 'strength',
      accent: 'amber',
      order: 3,
      createdAt,
      suggestedMode: 'stopwatch',
      defaultDurationSec: 120,
    },
    {
      id: 'planks',
      name: 'Planks',
      unit: 'sec',
      defaultTarget: 120,
      incrementStep: 30,
      category: 'core',
      accent: 'gold',
      order: 4,
      createdAt,
      suggestedMode: 'countdown',
      defaultDurationSec: 60,
    },
    {
      id: 'lunges',
      name: 'Lunges',
      unit: 'reps',
      defaultTarget: 40,
      incrementStep: 10,
      category: 'strength',
      accent: 'sky',
      order: 5,
      createdAt,
      suggestedMode: 'stopwatch',
      defaultDurationSec: 150,
    },
    {
      id: 'burpees',
      name: 'Burpees',
      unit: 'reps',
      defaultTarget: 30,
      incrementStep: 5,
      category: 'cardio',
      accent: 'rose',
      order: 6,
      createdAt,
      suggestedMode: 'countdown',
      defaultDurationSec: 90,
    },
    {
      id: 'sit-ups',
      name: 'Sit-ups',
      unit: 'reps',
      defaultTarget: 60,
      incrementStep: 10,
      category: 'core',
      accent: 'lime',
      order: 7,
      createdAt,
      suggestedMode: 'stopwatch',
      defaultDurationSec: 120,
    },
    {
      id: 'jumping-jacks',
      name: 'Jumping Jacks',
      unit: 'reps',
      defaultTarget: 100,
      incrementStep: 25,
      category: 'cardio',
      accent: 'coral',
      order: 8,
      createdAt,
      suggestedMode: 'countdown',
      defaultDurationSec: 90,
    },
    {
      id: 'cycling',
      name: 'Cycling',
      unit: 'min',
      defaultTarget: 20,
      incrementStep: 5,
      category: 'endurance',
      accent: 'cyan',
      order: 9,
      createdAt,
      suggestedMode: 'countdown',
      defaultDurationSec: 1200,
    },
    {
      id: 'stretching',
      name: 'Stretching',
      unit: 'min',
      defaultTarget: 15,
      incrementStep: 5,
      category: 'mobility',
      accent: 'emerald',
      order: 10,
      createdAt,
      suggestedMode: 'countdown',
      defaultDurationSec: 900,
    },
  ];
}

export function createInitialState(): AppState {
  return {
    version: APP_SCHEMA_VERSION,
    exercises: createDefaultExercises(),
    logs: {},
    preferences: {
      celebrationsEnabled: true,
    },
  };
}

// Deterministic pseudo-random helper so seeded sample data feels rich & athletic
function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates 90 days of realistic workout history ending today,
 * with strong streaks, rest/missed days, overachievement PRs,
 * and today partially completed (~72%) so the user can immediately experience
 * finishing targets & triggering celebrations.
 */
export function generateSampleLogs(
  exercises: ExerciseConfig[],
  existingLogs: Record<string, DayLog> = {},
  totalDays = 90
): Record<string, DayLog> {
  const today = getTodayKey();
  const rand = seededRand(20261229);
  const active = exercises.filter((e) => !e.archived);
  const nextLogs: Record<string, DayLog> = { ...existingLogs };

  for (let i = totalDays - 1; i >= 0; i--) {
    const dateKey = addDays(today, -i);
    const entries: DayLog['entries'] = {};
    const nowIso = new Date().toISOString();

    // Design a compelling rhythm:
    // Last 6 days before today = strong 6-day streak (all 100%)
    // A couple of missed days further back for realistic heatmap contrast
    let dayMood: 'perfect' | 'strong' | 'partial' | 'missed' | 'today';
    if (i === 0) {
      dayMood = 'today';
    } else if (i >= 1 && i <= 6) {
      dayMood = 'perfect';
    } else if (i === 7) {
      dayMood = 'partial';
    } else if (i >= 8 && i <= 14) {
      dayMood = i === 11 ? 'strong' : 'perfect';
    } else {
      const roll = rand();
      if (roll < 0.14) dayMood = 'missed';
      else if (roll < 0.34) dayMood = 'partial';
      else if (roll < 0.62) dayMood = 'strong';
      else dayMood = 'perfect';
    }

    // Subtle PR spike day 3 days ago
    const isPrDay = i === 3;
    // Historical target slightly lower 45+ days ago to showcase snapshot preservation
    const historicalScale = i > 45 ? 0.9 : 1;

    active.forEach((ex, idx) => {
      const snapTarget = ex.isSteps
        ? Math.round((ex.defaultTarget * historicalScale) / 500) * 500
        : Math.max(1, Math.round(ex.defaultTarget * historicalScale));

      let completed = 0;

      if (dayMood === 'perfect') {
        const bonus = isPrDay
          ? 1.32 + rand() * 0.25
          : rand() < 0.35
            ? 1.05 + rand() * 0.2
            : 1;
        completed = ex.isSteps
          ? Math.round((snapTarget * bonus) / 100) * 100
          : Math.round(snapTarget * bonus);
      } else if (dayMood === 'strong') {
        if (rand() < 0.82) {
          const bonus = rand() < 0.25 ? 1.1 : 1;
          completed = Math.round(snapTarget * bonus);
        } else {
          completed = Math.round(snapTarget * (0.45 + rand() * 0.4));
        }
      } else if (dayMood === 'partial') {
        if (rand() < 0.38) {
          completed = snapTarget;
        } else if (rand() < 0.25) {
          completed = 0;
        } else {
          completed = Math.round(snapTarget * (0.25 + rand() * 0.55));
        }
      } else if (dayMood === 'missed') {
        completed = ex.isSteps ? Math.round(snapTarget * (0.18 + rand() * 0.25)) : 0;
      } else if (dayMood === 'today') {
        // Leave today mostly done so finishing 2-3 cards triggers the Full Day celebration!
        if (ex.isSteps) {
          completed = Math.round((snapTarget * 0.82) / ex.incrementStep) * ex.incrementStep;
        } else if (idx <= 6) {
          completed = idx === 2 ? Math.round(snapTarget * 1.15) : snapTarget;
        } else if (idx === 7) {
          completed = Math.round(snapTarget * 0.6);
        } else if (idx === 8) {
          completed = Math.round(snapTarget * 0.5);
        } else {
          completed = 0;
        }
      }

      if (ex.isSteps) {
        completed = Math.max(0, Math.round(completed / 50) * 50);
      } else {
        completed = Math.max(0, Math.round(completed));
      }

      entries[ex.id] = {
        completed,
        targetSnapshot: snapTarget,
        unitSnapshot: ex.unit,
        updatedAt: nowIso,
      };
    });

    nextLogs[dateKey] = {
      date: dateKey,
      entries,
    };
  }

  return nextLogs;
}
