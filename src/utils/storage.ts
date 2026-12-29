import type { AppState, ExerciseConfig } from '../types';
import { APP_SCHEMA_VERSION, createInitialState } from './defaults';
import { getTodayKey } from './dates';

const STORAGE_KEY = 'daily-target-tracker:v1';

function isValidExercise(item: unknown): item is ExerciseConfig {
  if (!item || typeof item !== 'object') return false;
  const ex = item as Record<string, unknown>;
  return (
    typeof ex.id === 'string' &&
    ex.id.trim().length > 0 &&
    typeof ex.name === 'string' &&
    ex.name.trim().length > 0 &&
    typeof ex.unit === 'string' &&
    typeof ex.defaultTarget === 'number' &&
    ex.defaultTarget > 0 &&
    typeof ex.incrementStep === 'number' &&
    ex.incrementStep > 0
  );
}

export function normalizeAppState(raw: unknown): AppState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (!Array.isArray(obj.exercises) || typeof obj.logs !== 'object' || obj.logs === null) {
    return null;
  }

  const validExercises = obj.exercises.filter(isValidExercise).map((ex, idx) => ({
    ...ex,
    order: typeof ex.order === 'number' ? ex.order : idx,
    category: ex.category ?? 'custom',
    accent: ex.accent ?? 'emerald',
    createdAt: ex.createdAt ?? getTodayKey(),
  }));

  if (validExercises.length === 0) return null;

  // Guarantee Steps always exists
  const hasSteps = validExercises.some((e) => e.id === 'steps' || e.isSteps);
  if (!hasSteps) {
    validExercises.unshift({
      id: 'steps',
      name: 'Steps',
      unit: 'steps',
      defaultTarget: 10000,
      incrementStep: 500,
      category: 'cardio',
      accent: 'gold',
      order: 0,
      isSteps: true,
      createdAt: getTodayKey(),
      suggestedMode: 'stopwatch',
      defaultDurationSec: 1800,
    });
  }

  const rawLogs = obj.logs as Record<string, unknown>;
  const safeLogs: AppState['logs'] = {};
  for (const [dateKey, dayVal] of Object.entries(rawLogs)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !dayVal || typeof dayVal !== 'object') {
      continue;
    }
    const dayObj = dayVal as Record<string, unknown>;
    if (!dayObj.entries || typeof dayObj.entries !== 'object') continue;
    const entries: AppState['logs'][string]['entries'] = {};
    for (const [exId, entryVal] of Object.entries(dayObj.entries as Record<string, unknown>)) {
      if (!entryVal || typeof entryVal !== 'object') continue;
      const e = entryVal as Record<string, unknown>;
      const completed = typeof e.completed === 'number' && Number.isFinite(e.completed)
        ? Math.max(0, e.completed)
        : 0;
      const targetSnapshot =
        typeof e.targetSnapshot === 'number' && Number.isFinite(e.targetSnapshot) && e.targetSnapshot > 0
          ? e.targetSnapshot
          : validExercises.find((x) => x.id === exId)?.defaultTarget ?? 1;
      entries[exId] = {
        completed,
        targetSnapshot,
        unitSnapshot: typeof e.unitSnapshot === 'string' ? e.unitSnapshot : undefined,
        updatedAt: typeof e.updatedAt === 'string' ? e.updatedAt : new Date().toISOString(),
      };
    }
    safeLogs[dateKey] = { date: dateKey, entries };
  }

  const prefsObj = (obj.preferences && typeof obj.preferences === 'object'
    ? obj.preferences
    : {}) as Record<string, unknown>;

  return {
    version: APP_SCHEMA_VERSION,
    exercises: validExercises,
    logs: safeLogs,
    preferences: {
      celebrationsEnabled:
        typeof prefsObj.celebrationsEnabled === 'boolean'
          ? prefsObj.celebrationsEnabled
          : true,
    },
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return normalizeAppState(parsed) ?? createInitialState();
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportStateAsJson(state: AppState): void {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `daily-target-tracker-${getTodayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
