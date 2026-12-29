import type {
  AppState,
  ComputedExerciseDay,
  DaySummary,
  ExerciseConfig,
  MilestoneBadge,
  PersonalRecordsData,
} from '../types';
import { addDays, formatChartLabel, getLastNDates, getTodayKey } from './dates';

export function getSortedActiveExercises(exercises: ExerciseConfig[]): ExerciseConfig[] {
  return [...exercises]
    .filter((ex) => !ex.archived)
    .sort((a, b) => {
      if (a.isSteps && !b.isSteps) return -1;
      if (!a.isSteps && b.isSteps) return 1;
      return a.order - b.order;
    });
}

export function getArchivedExercisesWithHistory(
  exercises: ExerciseConfig[],
  logs: AppState['logs']
): ExerciseConfig[] {
  return exercises.filter((ex) => {
    if (!ex.archived) return false;
    return Object.values(logs).some((day) => {
      const entry = day.entries[ex.id];
      return entry && entry.completed > 0;
    });
  });
}

export function getExerciseTargetForDate(
  exercise: ExerciseConfig,
  dateKey: string,
  logs: AppState['logs']
): number {
  const entry = logs[dateKey]?.entries[exercise.id];
  if (entry && typeof entry.targetSnapshot === 'number' && entry.targetSnapshot > 0) {
    return entry.targetSnapshot;
  }
  return exercise.defaultTarget;
}

export function computeDaySummary(
  state: AppState,
  dateKey: string,
  options?: { includeArchivedIfLogged?: boolean }
): DaySummary {
  const dayLog = state.logs[dateKey];
  const todayKey = getTodayKey();
  const isHistoricalDate = dateKey < todayKey;
  const activeExercises = getSortedActiveExercises(state.exercises);

  // Preserve historical integrity: on past dates that already have a log snapshot,
  // exclude newly added exercises (created after that date with no entry on that date)
  // so adding a new exercise today never breaks historical 100% days or active streaks.
  const filteredActive =
    isHistoricalDate && dayLog && options?.includeArchivedIfLogged
      ? activeExercises.filter((ex) => {
          if (ex.isSteps) return true;
          if (dayLog.entries[ex.id]) return true;
          if (ex.createdAt && ex.createdAt > dateKey) return false;
          return true;
        })
      : activeExercises;

  // When looking at past dates with historical logs, include archived exercises only if they had an explicit entry that day
  const archivedLogged =
    options?.includeArchivedIfLogged && dayLog
      ? state.exercises.filter(
          (ex) =>
            ex.archived &&
            dayLog.entries[ex.id] &&
            (dayLog.entries[ex.id].completed > 0 ||
              (ex.archivedAt && dateKey < ex.archivedAt))
        )
      : [];

  const relevantExercises = [...filteredActive, ...archivedLogged];

  const items: ComputedExerciseDay[] = relevantExercises.map((exercise) => {
    const entry = dayLog?.entries[exercise.id];
    const target =
      entry && typeof entry.targetSnapshot === 'number' && entry.targetSnapshot > 0
        ? entry.targetSnapshot
        : exercise.defaultTarget;
    const completed = Math.max(0, entry?.completed ?? 0);
    const pending = Math.max(0, target - completed);
    const extra = Math.max(0, completed - target);
    const rawPct = target > 0 ? (completed / target) * 100 : 0;
    const pct = Math.min(100, rawPct);
    const isDone = target > 0 && pending === 0;

    return {
      exercise,
      target,
      completed,
      pending,
      extra,
      pct,
      rawPct,
      isDone,
      hasExplicitEntry: Boolean(entry),
    };
  });

  const stepsItem = items.find((i) => i.exercise.isSteps) ?? null;
  const totalTargets = items.length;
  const targetsMet = items.filter((i) => i.isDone).length;
  const completionPct =
    totalTargets > 0
      ? Math.round(items.reduce((acc, item) => acc + item.pct, 0) / totalTargets)
      : 0;
  const allDone = totalTargets > 0 && targetsMet === totalTargets;
  const hasAnyActivity = items.some((i) => i.completed > 0);

  return {
    date: dateKey,
    items,
    stepsItem,
    totalTargets,
    targetsMet,
    completionPct,
    pendingSteps: stepsItem?.pending ?? 0,
    completedSteps: stepsItem?.completed ?? 0,
    targetSteps: stepsItem?.target ?? 0,
    allDone,
    hasAnyActivity,
  };
}

