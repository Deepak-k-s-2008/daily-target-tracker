import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Crown,
  Flame,
  Footprints,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import type { DaySummary } from '../types';
import { formatLongDate, isTodayKey } from '../utils/dates';
import { AnimatedNumber } from './AnimatedNumber';

interface HeroPowerRingProps {
  summary: DaySummary;
  currentStreak: number;
  longestStreak: number;
  onOpenManage: () => void;
  onClearDay: () => void;
  onFocusSteps: () => void;
  onQuickAddSteps: () => void;
}

export function HeroPowerRing({
  summary,
  currentStreak,
  longestStreak,
  onOpenManage,
  onClearDay,
  onFocusSteps,
  onQuickAddSteps,
}: HeroPowerRingProps) {
  const {
    completionPct,
    targetsMet,
    totalTargets,
    pendingSteps,
    completedSteps,
    targetSteps,
    allDone,
    items,
    stepsItem,
    date,
  } = summary;

  // Multi-layered SVG geometry
  const size = 248;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 104;
  const midR = 85;
  const innerR = 67;
  const outerCirc = 2 * Math.PI * outerR;
  const innerCirc = 2 * Math.PI * innerR;
  const outerOffset = outerCirc - (outerCirc * Math.min(100, completionPct)) / 100;
  const stepsPct = targetSteps > 0 ? Math.min(100, (completedSteps / targetSteps) * 100) : 0;
  const innerOffset = innerCirc - (innerCirc * stepsPct) / 100;

  // Segmented middle ring represents each active daily target
  const segCount = Math.max(1, items.length);
  const segArc = (2 * Math.PI * midR) / segCount;
  const segGap = segCount > 1 ? Math.min(5, segArc * 0.18) : 0;
  const segLen = Math.max(2, segArc - segGap);

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      {/* Dramatic Full-Day Completion Banner */}
      <AnimatePresence>
        {allDone && (
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
            className="relative mb-5 overflow-hidden rounded-2xl border border-amber-300/45 bg-gradient-to-r from-amber-500/20 via-emerald-500/18 to-amber-500/20 px-5 py-4 shadow-[0_0_50px_-14px_rgba(245,185,66,0.5)] backdrop-blur-xl"
          >
            <div className="shimmer-bar pointer-events-none absolute inset-0" />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-emerald-400 text-zinc-950 shadow-[0_0_24px_rgba(245,185,66,0.6)]">
                  <Crown className="h-6 w-6" strokeWidth={2.2} />
                </div>
                <div>
                  <p className="font-display text-lg font-bold tracking-tight text-amber-100">
                    All Daily Targets Crushed — 100% Locked In
                  </p>
                  <p className="text-xs text-emerald-200/90 sm:text-sm">
                    Every single target for {isTodayKey(date) ? 'today' : formatLongDate(date)} hit 0 pending. Unstoppable discipline.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 rounded-full border border-amber-200/35 bg-black/30 px-3.5 py-1.5 text-xs font-bold text-amber-200">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>{targetsMet} / {totalTargets} COMPLETE</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Hero Panel */}
      <div className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
        {/* Subtle internal directional sheen */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl transition-colors duration-700"
          style={{
            background: allDone
              ? 'radial-gradient(circle, rgba(52,211,153,0.55) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(245,185,66,0.45) 0%, transparent 70%)',
          }}
        />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[auto_1fr]">
          {/* Left: Multi-Layered Interactive Power Ring */}
          <div className="mx-auto flex flex-col items-center">
            <div className="relative flex h-[248px] w-[248px] items-center justify-center">
              {/* Atmospheric glow behind ring */}
              <div
                className="pointer-events-none absolute inset-6 rounded-full blur-2xl transition-all duration-700"
                style={{
                  background: allDone
                    ? 'radial-gradient(circle, rgba(52,211,153,0.34), rgba(245,185,66,0.22), transparent 72%)'
                    : completionPct > 0
                      ? 'radial-gradient(circle, rgba(245,185,66,0.24), transparent 72%)'
                      : 'radial-gradient(circle, rgba(255,255,255,0.06), transparent 70%)',
                }}
              />

              <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="-rotate-90 drop-shadow-[0_0_24px_rgba(0,0,0,0.65)]"
                aria-label={`Daily completion ${completionPct} percent`}
              >
                <defs>
                  <linearGradient id="heroRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#f5b942" />
                    <stop offset="55%" stopColor="#34d399" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                  <linearGradient id="stepsRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffd56b" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </linearGradient>
                  <filter id="ringGlow" x="-25%" y="-25%" width="150%" height="150%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Outer track */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={outerR}
                  fill="none"
                  stroke="rgba(255,255,255,0.07)"
                  strokeWidth="12"
                />

                {/* Outer animated readiness arc */}
                <motion.circle
                  cx={cx}
                  cy={cy}
                  r={outerR}
                  fill="none"
                  stroke="url(#heroRingGrad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={outerCirc}
                  initial={{ strokeDashoffset: outerCirc }}
                  animate={{ strokeDashoffset: outerOffset }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                  filter={completionPct > 0 ? 'url(#ringGlow)' : undefined}
                />

                {/* Middle segmented targets ring */}
                {items.map((item, idx) => {
                  const rotDeg = (idx / segCount) * 360;
                  return (
                    <circle
                      key={item.exercise.id}
                      cx={cx}
                      cy={cy}
                      r={midR}
                      fill="none"
                      stroke={
                        item.isDone
                          ? '#34d399'
                          : item.completed > 0
                            ? '#f5b942'
                            : 'rgba(255,255,255,0.1)'
                      }
                      strokeOpacity={item.isDone ? 0.95 : item.completed > 0 ? 0.6 : 1}
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={`${segLen} ${2 * Math.PI * midR}`}
                      transform={`rotate(${rotDeg} ${cx} ${cy})`}
                      style={{ transition: 'stroke 0.35s ease, stroke-opacity 0.35s ease' }}
                    />
                  );
                })}

                {/* Inner Steps track */}
                <circle
                  cx={cx}
                  cy={cy}
                  r={innerR}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="7"
                />

                {/* Inner Steps arc */}
                <motion.circle
                  cx={cx}
                  cy={cy}
                  r={innerR}
                  fill="none"
                  stroke="url(#stepsRingGrad)"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={innerCirc}
                  initial={{ strokeDashoffset: innerCirc }}
                  animate={{ strokeDashoffset: innerOffset }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
                />
              </svg>

              {/* Ring center readout */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
                  Readiness
                </span>
                <div className="mt-0.5 flex items-baseline">
                  <AnimatedNumber
                    value={completionPct}
                    className="font-display text-5xl font-extrabold tracking-tight text-white"
                  />
                  <span className="ml-0.5 font-display text-xl font-bold text-amber-300">%</span>
                </div>
                <span
                  className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    allDone
                      ? 'bg-emerald-400/18 text-emerald-300'
                      : 'bg-white/[0.06] text-zinc-300'
                  }`}
                >
                  {allDone ? (
                    <>
                      <CheckCircle2 className="h-3 w-3" /> Complete
                    </>
                  ) : (
                    <>
                      <span className="tabular-nums">{targetsMet}/{totalTargets}</span> met
                    </>
                  )}
                </span>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-4 text-[11px] text-zinc-400">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-gradient-to-r from-amber-300 to-emerald-400" />
                Overall
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Targets
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                Steps
              </span>
            </div>
          </div>

          {/* Right: Editorial Copy & KPI Tiles */}
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300/90">
                  {formatLongDate(date)}
                </p>
                <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {allDone
                    ? 'Peak Execution Achieved'
                    : completionPct >= 75
                      ? 'Final Push to 100%'
                      : completionPct > 0
                        ? 'Momentum In Motion'
                        : 'Ready to Ignite Today'}
                </h1>
                <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
                  Every target is editable inline. Tap any card to launch Focus Timer mode or hit{' '}
                  <span className="font-semibold text-zinc-200">Manage</span> to add, edit, or reorder your lineup.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {stepsItem && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={onQuickAddSteps}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-400/15 px-3.5 py-2 text-xs font-semibold text-amber-200 shadow-[0_0_20px_-8px_rgba(245,185,66,0.55)] transition hover:bg-amber-400/25"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{stepsItem.exercise.incrementStep.toLocaleString()} Steps</span>
                  </motion.button>
                )}
                {summary.hasAnyActivity && (
                  <motion.button
                    type="button"
                    id="btn-clear-day"
                    whileTap={{ scale: 0.94 }}
                    onClick={onClearDay}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-zinc-400 transition hover:border-rose-400/35 hover:bg-rose-500/10 hover:text-rose-300"
                    title="Clear all logged entries for this day"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Clear Day</span>
                  </motion.button>
                )}
              </div>
            </div>

            {/* 3 Primary Readout Cards */}
            <div className="grid gap-3.5 sm:grid-cols-3">
              {/* Pending Steps */}
              <button
                type="button"
                onClick={onFocusSteps}
                className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-left transition hover:border-amber-400/35 hover:bg-white/[0.055]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Pending Steps
                  </span>
                  <Footprints className="h-4 w-4 text-amber-300 transition group-hover:scale-110" />
                </div>
                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <AnimatedNumber
                    value={pendingSteps}
                    className={`font-display text-2xl font-bold tracking-tight sm:text-3xl ${
                      pendingSteps === 0 ? 'text-emerald-300' : 'text-white'
                    }`}
                  />
                  {pendingSteps === 0 && (
                    <span className="text-xs font-semibold text-emerald-300">Done</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-400 tabular-nums">
                  {completedSteps.toLocaleString()} / {targetSteps.toLocaleString()} steps
                </p>
              </button>

              {/* Targets Met */}
              <button
                type="button"
                onClick={onOpenManage}
                className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 text-left transition hover:border-emerald-400/35 hover:bg-white/[0.055]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Targets Met
                  </span>
                  <Target className="h-4 w-4 text-emerald-300 transition group-hover:scale-110" />
                </div>
                <div className="mt-2.5 flex items-baseline gap-1">
                  <AnimatedNumber
                    value={targetsMet}
                    className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
                  />
                  <span className="font-display text-lg font-semibold text-zinc-500">
                    / {totalTargets}
                  </span>
                </div>
                <p className="mt-1 text-xs text-zinc-400">
                  {totalTargets - targetsMet === 0
                    ? 'Zero targets remaining'
                    : `${totalTargets - targetsMet} target${totalTargets - targetsMet === 1 ? '' : 's'} remaining`}
                </p>
              </button>

              {/* Current Streak */}
              <div className="relative flex flex-col justify-between rounded-2xl border border-amber-400/20 bg-gradient-to-br from-amber-500/[0.09] to-transparent p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-200/80">
                    Active Streak
                  </span>
                  <Flame
                    className={`h-4.5 w-4.5 text-amber-400 ${currentStreak > 0 ? 'flame-glow' : 'opacity-40'}`}
                    fill={currentStreak > 0 ? 'currentColor' : 'none'}
                  />
                </div>
                <div className="mt-2.5 flex items-baseline gap-1.5">
                  <AnimatedNumber
                    value={currentStreak}
                    className="font-display text-2xl font-bold tracking-tight text-amber-200 sm:text-3xl"
                  />
                  <span className="text-xs font-semibold text-amber-300/80">
                    {currentStreak === 1 ? 'day' : 'days'}
                  </span>
                </div>
                <p className="mt-1 flex items-center gap-1 text-xs text-zinc-400 tabular-nums">
                  <RotateCcw className="h-3 w-3 text-zinc-500" />
                  Best: {longestStreak} {longestStreak === 1 ? 'day' : 'days'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
