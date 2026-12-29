import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, Flame } from 'lucide-react';
import type { AppState, DaySummary } from '../types';
import {
  addDays,
  formatLongDate,
  formatShortDate,
  getTodayKey,
  parseDateKey,
} from '../utils/dates';
import { computeDaySummary } from '../utils/stats';

interface ActivityHeatmapProps {
  state: AppState;
  selectedDate: string;
  onSelectDate: (dateKey: string) => void;
}

const WEEKS_TO_SHOW = 16; // 112 days

function cellStyle(pct: number, hasActivity: boolean): string {
  if (!hasActivity || pct === 0) {
    return 'bg-white/[0.045] border-white/[0.06] hover:border-white/30';
  }
  if (pct < 35) {
    return 'bg-emerald-950/90 border-emerald-700/40 hover:border-emerald-400';
  }
  if (pct < 65) {
    return 'bg-emerald-700/75 border-emerald-500/50 hover:border-emerald-300';
  }
  if (pct < 100) {
    return 'bg-emerald-500/80 border-emerald-300/60 hover:border-amber-200';
  }
  return 'bg-gradient-to-br from-amber-300 via-amber-400 to-emerald-400 border-amber-200/80 shadow-[0_0_12px_-2px_rgba(245,185,66,0.75)] hover:brightness-110';
}