export interface ChartPoint {
  date: string;
  label: string;
  actual: number;
  target: number;
  completedCapped: number;
  pending: number;
  extra: number;
  pct: number;
  targetsMet: number;
  totalTargets: number;
}

export function buildChartSeries(
  state: AppState,
  endDateKey: string,
  days: 7 | 30,
  metricId: string
): ChartPoint[] {
  const mode = days === 7 ? 'weekly' : 'monthly';
  const dates = getLastNDates(endDateKey, days);

  return dates.map((dateKey) => {
    const summary = computeDaySummary(state, dateKey, {
      includeArchivedIfLogged: true,
    });

    if (metricId === 'overall') {
      const actual = summary.completionPct;
      const target = 100;
      return {
        date: dateKey,
        label: formatChartLabel(dateKey, mode),
        actual,
        target,
        completedCapped: Math.min(actual, target),
        pending: Math.max(0, target - actual),
        extra: 0,
        pct: actual,
        targetsMet: summary.targetsMet,
        totalTargets: summary.totalTargets,
      };
    }

    const exercise = state.exercises.find((e) => e.id === metricId);
    const item = summary.items.find((i) => i.exercise.id === metricId);
    const target = item?.target ?? exercise?.defaultTarget ?? 0;
    const actual = item?.completed ?? 0;
    const completedCapped = Math.min(actual, target);
    const pending = Math.max(0, target - actual);
    const extra = Math.max(0, actual - target);
    const pct = target > 0 ? Math.min(100, Math.round((actual / target) * 100)) : 0;

    return {
      date: dateKey,
      label: formatChartLabel(dateKey, mode),
      actual,
      target,
      completedCapped,
      pending,
      extra,
      pct,
      targetsMet: summary.targetsMet,
      totalTargets: summary.totalTargets,
    };
  });
}

