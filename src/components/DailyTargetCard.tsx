import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Footprints,
  Minus,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type { ComputedExerciseDay } from '../types';
import { ACCENT_META, CATEGORY_LABELS } from '../utils/defaults';
import { AnimatedNumber } from './AnimatedNumber';
import { CardSparkBurst } from './CelebrationEffects';

interface DailyTargetCardProps {
  item: ComputedExerciseDay;
  index: number;
  celebrationsEnabled: boolean;
  onUpdateCompleted: (exerciseId: string, nextValue: number) => void;
  onUpdateInlineTarget: (exerciseId: string, nextTarget: number) => void;
  onResetEntry: (exerciseId: string) => void;
  onOpenFocus: (exerciseId: string) => void;
  featured?: boolean;
}

export function DailyTargetCard({
  item,
  index,
  celebrationsEnabled,
  onUpdateCompleted,
  onUpdateInlineTarget,
  onResetEntry,
  onOpenFocus,
  featured = false,
}: DailyTargetCardProps) {
  const { exercise, target, completed, pending, extra, pct, isDone } = item;
  const accent = ACCENT_META[exercise.accent] ?? ACCENT_META.emerald;
  const [inputValue, setInputValue] = useState(String(completed));
  const [inputError, setInputError] = useState('');
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState(String(target));
  const [targetError, setTargetError] = useState('');
  const [burstKey, setBurstKey] = useState(0);
  const [pulseGlow, setPulseGlow] = useState(false);
  const prevDoneRef = useRef(isDone);
  const prevIdRef = useRef(exercise.id);

  // Sync external value changes (quick buttons, Focus timer log, date switch)
  useEffect(() => {
    setInputValue(String(completed));
    setInputError('');
  }, [completed]);

  useEffect(() => {
    setTargetDraft(String(target));
    setTargetError('');
  }, [target]);

  // Detect crossing from not-done -> done to trigger subtle Target Crushed burst
  useEffect(() => {
    if (prevIdRef.current !== exercise.id) {
      prevIdRef.current = exercise.id;
      prevDoneRef.current = isDone;
      return;
    }
    if (!prevDoneRef.current && isDone && celebrationsEnabled && completed > 0) {
      setBurstKey((k) => k + 1);
      setPulseGlow(true);
      const t = window.setTimeout(() => setPulseGlow(false), 1100);
      return () => window.clearTimeout(t);
    }
    prevDoneRef.current = isDone;
  }, [isDone, celebrationsEnabled, completed, exercise.id]);

  // Mini circular progress ring
  const ringSize = featured ? 66 : 56;
  const strokeW = featured ? 5.5 : 5;
  const r = (ringSize - strokeW * 2) / 2;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ - (circ * pct) / 100;

  const commitCompleted = (raw: string) => {
    const trimmed = raw.trim();
    if (trimmed === '') {
      onUpdateCompleted(exercise.id, 0);
      setInputValue('0');
      setInputError('');
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setInputError('Must be 0 or higher');
      return;
    }
    setInputError('');
    onUpdateCompleted(exercise.id, Math.round(parsed * 100) / 100);
  };

  const commitTarget = () => {
    const parsed = Number(targetDraft.trim());
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setTargetError('Enter > 0');
      return;
    }
    setTargetError('');
    onUpdateInlineTarget(exercise.id, Math.round(parsed * 100) / 100);
    setEditingTarget(false);
  };

  const handleStep = (delta: number) => {
    const next = Math.max(0, Math.round((completed + delta) * 100) / 100);
    onUpdateCompleted(exercise.id, next);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: pulseGlow ? [1, 1.025, 1] : 1,
      }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{
        duration: 0.38,
        delay: Math.min(index * 0.035, 0.3),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`group relative flex flex-col justify-between rounded-2xl p-5 ${
        isDone ? 'glass-card glass-card-done' : 'glass-card'
      } ${featured ? 'sm:p-6' : ''} ${
        pulseGlow ? 'ring-2 ring-amber-300/70' : ''
      }`}
    >
      <CardSparkBurst triggerKey={burstKey} />

      {/* Top Row: Ring + Title + Badges */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          {/* Clickable progress ring launches Focus Overlay */}
          <button
            type="button"
            onClick={() => onOpenFocus(exercise.id)}
            className="relative flex shrink-0 items-center justify-center rounded-full transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-amber-300"
            title={`Launch Focus Mode for ${exercise.name}`}
            aria-label={`Open focus timer for ${exercise.name}`}
          >
            <svg width={ringSize} height={ringSize} className="-rotate-90">
              <circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={r}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth={strokeW}
              />
              <motion.circle
                cx={ringSize / 2}
                cy={ringSize / 2}
                r={r}
                fill="none"
                stroke={isDone ? '#34d399' : accent.ring}
                strokeWidth={strokeW}
                strokeLinecap="round"
                strokeDasharray={circ}
                initial={{ strokeDashoffset: circ }}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  filter: isDone
                    ? 'drop-shadow(0 0 6px rgba(52,211,153,0.65))'
                    : pct > 0
                      ? `drop-shadow(0 0 5px ${accent.glow})`
                      : undefined,
                }}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center">
              {isDone ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-300" strokeWidth={2.4} />
              ) : exercise.isSteps ? (
                <Footprints className="h-4.5 w-4.5 text-amber-300" />
              ) : (
                <span className="font-mono-num text-[11px] font-bold text-zinc-200">
                  {Math.round(pct)}%
                </span>
              )}
            </span>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenFocus(exercise.id)}
                className="truncate text-left font-display text-base font-bold tracking-tight text-white transition hover:text-amber-200 sm:text-lg"
                title={`Click to open Focus Mode for ${exercise.name}`}
              >
                {exercise.name}
              </button>
              {featured && (
                <span className="rounded-full border border-amber-400/30 bg-amber-400/12 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                  Core
                </span>
              )}
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-zinc-400">
                {CATEGORY_LABELS[exercise.category] ?? 'Custom'}
              </span>
              <span className="text-zinc-600">•</span>
              <span className="text-[11px] text-zinc-400">
                +{exercise.incrementStep} {exercise.unit}
              </span>
            </div>
          </div>
        </div>

        {/* Status Pill + Focus Icon */}
        <div className="flex shrink-0 items-center gap-1.5">
          {isDone ? (
            <div className="flex flex-col items-end gap-1">
              <motion.span
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-400/18 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200 shadow-[0_0_16px_-4px_rgba(52,211,153,0.7)]"
              >
                <Sparkles className="h-3 w-3" />
                Done
              </motion.span>
              {extra > 0 && (
                <span className="rounded-full border border-amber-300/35 bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-200 tabular-nums">
                  +{extra.toLocaleString()} extra
                </span>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onOpenFocus(exercise.id)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:border-amber-400/40 hover:bg-amber-400/15 hover:text-amber-200"
              title={`Start Focus Timer for ${exercise.name}`}
              aria-label={`Focus mode for ${exercise.name}`}
            >
              <Play className="h-3.5 w-3.5 translate-x-[1px]" fill="currentColor" />
            </button>
          )}
        </div>
      </div>

      {/* Metrics Strip: Completed / Target (inline editable) / Pending */}
      <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] bg-black/25 p-2.5 text-center">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Completed
          </p>
          <p className="mt-0.5 font-mono-num text-sm font-bold text-white">
            <AnimatedNumber value={completed} />
          </p>
        </div>

        <div className="border-x border-white/[0.07] px-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Target
          </p>
          {editingTarget ? (
            <div className="mt-0.5 flex flex-col items-center">
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={1}
                  step="any"
                  autoFocus
                  value={targetDraft}
                  onChange={(e) => {
                    setTargetDraft(e.target.value);
                    setTargetError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitTarget();
                    if (e.key === 'Escape') {
                      setTargetDraft(String(target));
                      setTargetError('');
                      setEditingTarget(false);
                    }
                  }}
                  className="w-16 rounded-md border border-amber-400/50 bg-black/60 px-1.5 py-0.5 text-center font-mono-num text-xs font-bold text-amber-200 focus:outline-none"
                  aria-label={`Edit target for ${exercise.name}`}
                />
                <button
                  type="button"
                  onClick={commitTarget}
                  className="rounded p-0.5 text-emerald-300 hover:bg-emerald-400/15"
                  aria-label="Save target"
                >
                  <Check className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTargetDraft(String(target));
                    setTargetError('');
                    setEditingTarget(false);
                  }}
                  className="rounded p-0.5 text-zinc-400 hover:bg-white/10"
                  aria-label="Cancel target edit"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              {targetError && (
                <span className="mt-0.5 text-[10px] text-rose-400">{targetError}</span>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setEditingTarget(true)}
              className="group/target mt-0.5 inline-flex items-center justify-center gap-1 rounded px-1.5 font-mono-num text-sm font-bold text-amber-200 transition hover:bg-amber-400/12"
              title="Click to edit target for this date"
            >
              <span>{target.toLocaleString()}</span>
              <Pencil className="h-2.5 w-2.5 opacity-45 transition group-hover/target:opacity-100" />
            </button>
          )}
        </div>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Pending
          </p>
          <p
            className={`mt-0.5 font-mono-num text-sm font-bold ${
              isDone ? 'text-emerald-300' : 'text-zinc-200'
            }`}
          >
            <AnimatedNumber value={pending} />
          </p>
        </div>
      </div>

      {/* Tactile Logging Controls */}
      <div className="mt-4 flex items-center gap-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => handleStep(-exercise.incrementStep)}
          disabled={completed <= 0}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-30"
          aria-label={`Decrease ${exercise.name} by ${exercise.incrementStep}`}
          title={`-${exercise.incrementStep} ${exercise.unit}`}
        >
          <Minus className="h-4 w-4" strokeWidth={2.5} />
        </motion.button>

        <div className="relative flex-1">
          <input
            type="number"
            min={0}
            step="any"
            value={inputValue}
            onChange={(e) => {
              const v = e.target.value;
              setInputValue(v);
              if (v === '') {
                setInputError('');
                return;
              }
              const parsed = Number(v);
              if (!Number.isFinite(parsed) || parsed < 0) {
                setInputError('Cannot be negative');
              } else {
                setInputError('');
              }
            }}
            onBlur={() => commitCompleted(inputValue)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                commitCompleted(inputValue);
                e.currentTarget.blur();
              }
            }}
            className={`h-10 w-full rounded-xl border bg-black/40 px-3 pr-14 text-center font-mono-num text-sm font-bold text-white transition focus:bg-black/60 focus:outline-none ${
              inputError
                ? 'border-rose-400/70'
                : isDone
                  ? 'border-emerald-400/35 focus:border-emerald-300'
                  : 'border-white/10 focus:border-amber-400/60'
            }`}
            aria-label={`${exercise.name} completed ${exercise.unit}`}
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-zinc-500">
            {exercise.unit}
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => handleStep(exercise.incrementStep)}
          className={`flex h-10 shrink-0 items-center justify-center gap-1 rounded-xl border px-3 text-xs font-bold transition ${
            isDone
              ? 'border-emerald-400/40 bg-emerald-400/18 text-emerald-200 hover:bg-emerald-400/28'
              : 'border-amber-400/40 bg-amber-400/16 text-amber-200 hover:bg-amber-400/26 shadow-[0_0_16px_-6px_rgba(245,185,66,0.5)]'
          }`}
          aria-label={`Increase ${exercise.name} by ${exercise.incrementStep}`}
          title={`+${exercise.incrementStep} ${exercise.unit}`}
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.8} />
          <span className="tabular-nums">{exercise.incrementStep}</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.88 }}
          onClick={() => onResetEntry(exercise.id)}
          disabled={completed === 0}
          className="flex h-10 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-500 transition hover:border-rose-400/35 hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-25"
          title={`Clear ${exercise.name} entry`}
          aria-label={`Reset ${exercise.name}`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </motion.button>
      </div>

      {inputError && (
        <p className="mt-1.5 text-[11px] font-medium text-rose-400">{inputError}</p>
      )}
    </motion.article>
  );
}