export function ActivityHeatmap({
  state,
  selectedDate,
  onSelectDate,
}: ActivityHeatmapProps) {
  const [hovered, setHovered] = useState<DaySummary | null>(null);
  const today = getTodayKey();

  const { columns, monthLabels } = useMemo(() => {
    const endDate = parseDateKey(today);
    const endDayOfWeek = endDate.getDay(); // 0=Sun..6=Sat
    const totalDays = (WEEKS_TO_SHOW - 1) * 7 + (endDayOfWeek + 1);
    const startKey = addDays(today, -(totalDays - 1));

    const cols: Array<Array<{ key: string; summary: DaySummary; isFuture: boolean }>> = [];
    const labels: Array<{ colIndex: number; text: string }> = [];
    let lastMonth = -1;

    for (let w = 0; w < WEEKS_TO_SHOW; w++) {
      const week: Array<{ key: string; summary: DaySummary; isFuture: boolean }> = [];
      for (let d = 0; d < 7; d++) {
        const key = addDays(startKey, w * 7 + d);
        const dt = parseDateKey(key);
        const isFuture = key > today;
        if (d === 0 && dt.getMonth() !== lastMonth && !isFuture) {
          lastMonth = dt.getMonth();
          labels.push({
            colIndex: w,
            text: dt.toLocaleDateString('en-US', { month: 'short' }),
          });
        }
        week.push({
          key,
          isFuture,
          summary: computeDaySummary(state, key, { includeArchivedIfLogged: true }),
        });
      }
      cols.push(week);
    }

    return { columns: cols, monthLabels: labels };
  }, [state, today]);

  const heatmapStats = useMemo(() => {
    const pastCells = columns.flat().filter((c) => !c.isFuture);
    const active = pastCells.filter((c) => c.summary.hasAnyActivity).length;
    const perfect = pastCells.filter((c) => c.summary.allDone).length;
    const avgPct =
      pastCells.length > 0
        ? Math.round(
            pastCells.reduce((acc, c) => acc + c.summary.completionPct, 0) /
              pastCells.length
          )
        : 0;
    const activeRate =
      pastCells.length > 0 ? Math.round((active / pastCells.length) * 100) : 0;
    return { total: pastCells.length, active, perfect, avgPct, activeRate };
  }, [columns]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card rounded-3xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300/90">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>Activity Consistency</span>
          </div>
          <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-white">
            16-Week Momentum Heatmap
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            Hover any day to inspect its breakdown. Click a square to jump straight to that date.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-200 tabular-nums">
            <Flame className="h-3.5 w-3.5 text-amber-300" />
            <span>{heatmapStats.perfect} perfect days</span>
          </div>

          <div className="hidden items-center gap-1.5 text-[11px] text-zinc-400 sm:flex">
            <span>Less</span>
            <span className="h-3 w-3 rounded-[3px] border border-white/10 bg-white/[0.045]" />
            <span className="h-3 w-3 rounded-[3px] border border-emerald-700/40 bg-emerald-950/90" />
            <span className="h-3 w-3 rounded-[3px] border border-emerald-500/50 bg-emerald-700/75" />
            <span className="h-3 w-3 rounded-[3px] border border-emerald-300/60 bg-emerald-500/80" />
            <span className="h-3 w-3 rounded-[3px] border border-amber-200/80 bg-gradient-to-br from-amber-300 to-emerald-400" />
            <span>100%</span>
          </div>
        </div>
      </div>

      {/* Heatmap Grid + Balanced Summary Column */}
      <div className="mt-5 grid gap-5 xl:grid-cols-[1fr_270px] xl:items-center">
        <div className="overflow-x-auto pb-2 xl:pb-0">
          <div className="min-w-[540px] space-y-2">
            {/* Month labels */}
            <div className="grid grid-cols-[24px_repeat(16,minmax(0,1fr))] gap-1.5 text-[10px] font-semibold text-zinc-500">
              <span />
              {Array.from({ length: WEEKS_TO_SHOW }, (_, colIdx) => {
                const found = monthLabels.find((m) => m.colIndex === colIdx);
                return (
                  <span key={colIdx} className="overflow-visible whitespace-nowrap">
                    {found?.text ?? ''}
                  </span>
                );
              })}
            </div>

            <div className="grid grid-cols-[24px_repeat(16,minmax(0,1fr))] gap-1.5">
              {/* Day labels */}
              <div className="grid grid-rows-7 gap-1.5 text-[10px] font-medium text-zinc-500">
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <span key={i} className="flex items-center justify-center">
                    {i % 2 === 1 ? d : ''}
                  </span>
                ))}
              </div>

              {/* Week columns */}
              {columns.map((week, wIdx) => (
                <div key={wIdx} className="grid grid-rows-7 gap-1.5">
                  {week.map(({ key, summary, isFuture }) => {
                    const isSelected = key === selectedDate;
                    if (isFuture) {
                      return <div key={key} className="aspect-square w-full rounded-[5px] bg-transparent" />;
                    }
                    return (
                      <button
                        key={key}
                        type="button"
                        onMouseEnter={() => setHovered(summary)}
                        onFocus={() => setHovered(summary)}
                        onMouseLeave={() => setHovered((prev) => (prev?.date === key ? null : prev))}
                        onClick={() => onSelectDate(key)}
                        aria-label={`${formatShortDate(key)}: ${summary.completionPct}% completion`}
                        className={`aspect-square w-full rounded-[5px] border transition-transform hover:z-10 hover:scale-115 ${cellStyle(
                          summary.completionPct,
                          summary.hasAnyActivity
                        )} ${
                          isSelected ? 'ring-2 ring-white ring-offset-1 ring-offset-[#0a0d14]' : ''
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Side Summary Panel */}
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-1">
          <div className="rounded-2xl border border-white/[0.07] bg-black/30 p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              16-Week Consistency
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-bold text-emerald-300 tabular-nums">
                {heatmapStats.activeRate}%
              </span>
              <span className="text-xs text-zinc-400 tabular-nums">
                ({heatmapStats.active}/{heatmapStats.total} days)
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-emerald-400 transition-all duration-500"
                style={{ width: `${heatmapStats.activeRate}%` }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-black/30 p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Average Completion
            </p>
            <p className="mt-1 font-display text-2xl font-bold text-amber-200 tabular-nums">
              {heatmapStats.avgPct}%
            </p>
            <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
              {heatmapStats.perfect} days hit 100% locked
            </p>
          </div>
        </div>
      </div>

      {/* Live Day Inspector Strip */}
      <div className="mt-4 min-h-[54px] rounded-2xl border border-white/[0.07] bg-black/30 px-4 py-3">
        <AnimatePresence mode="wait">
          {hovered ? (
            <motion.div
              key={hovered.date}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className="flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div>
                <p className="font-display text-sm font-bold text-white">
                  {formatLongDate(hovered.date)}
                </p>
                <p className="text-zinc-400 tabular-nums">
                  {hovered.completedSteps.toLocaleString()} / {hovered.targetSteps.toLocaleString()} steps •{' '}
                  {hovered.targetsMet} / {hovered.totalTargets} targets met
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-1 font-mono-num font-bold ${
                    hovered.allDone
                      ? 'border-amber-300/45 bg-amber-400/18 text-amber-200'
                      : hovered.completionPct >= 50
                        ? 'border-emerald-400/35 bg-emerald-400/15 text-emerald-200'
                        : 'border-white/10 bg-white/[0.05] text-zinc-300'
                  }`}
                >
                  {hovered.completionPct}% complete
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.p
              key="hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs text-zinc-500"
            >
              Inspecting selected date:{' '}
              <span className="font-semibold text-zinc-300">{formatLongDate(selectedDate)}</span>{' '}
              — hover over any tile above for exact daily stats.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}