export function computePersonalRecords(state: AppState): PersonalRecordsData {
  const today = getTodayKey();
  const loggedDateKeys = Object.keys(state.logs).sort();
  const summaries = loggedDateKeys.map((dk) =>
    computeDaySummary(state, dk, { includeArchivedIfLogged: true })
  );

  // Highest single-day steps
  let highestSteps: PersonalRecordsData['highestSteps'] = { value: 0, date: null };
  // Most targets hit in a single day
  let mostTargetsHit: PersonalRecordsData['mostTargetsHit'] = {
    count: 0,
    total: 0,
    date: null,
  };
  let perfectDays = 0;
  let totalDaysLogged = 0;
  let overachieverDays = 0;
  let steps10kDate: string | undefined;
  let steps15kDate: string | undefined;
  let firstDayDate: string | undefined;
  let firstPerfectDate: string | undefined;

  const perExerciseBest = new Map<
    string,
    { id: string; name: string; unit: string; value: number; date: string; accent: ExerciseConfig['accent'] }
  >();

  for (const s of summaries) {
    if (s.hasAnyActivity) {
      totalDaysLogged++;
      if (!firstDayDate) firstDayDate = s.date;
    }
    if (s.completedSteps > highestSteps.value) {
      highestSteps = { value: s.completedSteps, date: s.date };
    }
    if (s.completedSteps >= 10000 && !steps10kDate) {
      steps10kDate = s.date;
    }
    if (s.completedSteps >= 15000 && !steps15kDate) {
      steps15kDate = s.date;
    }
    if (
      s.targetsMet > mostTargetsHit.count ||
      (s.targetsMet === mostTargetsHit.count &&
        s.targetsMet > 0 &&
        s.completionPct > 0 &&
        !mostTargetsHit.date)
    ) {
      mostTargetsHit = { count: s.targetsMet, total: s.totalTargets, date: s.date };
    }
    if (s.allDone) {
      perfectDays++;
      if (!firstPerfectDate) firstPerfectDate = s.date;
    }
    if (s.items.some((i) => i.target > 0 && i.completed >= i.target * 1.25)) {
      overachieverDays++;
    }

    for (const item of s.items) {
      if (item.completed <= 0) continue;
      const existing = perExerciseBest.get(item.exercise.id);
      if (!existing || item.completed > existing.value) {
        perExerciseBest.set(item.exercise.id, {
          id: item.exercise.id,
          name: item.exercise.name,
          unit: item.exercise.unit,
          value: item.completed,
          date: s.date,
          accent: item.exercise.accent,
        });
      }
    }
  }

  // Compute longest streak across all known dates
  const perfectDateSet = new Set(summaries.filter((s) => s.allDone).map((s) => s.date));
  const sortedPerfect = [...perfectDateSet].sort();
  let longestStreak = 0;
  let run = 0;
  let prev: string | null = null;
  for (const dk of sortedPerfect) {
    if (prev && addDays(prev, 1) === dk) {
      run++;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prev = dk;
  }

  // Current streak: counts back from today if today is 100%, else from yesterday so active mid-day streaks stay alive
  let currentStreak = 0;
  let cursor = perfectDateSet.has(today) ? today : addDays(today, -1);
  while (perfectDateSet.has(cursor)) {
    currentStreak++;
    cursor = addDays(cursor, -1);
  }

  const bestExercisePRs = [...perExerciseBest.values()]
    .filter((pr) => pr.id !== 'steps')
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const badges: MilestoneBadge[] = [
    {
      id: 'first-log',
      title: 'First Rep',
      description: 'Log your first daily activity.',
      icon: 'zap',
      accent: 'emerald',
      unlocked: totalDaysLogged >= 1,
      progressText: `${Math.min(1, totalDaysLogged)} / 1 day`,
      progressPct: Math.min(100, (totalDaysLogged / 1) * 100),
      unlockedDate: firstDayDate,
    },
    {
      id: 'perfect-day',
      title: 'Flawless Day',
      description: 'Crush 100% of all daily targets in a single day.',
      icon: 'crown',
      accent: 'gold',
      unlocked: perfectDays >= 1,
      progressText: `${Math.min(1, perfectDays)} / 1 perfect day`,
      progressPct: Math.min(100, perfectDays * 100),
      unlockedDate: firstPerfectDate,
    },
    {
      id: 'streak-3',
      title: 'Ignited',
      description: 'Reach a 3-day 100% completion streak.',
      icon: 'flame',
      accent: 'amber',
      unlocked: longestStreak >= 3,
      progressText: `${Math.min(3, longestStreak)} / 3 days`,
      progressPct: Math.min(100, (longestStreak / 3) * 100),
    },
    {
      id: 'streak-7',
      title: 'Iron Week',
      description: 'Hold a 7-day unbroken completion streak.',
      icon: 'shield',
      accent: 'gold',
      unlocked: longestStreak >= 7,
      progressText: `${Math.min(7, longestStreak)} / 7 days`,
      progressPct: Math.min(100, (longestStreak / 7) * 100),
    },
    {
      id: 'streak-14',
      title: 'Relentless',
      description: 'Maintain a 14-day streak of hitting every target.',
      icon: 'trophy',
      accent: 'cyan',
      unlocked: longestStreak >= 14,
      progressText: `${Math.min(14, longestStreak)} / 14 days`,
      progressPct: Math.min(100, (longestStreak / 14) * 100),
    },
    {
      id: 'steps-10k',
      title: '10K Club',
      description: 'Log 10,000+ Steps in a single day.',
      icon: 'footprints',
      accent: 'emerald',
      unlocked: highestSteps.value >= 10000,
      progressText: `${Math.min(10000, highestSteps.value).toLocaleString()} / 10,000`,
      progressPct: Math.min(100, (highestSteps.value / 10000) * 100),
      unlockedDate: steps10kDate,
    },
    {
      id: 'steps-15k',
      title: 'Apex Strider',
      description: 'Push past 15,000 Steps in one day.',
      icon: 'mountain',
      accent: 'gold',
      unlocked: highestSteps.value >= 15000,
      progressText: `${Math.min(15000, highestSteps.value).toLocaleString()} / 15,000`,
      progressPct: Math.min(100, (highestSteps.value / 15000) * 100),
      unlockedDate: steps15kDate,
    },
    {
      id: 'overachiever',
      title: 'Beyond 125%',
      description: 'Exceed any target by +25% or more on a day.',
      icon: 'rocket',
      accent: 'rose',
      unlocked: overachieverDays >= 1,
      progressText: `${overachieverDays} day${overachieverDays === 1 ? '' : 's'}`,
      progressPct: Math.min(100, overachieverDays * 100),
    },
  ];

  return {
    highestSteps,
    longestStreak,
    currentStreak,
    mostTargetsHit,
    perfectDays,
    totalDaysLogged,
    bestExercisePRs,
    badges,
  };
}
