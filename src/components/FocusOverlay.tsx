import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  X,
} from 'lucide-react';
import type { ComputedExerciseDay, TimerMode } from '../types';
import { formatDuration, formatRelativeLabel } from '../utils/dates';
import { ACCENT_META } from '../utils/defaults';

interface FocusOverlayProps {
  item: ComputedExerciseDay | null;
  selectedDate: string;
  onClose: () => void;
  onLogAmount: (exerciseId: string, amountToAdd: number) => void;
}

const PRESET_SECONDS = [30, 60, 90, 120, 300];

export function FocusOverlay({
  item,
  selectedDate,
  onClose,
  onLogAmount,
}: FocusOverlayProps) {
  const exercise = item?.exercise ?? null;
  const isTimeUnit =
    exercise?.unit.toLowerCase() === 'sec' ||
    exercise?.unit.toLowerCase() === 's' ||
    exercise?.unit.toLowerCase() === 'min' ||
    exercise?.unit.toLowerCase() === 'm';

  const [mode, setMode] = useState<TimerMode>('countdown');
  const [durationSec, setDurationSec] = useState(60);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [running, setRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [setsCompleted, setSetsCompleted] = useState(0);

  useEffect(() => {
    if (!exercise) return;
    setMode(exercise.suggestedMode ?? (isTimeUnit ? 'countdown' : 'stopwatch'));
    const suggested =
      exercise.unit.toLowerCase() === 'sec'
        ? Math.min(300, Math.max(30, item?.pending || exercise.defaultTarget || 60))
        : exercise.defaultDurationSec ?? 60;
    setDurationSec(suggested);
    setElapsedSec(0);
    setRunning(false);
    setSessionCount(0);
    setSetsCompleted(0);
  }, [exercise?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!running || !exercise) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + 1;
        if (mode === 'countdown' && next >= durationSec) {
          setRunning(false);
          return durationSec;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, durationSec, exercise]);

  const remainingSec = Math.max(0, durationSec - elapsedSec);
  const displayedSec = mode === 'countdown' ? remainingSec : elapsedSec;
  const isCountdownComplete = mode === 'countdown' && elapsedSec >= durationSec && durationSec > 0;

  const timerProgress =
    mode === 'countdown'
      ? durationSec > 0
        ? Math.min(1, elapsedSec / durationSec)
        : 0
      : (elapsedSec % 60) / 60;

  // Smart amount suggestion to log when user hits "Log to Today"
  const computedLogAmount = (() => {
    if (!exercise) return 0;
    if (sessionCount > 0) return sessionCount;
    const unit = exercise.unit.toLowerCase();
    if (unit === 'sec' || unit === 's') return elapsedSec;
    if (unit === 'min' || unit === 'm') {
      return Math.max(0, Math.round((elapsedSec / 60) * 10) / 10);
    }
    return exercise.incrementStep;
  })();

  const handleReset = useCallback(() => {
    setRunning(false);
    setElapsedSec(0);
  }, []);

  const handleLog = useCallback(() => {
    if (!exercise || computedLogAmount <= 0) return;
    onLogAmount(exercise.id, computedLogAmount);
    onClose();
  }, [exercise, computedLogAmount, onLogAmount, onClose]);

  useEffect(() => {
    if (!exercise) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        setRunning((r) => {
          if (!r && isCountdownComplete) {
            setElapsedSec(0);
          }
          return !r;
        });
      }
      if (e.key.toLowerCase() === 'r') handleReset();
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSessionCount((c) => c + 1);
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSessionCount((c) => Math.max(0, c - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [exercise, isCountdownComplete, handleReset, onClose]);

  const accent = exercise ? ACCENT_META[exercise.accent] : ACCENT_META.gold;
  const ringSize = 276;
  const cx = ringSize / 2;
  const cy = ringSize / 2;
  const radius = 118;
  const circ = 2 * Math.PI * radius;
  const offset = circ - circ * timerProgress;

  return (
    <AnimatePresence>
      {item && exercise && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050609]/92 p-4 backdrop-blur-2xl"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Focus mode for ${exercise.name}`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative w-full max-w-2xl overflow-hidden rounded-3xl p-6 sm:p-8"
          >
            {/* Ambient focus spotlight */}
            <div
              className="pointer-events-none absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full blur-[90px] transition-opacity duration-700"
              style={{
                background: accent.hex,
                opacity: running ? 0.28 : 0.14,
              }}
            />

            {/* Header */}
            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
                  <Timer className="h-3.5 w-3.5" />
                  <span>Focus Mode</span>
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {exercise.name}
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                  {item.completed.toLocaleString()} / {item.target.toLocaleString()} {exercise.unit}{' '}
                  completed •{' '}
                  <span className={item.isDone ? 'text-emerald-300 font-semibold' : 'text-amber-200'}>
                    {item.isDone ? 'Target met!' : `${item.pending.toLocaleString()} pending`}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-zinc-300 transition hover:bg-white/10 hover:text-white"
                aria-label="Close focus mode"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Mode Toggle */}
            <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex rounded-full border border-white/10 bg-black/35 p-1">
                {(['countdown', 'stopwatch'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setRunning(false);
                      setElapsedSec(0);
                    }}
                    className={`relative rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition ${
                      mode === m ? 'text-zinc-950' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {mode === m && (
                      <motion.span
                        layoutId="focus-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-300 to-emerald-300"
                      />
                    )}
                    <span className="relative z-10">{m}</span>
                  </button>
                ))}
              </div>

              {mode === 'countdown' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {PRESET_SECONDS.map((sec) => {
                    const active = durationSec === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          setDurationSec(sec);
                          setElapsedSec(0);
                          setRunning(false);
                        }}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold tabular-nums transition ${
                          active
                            ? 'border-amber-400/50 bg-amber-400/18 text-amber-200'
                            : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {sec >= 60 ? `${sec / 60}m` : `${sec}s`}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Central Pulsing Ring & Timer Controls */}
            <div className="relative z-10 mt-6 flex flex-col items-center">
              <div className="relative flex h-[276px] w-[276px] items-center justify-center">
                {running && (
                  <motion.div
                    animate={{ scale: [1, 1.07, 1], opacity: [0.3, 0.55, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute inset-4 rounded-full blur-2xl"
                    style={{ background: accent.hex }}
                  />
                )}

                <svg width={ringSize} height={ringSize} className="-rotate-90">
                  <defs>
                    <linearGradient id="focusRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f5b942" />
                      <stop offset="100%" stopColor="#34d399" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="12"
                  />
                  <motion.circle
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill="none"
                    stroke={isCountdownComplete ? '#34d399' : 'url(#focusRingGrad)'}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 0.35, ease: 'linear' }}
                    style={{ filter: `drop-shadow(0 0 12px ${accent.glow})` }}
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
                    {isCountdownComplete
                      ? 'Timer Finished'
                      : mode === 'countdown'
                        ? 'Remaining'
                        : 'Elapsed'}
                  </span>
                  <span
                    className={`mt-1 font-mono-num text-5xl font-bold tracking-tight ${
                      isCountdownComplete ? 'text-emerald-300' : 'text-white'
                    }`}
                  >
                    {formatDuration(displayedSec)}
                  </span>

                  <div className="mt-4 flex items-center gap-2.5">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      onClick={() => {
                        if (isCountdownComplete) {
                          setElapsedSec(0);
                          setRunning(true);
                        } else {
                          setRunning((r) => !r);
                        }
                      }}
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-emerald-400 text-zinc-950 shadow-[0_0_24px_rgba(245,185,66,0.45)] transition hover:brightness-110"
                      aria-label={running ? 'Pause timer' : 'Start timer'}
                    >
                      {running ? (
                        <Pause className="h-5 w-5" fill="currentColor" />
                      ) : (
                        <Play className="h-5 w-5 translate-x-[1px]" fill="currentColor" />
                      )}
                    </motion.button>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.9 }}
                      onClick={handleReset}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-zinc-300 transition hover:bg-white/12 hover:text-white"
                      aria-label="Reset timer"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Live Rep / Set Counter */}
              <div className="mt-6 grid w-full gap-3 sm:grid-cols-2">
                <div className="flex flex-col items-center rounded-2xl border border-white/[0.08] bg-black/30 p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Session {exercise.unit}
                  </span>
                  <div className="mt-2 flex items-center gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => setSessionCount((c) => Math.max(0, c - 1))}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-zinc-200 hover:bg-white/10"
                      aria-label="Subtract 1"
                    >
                      <Minus className="h-4 w-4" />
                    </motion.button>
                    <span className="min-w-[68px] text-center font-mono-num text-3xl font-bold text-white">
                      {sessionCount}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => setSessionCount((c) => c + 1)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/15 text-amber-200 hover:bg-amber-400/25"
                      aria-label="Add 1"
                    >
                      <Plus className="h-4 w-4" />
                    </motion.button>
                  </div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setSessionCount((c) => c + exercise.incrementStep)}
                    className="mt-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-zinc-300 transition hover:border-amber-400/40 hover:text-amber-200"
                  >
                    +{exercise.incrementStep} {exercise.unit}
                  </motion.button>
                </div>

                <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-black/30 p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Sets Logged
                  </span>
                  <div className="mt-2 flex items-center gap-3">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => setSetsCompleted((s) => Math.max(0, s - 1))}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-zinc-200 hover:bg-white/10"
                      aria-label="Remove set"
                    >
                      <Minus className="h-4 w-4" />
                    </motion.button>
                    <span className="min-w-[52px] text-center font-mono-num text-3xl font-bold text-emerald-300">
                      {setsCompleted}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      onClick={() => setSetsCompleted((s) => s + 1)}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-400/15 text-emerald-200 hover:bg-emerald-400/25"
                      aria-label="Complete set"
                    >
                      <Plus className="h-4 w-4" />
                    </motion.button>
                  </div>
                  <span className="mt-2.5 text-[11px] text-zinc-500">
                    Space: start/pause • ↑/↓: reps
                  </span>
                </div>
              </div>

              {/* Primary Log Button */}
              <motion.button
                type="button"
                id="btn-focus-log"
                whileTap={{ scale: 0.97 }}
                disabled={computedLogAmount <= 0}
                onClick={handleLog}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-emerald-400 px-6 py-3.5 font-display text-base font-bold text-zinc-950 shadow-[0_12px_32px_-10px_rgba(245,185,66,0.55)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCircle2 className="h-5 w-5" />
                <span>
                  Log +{computedLogAmount.toLocaleString()} {exercise.unit} to{' '}
                  {formatRelativeLabel(selectedDate)}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
