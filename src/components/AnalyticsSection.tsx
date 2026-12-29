import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  BarChart3,
  ChevronDown,
  Database,
  TrendingUp,
} from 'lucide-react';
import type { AppState } from '../types';
import { formatShortDate } from '../utils/dates';
import {
  buildChartSeries,
  getArchivedExercisesWithHistory,
  getSortedActiveExercises,
} from '../utils/stats';

interface AnalyticsSectionProps {
  state: AppState;
  endDateKey: string;
  onSeedSampleData: () => void;
}

export function AnalyticsSection({
  state,
  endDateKey,
  onSeedSampleData,
}: AnalyticsSectionProps) {
  const [range, setRange] = useState<7 | 30>(7);
  const [metricId, setMetricId] = useState<string>('overall');

  const activeExercises = useMemo(
    () => getSortedActiveExercises(state.exercises),
    [state.exercises]
  );
  const archivedExercises = useMemo(
    () => getArchivedExercisesWithHistory(state.exercises, state.logs),
    [state.exercises, state.logs]
  );

  // If selected exercise was purged (no longer exists), gracefully fallback to overall
  const effectiveMetricId = useMemo(() => {
    if (metricId === 'overall') return 'overall';
    const exists =
      activeExercises.some((e) => e.id === metricId) ||
      archivedExercises.some((e) => e.id === metricId);
    return exists ? metricId : 'overall';
  }, [metricId, activeExercises, archivedExercises]);

  const selectedExercise = useMemo(
    () => state.exercises.find((e) => e.id === effectiveMetricId) ?? null,
    [state.exercises, effectiveMetricId]
  );

  const unit = effectiveMetricId === 'overall' ? '%' : selectedExercise?.unit ?? '';
  const metricName =
    effectiveMetricId === 'overall'
      ? 'Overall Daily Completion'
      : selectedExercise?.name ?? 'Metric';

  const series = useMemo(
    () => buildChartSeries(state, endDateKey, range, effectiveMetricId),
    [state, endDateKey, range, effectiveMetricId]
  );

  const hasLoggedData = Object.keys(state.logs).length > 0;

  const stats = useMemo(() => {
    if (series.length === 0) {
      return { avgActual: 0, daysHit: 0, totalVolume: 0, bestDayVal: 0, bestDayDate: '' };
    }
    const avgActual = Math.round(
      series.reduce((sum, p) => sum + p.actual, 0) / series.length
    );
    const daysHit = series.filter((p) => p.target > 0 && p.actual >= p.target).length;
    const totalVolume = Math.round(series.reduce((sum, p) => sum + p.actual, 0));
    let best = series[0];
    for (const p of series) {
      if (p.actual > best.actual) best = p;
    }
    return {
      avgActual,
      daysHit,
      totalVolume,
      bestDayVal: best.actual,
      bestDayDate: best.date,
    };
  }, [series]);

  const refTarget = useMemo(() => {
    if (effectiveMetricId === 'overall') return 100;
    const last = series[series.length - 1];
    return last?.target ?? selectedExercise?.defaultTarget ?? 0;
  }, [effectiveMetricId, series, selectedExercise]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Controls Header */}
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300/90">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>Performance Trends</span>
          </div>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-white">
            {metricName}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Metric Selector Dropdown */}
          <div className="relative">
            <select
              id="select-analytics-metric"
              value={effectiveMetricId}
              onChange={(e) => setMetricId(e.target.value)}
              className="h-10 appearance-none rounded-xl border border-white/12 bg-black/45 pl-3.5 pr-9 text-sm font-semibold text-zinc-100 transition hover:border-amber-400/40 focus:border-amber-400/60 focus:outline-none"
              aria-label="Select chart metric"
            >
              <option value="overall" className="bg-[#0d1017] text-white">
                Overall Completion %
              </option>
              <optgroup label="Active Targets" className="bg-[#0d1017] text-zinc-400">
                {activeExercises.map((ex) => (
                  <option key={ex.id} value={ex.id} className="bg-[#0d1017] text-white">
                    {ex.name} ({ex.unit})
                  </option>
                ))}
              </optgroup>
              {archivedExercises.length > 0 && (
                <optgroup label="Archived History" className="bg-[#0d1017] text-zinc-400">
                  {archivedExercises.map((ex) => (
                    <option key={ex.id} value={ex.id} className="bg-[#0d1017] text-zinc-300">
                      {ex.name} (archived)
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          </div>

          {/* Weekly / Monthly Animated Segmented Toggle */}
          <div className="flex items-center rounded-xl border border-white/10 bg-black/35 p-1">
            {([
              { value: 7 as const, label: 'Weekly (7d)' },
              { value: 30 as const, label: 'Monthly (30d)' },
            ]).map((opt) => {
              const active = range === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  id={`btn-range-${opt.value}`}
                  onClick={() => setRange(opt.value)}
                  className={`relative rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                    active ? 'text-zinc-950' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="analytics-range-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-amber-300 to-emerald-300 shadow-[0_0_16px_-4px_rgba(245,185,66,0.45)]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty history helper CTA */}
      {!hasLoggedData && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-400/25 bg-amber-400/[0.07] px-5 py-4">
          <div className="flex items-center gap-3">
            <Database className="h-5 w-5 text-amber-300" />
            <p className="text-sm text-zinc-200">
              No historical entries yet. Log your first reps or load realistic 30+ day sample history to preview full trends.
            </p>
          </div>
          <button
            type="button"
            onClick={onSeedSampleData}
            className="rounded-xl border border-amber-400/40 bg-amber-400/18 px-4 py-2 text-xs font-bold text-amber-200 transition hover:bg-amber-400/28"
          >
            Seed Sample Data
          </button>
        </div>
      )}

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {[
          {
            label: 'Period Average',
            value: `${stats.avgActual.toLocaleString()}${unit === '%' ? '%' : ` ${unit}`}`,
            sub: `Across last ${range} days`,
            accent: 'text-amber-200',
          },
          {
            label: 'Targets Hit',
            value: `${stats.daysHit} / ${range}`,
            sub: `${Math.round((stats.daysHit / range) * 100)}% success rate`,
            accent: 'text-emerald-300',
          },
          {
            label: effectiveMetricId === 'overall' ? 'Peak Day' : 'Best Single Day',
            value: `${stats.bestDayVal.toLocaleString()}${unit === '%' ? '%' : ` ${unit}`}`,
            sub: stats.bestDayDate ? formatShortDate(stats.bestDayDate) : '—',
            accent: 'text-white',
          },
          {
            label: effectiveMetricId === 'overall' ? 'Active Metric' : 'Total Volume',
            value:
              effectiveMetricId === 'overall'
                ? `${range}d view`
                : `${stats.totalVolume.toLocaleString()} ${unit}`,
            sub: refTarget > 0 ? `Current target: ${refTarget.toLocaleString()} ${unit}` : 'No target',
            accent: 'text-zinc-200',
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="glass-card rounded-2xl p-4"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              {kpi.label}
            </p>
            <p className={`mt-1.5 font-display text-xl font-bold tracking-tight tabular-nums sm:text-2xl ${kpi.accent}`}>
              {kpi.value}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Dual Charts Grid */}
      <div className="grid gap-5 xl:grid-cols-2">
        {/* Chart 1: Actual vs Target Gradient Area Chart */}
        <div className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
                <Activity className="h-4 w-4 text-emerald-300" />
                Actual vs. Daily Target
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">
                Uses each date's frozen target snapshot so history stays accurate.
              </p>
            </div>
            <span className="rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200 tabular-nums">
              Target: {refTarget.toLocaleString()} {unit}
            </span>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 12, right: 12, left: -6, bottom: 4 }}>
                <defs>
                  <linearGradient id="actualAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.48} />
                    <stop offset="55%" stopColor="#f5b942" stopOpacity={0.14} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="actualStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#f5b942" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 4" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#9ca3af', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={range === 30 ? 22 : 4}
                />
                <YAxis
                  tick={{ fill: '#9ca3af', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                  tickFormatter={(v) =>
                    v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : String(v)
                  }
                />
                <Tooltip
                  cursor={{ stroke: 'rgba(245,185,66,0.35)', strokeWidth: 1 }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-white/15 bg-[#0c0f16]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl">
                        <p className="text-xs font-semibold text-zinc-300">
                          {formatShortDate(p.date)}
                        </p>
                        <div className="mt-1.5 space-y-1 text-xs tabular-nums">
                          <div className="flex items-center justify-between gap-5">
                            <span className="text-emerald-300">Actual</span>
                            <span className="font-mono-num font-bold text-white">
                              {p.actual.toLocaleString()} {unit}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-5">
                            <span className="text-amber-300">Target</span>
                            <span className="font-mono-num font-semibold text-zinc-200">
                              {p.target.toLocaleString()} {unit}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-5 border-t border-white/10 pt-1">
                            <span className="text-zinc-400">Pending</span>
                            <span className="font-mono-num text-zinc-200">
                              {p.pending.toLocaleString()} {unit}
                            </span>
                          </div>
                          {p.extra > 0 && (
                            <div className="flex items-center justify-between gap-5 text-amber-200">
                              <span>Extra</span>
                              <span className="font-mono-num font-bold">
                                +{p.extra.toLocaleString()} {unit}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  }}
                />
                {refTarget > 0 && (
                  <ReferenceLine
                    y={refTarget}
                    stroke="#f5b942"
                    strokeDasharray="6 5"
                    strokeOpacity={0.75}
                    label={{
                      value: 'Target',
                      position: 'insideTopRight',
                      fill: '#fcd34d',
                      fontSize: 10,
                    }}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="actual"
                  stroke="url(#actualStrokeGrad)"
                  strokeWidth={2.75}
                  fill="url(#actualAreaFill)"
                  activeDot={{ r: 5, fill: '#ffd56b', stroke: '#06070a', strokeWidth: 2 }}
                  animationDuration={650}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Completed vs Pending Stacked Breakdown */}
        <div className="glass-card rounded-3xl p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-white">
                <BarChart3 className="h-4 w-4 text-amber-300" />
                Completed vs. Pending Breakdown
              </h3>
              <p className="mt-0.5 text-xs text-zinc-400">
                Missed days and remaining effort stand out clearly at a glance.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
                Done
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-zinc-700" />
                Pending
              </span>
            </div>
          </div>

          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 12, right: 12, left: -6, bottom: 4 }}>
                <defs>
                  <linearGradient id="barCompletedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#34d399" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.78} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 4" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: '#9ca3af', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={range === 30 ? 22 : 4}
                />
                <YAxis
                  tick={{ fill: '#9ca3af', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                  tickFormatter={(v) =>
                    v >= 1000 ? `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k` : String(v)
                  }
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload;
                    return (
                      <div className="rounded-xl border border-white/15 bg-[#0c0f16]/95 px-3.5 py-2.5 shadow-2xl backdrop-blur-xl">
                        <p className="text-xs font-semibold text-zinc-300">
                          {formatShortDate(p.date)} ({p.pct}%)
                        </p>
                        <div className="mt-1.5 space-y-1 text-xs tabular-nums">
                          <div className="flex items-center justify-between gap-5">
                            <span className="text-emerald-300">Completed</span>
                            <span className="font-mono-num font-bold text-white">
                              {p.completedCapped.toLocaleString()} {unit}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-5">
                            <span className="text-zinc-400">Pending</span>
                            <span className="font-mono-num font-semibold text-zinc-200">
                              {p.pending.toLocaleString()} {unit}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-5 border-t border-white/10 pt-1 text-amber-200">
                            <span>Targets Met</span>
                            <span className="font-mono-num">
                              {p.targetsMet} / {p.totalTargets}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Bar
                  dataKey="completedCapped"
                  stackId="a"
                  fill="url(#barCompletedGrad)"
                  radius={[0, 0, 4, 4]}
                  maxBarSize={range === 7 ? 38 : 16}
                  animationDuration={650}
                />
                <Bar
                  dataKey="pending"
                  stackId="a"
                  fill="rgba(255,255,255,0.12)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={range === 7 ? 38 : 16}
                  animationDuration={650}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
