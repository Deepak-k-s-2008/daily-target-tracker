import { useState } from 'react';
import { AnimatePresence, Reorder, motion } from 'framer-motion';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  Check,
  GripVertical,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { AccentColor, ExerciseCategory, ExerciseConfig } from '../types';
import { formatRelativeLabel } from '../utils/dates';
import { ACCENT_META, CATEGORY_LABELS, UNIT_SUGGESTIONS } from '../utils/defaults';

interface ManageExercisesDrawerProps {
  open: boolean;
  onClose: () => void;
  selectedDate: string;
  activeExercises: ExerciseConfig[];
  archivedExercises: ExerciseConfig[];
  onAddExercise: (payload: Omit<ExerciseConfig, 'id' | 'order' | 'createdAt'>) => void;
  onUpdateExercise: (
    id: string,
    updates: Partial<ExerciseConfig>,
    applyTargetToSelectedDate: boolean
  ) => void;
  onDeleteExercise: (id: string) => void;
  onRestoreExercise: (id: string) => void;
  onPurgeArchivedExercise: (id: string) => void;
  onReorderExercises: (orderedIds: string[]) => void;
}

const ACCENT_KEYS = Object.keys(ACCENT_META) as AccentColor[];
const CATEGORY_KEYS = Object.keys(CATEGORY_LABELS) as ExerciseCategory[];

export function ManageExercisesDrawer({
  open,
  onClose,
  selectedDate,
  activeExercises,
  archivedExercises,
  onAddExercise,
  onUpdateExercise,
  onDeleteExercise,
  onRestoreExercise,
  onPurgeArchivedExercise,
  onReorderExercises,
}: ManageExercisesDrawerProps) {
  // Add form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUnit, setNewUnit] = useState('reps');
  const [newTarget, setNewTarget] = useState('30');
  const [newStep, setNewStep] = useState('5');
  const [newCategory, setNewCategory] = useState<ExerciseCategory>('strength');
  const [newAccent, setNewAccent] = useState<AccentColor>('emerald');
  const [addError, setAddError] = useState('');

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    name: string;
    unit: string;
    defaultTarget: string;
    incrementStep: string;
    category: ExerciseCategory;
    accent: AccentColor;
    applyToDate: boolean;
  } | null>(null);
  const [editError, setEditError] = useState('');

  // Confirm delete inline
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  const stepsEx = activeExercises.find((e) => e.isSteps) ?? null;
  const reorderable = activeExercises.filter((e) => !e.isSteps);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newName.trim();
    const unit = newUnit.trim() || 'reps';
    const target = Number(newTarget);
    const step = Number(newStep);

    if (!name) {
      setAddError('Please enter an exercise name.');
      return;
    }
    if (!Number.isFinite(target) || target <= 0) {
      setAddError('Daily target must be greater than 0.');
      return;
    }
    if (!Number.isFinite(step) || step <= 0) {
      setAddError('Increment step must be greater than 0.');
      return;
    }

    onAddExercise({
      name,
      unit,
      defaultTarget: Math.round(target * 100) / 100,
      incrementStep: Math.round(step * 100) / 100,
      category: newCategory,
      accent: newAccent,
      suggestedMode: unit === 'sec' || unit === 'min' ? 'countdown' : 'stopwatch',
      defaultDurationSec: unit === 'min' ? Math.min(3600, target * 60) : Math.min(300, target),
    });

    setNewName('');
    setNewUnit('reps');
    setNewTarget('30');
    setNewStep('5');
    setAddError('');
    setShowAddForm(false);
  };

  const startEdit = (ex: ExerciseConfig) => {
    setConfirmDeleteId(null);
    setEditingId(ex.id);
    setEditError('');
    setEditDraft({
      name: ex.name,
      unit: ex.unit,
      defaultTarget: String(ex.defaultTarget),
      incrementStep: String(ex.incrementStep),
      category: ex.category,
      accent: ex.accent,
      applyToDate: true,
    });
  };

  const commitEdit = (ex: ExerciseConfig) => {
    if (!editDraft) return;
    const name = editDraft.name.trim();
    const unit = editDraft.unit.trim() || ex.unit;
    const defaultTarget = Number(editDraft.defaultTarget);
    const incrementStep = Number(editDraft.incrementStep);
    if (!name) {
      setEditError('Name is required.');
      return;
    }
    if (!Number.isFinite(defaultTarget) || defaultTarget <= 0) {
      setEditError('Target must be > 0.');
      return;
    }
    if (!Number.isFinite(incrementStep) || incrementStep <= 0) {
      setEditError('Step must be > 0.');
      return;
    }
    onUpdateExercise(
      ex.id,
      {
        name: ex.isSteps ? 'Steps' : name,
        unit: ex.isSteps ? 'steps' : unit,
        defaultTarget: Math.round(defaultTarget * 100) / 100,
        incrementStep: Math.round(incrementStep * 100) / 100,
        category: editDraft.category,
        accent: editDraft.accent,
      },
      editDraft.applyToDate
    );
    setEditingId(null);
    setEditDraft(null);
    setEditError('');
  };

  const handleMove = (id: string, delta: -1 | 1) => {
    const ids = reorderable.map((e) => e.id);
    const idx = ids.indexOf(id);
    if (idx < 0) return;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= ids.length) return;
    const copy = [...ids];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    onReorderExercises(stepsEx ? [stepsEx.id, ...copy] : copy);
  };

  const renderEditForm = (ex: ExerciseConfig) => {
    if (!editDraft) return null;
    return (
      <div className="mt-3 space-y-3 border-t border-white/10 pt-3">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Name
            </label>
            <input
              type="text"
              value={editDraft.name}
              disabled={ex.isSteps}
              onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-white/12 bg-black/50 px-3 text-sm text-white focus:border-amber-400/60 focus:outline-none disabled:opacity-50"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Unit
            </label>
            <input
              type="text"
              value={editDraft.unit}
              disabled={ex.isSteps}
              onChange={(e) => setEditDraft({ ...editDraft, unit: e.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-white/12 bg-black/50 px-3 text-sm text-white focus:border-amber-400/60 focus:outline-none disabled:opacity-50"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Daily Target
            </label>
            <input
              type="number"
              min={1}
              step="any"
              value={editDraft.defaultTarget}
              onChange={(e) => setEditDraft({ ...editDraft, defaultTarget: e.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-white/12 bg-black/50 px-3 font-mono-num text-sm text-white focus:border-amber-400/60 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
              Quick Step (+/-)
            </label>
            <input
              type="number"
              min={1}
              step="any"
              value={editDraft.incrementStep}
              onChange={(e) => setEditDraft({ ...editDraft, incrementStep: e.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-white/12 bg-black/50 px-3 font-mono-num text-sm text-white focus:border-amber-400/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {ACCENT_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setEditDraft({ ...editDraft, accent: key })}
                className={`h-5 w-5 rounded-full border transition ${
                  editDraft.accent === key ? 'scale-115 border-white' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
                style={{ backgroundColor: ACCENT_META[key].hex }}
                title={ACCENT_META[key].label}
                aria-label={`Color ${ACCENT_META[key].label}`}
              />
            ))}
          </div>

          <select
            value={editDraft.category}
            onChange={(e) =>
              setEditDraft({ ...editDraft, category: e.target.value as ExerciseCategory })
            }
            className="h-8 rounded-lg border border-white/12 bg-black/50 px-2.5 text-xs text-zinc-200 focus:border-amber-400/60 focus:outline-none"
          >
            {CATEGORY_KEYS.map((c) => (
              <option key={c} value={c} className="bg-[#0d1017]">
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-300">
          <input
            type="checkbox"
            checked={editDraft.applyToDate}
            onChange={(e) => setEditDraft({ ...editDraft, applyToDate: e.target.checked })}
            className="h-3.5 w-3.5 rounded accent-amber-400"
          />
          <span>
            Also update target snapshot for{' '}
            <strong className="text-amber-200">{formatRelativeLabel(selectedDate)}</strong>{' '}
            (past dates remain frozen)
          </span>
        </label>

        {editError && <p className="text-xs text-rose-400">{editError}</p>}

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setEditDraft(null);
            }}
            className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => commitEdit(ex)}
            className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-300 to-emerald-400 px-3.5 py-1.5 text-xs font-bold text-zinc-950 hover:brightness-110"
          >
            <Check className="h-3.5 w-3.5" />
            Save
          </button>
        </div>
      </div>
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Manage Exercises and Targets"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-xl flex-col border-l border-white/10 bg-[#0b0e15]/95 shadow-2xl backdrop-blur-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-6">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-white">
                  Manage Exercises & Targets
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400">
                  100% customizable. Drag rows or use arrows to reorder your daily cards.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:bg-white/10 hover:text-white"
                aria-label="Close drawer"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              {/* Add New Exercise Toggle / Form */}
              <div className="rounded-2xl border border-amber-400/25 bg-amber-400/[0.06] p-4">
                <button
                  type="button"
                  id="btn-toggle-add-exercise"
                  onClick={() => {
                    setShowAddForm((v) => !v);
                    setAddError('');
                  }}
                  className="flex w-full items-center justify-between text-left"
                >
                  <span className="flex items-center gap-2 font-display text-sm font-bold text-amber-200">
                    <Plus className="h-4 w-4" />
                    Add Custom Exercise
                  </span>
                  <span className="text-xs text-amber-200/70">
                    {showAddForm ? 'Hide' : 'Open form'}
                  </span>
                </button>

                <AnimatePresence>
                  {showAddForm && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleAddSubmit}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 space-y-3 border-t border-amber-300/15 pt-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="sm:col-span-2">
                            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                              Exercise Name
                            </label>
                            <input
                              id="input-new-exercise-name"
                              type="text"
                              placeholder="e.g., Kettlebell Swings, Running, Yoga"
                              value={newName}
                              onChange={(e) => {
                                setNewName(e.target.value);
                                setAddError('');
                              }}
                              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-black/50 px-3 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                              Daily Target
                            </label>
                            <input
                              id="input-new-exercise-target"
                              type="number"
                              min={1}
                              step="any"
                              value={newTarget}
                              onChange={(e) => setNewTarget(e.target.value)}
                              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-black/50 px-3 font-mono-num text-sm text-white focus:border-amber-400/60 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                              Quick Increment (+ / -)
                            </label>
                            <input
                              id="input-new-exercise-step"
                              type="number"
                              min={1}
                              step="any"
                              value={newStep}
                              onChange={(e) => setNewStep(e.target.value)}
                              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-black/50 px-3 font-mono-num text-sm text-white focus:border-amber-400/60 focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                              Unit
                            </label>
                            <input
                              id="input-new-exercise-unit"
                              type="text"
                              value={newUnit}
                              onChange={(e) => setNewUnit(e.target.value)}
                              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-black/50 px-3 text-sm text-white focus:border-amber-400/60 focus:outline-none"
                            />
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {UNIT_SUGGESTIONS.slice(0, 6).map((u) => (
                                <button
                                  key={u}
                                  type="button"
                                  onClick={() => setNewUnit(u)}
                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-medium transition ${
                                    newUnit === u
                                      ? 'bg-amber-400/25 text-amber-200'
                                      : 'bg-white/[0.06] text-zinc-400 hover:text-white'
                                  }`}
                                >
                                  {u}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                              Category & Accent
                            </label>
                            <select
                              value={newCategory}
                              onChange={(e) => setNewCategory(e.target.value as ExerciseCategory)}
                              className="mt-1 h-10 w-full rounded-xl border border-white/15 bg-black/50 px-3 text-sm text-white focus:border-amber-400/60 focus:outline-none"
                            >
                              {CATEGORY_KEYS.map((c) => (
                                <option key={c} value={c} className="bg-[#0d1017]">
                                  {CATEGORY_LABELS[c]}
                                </option>
                              ))}
                            </select>
                            <div className="mt-2 flex items-center gap-1.5">
                              {ACCENT_KEYS.map((key) => (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => setNewAccent(key)}
                                  className={`h-5 w-5 rounded-full border transition ${
                                    newAccent === key ? 'scale-115 border-white' : 'border-transparent opacity-55 hover:opacity-100'
                                  }`}
                                  style={{ backgroundColor: ACCENT_META[key].hex }}
                                  aria-label={`Select ${ACCENT_META[key].label}`}
                                />
                              ))}
                            </div>
                          </div>
                        </div>

                        {addError && <p className="text-xs font-medium text-rose-400">{addError}</p>}

                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setShowAddForm(false)}
                            className="rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-white/10"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            id="btn-submit-new-exercise"
                            className="rounded-xl bg-gradient-to-r from-amber-300 to-emerald-400 px-4 py-2 text-xs font-bold text-zinc-950 shadow-[0_0_20px_-6px_rgba(245,185,66,0.6)] hover:brightness-110"
                          >
                            Create Exercise
                          </button>
                        </div>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>

              {/* Pinned Core Steps */}
              {stepsEx && (
                <div>
                  <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Core Metric (Always Active)
                  </p>
                  <div className="rounded-2xl border border-amber-400/20 bg-white/[0.03] p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: ACCENT_META[stepsEx.accent].hex }}
                        />
                        <div>
                          <p className="font-display text-sm font-bold text-white">{stepsEx.name}</p>
                          <p className="text-xs text-zinc-400 tabular-nums">
                            Target: {stepsEx.defaultTarget.toLocaleString()} {stepsEx.unit} • Step: +
                            {stepsEx.incrementStep}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => (editingId === stepsEx.id ? setEditingId(null) : startEdit(stepsEx))}
                        className="rounded-lg border border-white/10 bg-white/[0.04] p-2 text-zinc-300 transition hover:border-amber-400/40 hover:text-amber-200"
                        aria-label="Edit Steps"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {editingId === stepsEx.id && renderEditForm(stepsEx)}
                  </div>
                </div>
              )}

              {/* Reorderable Exercise Lineup */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Active Exercises ({reorderable.length})
                </p>

                <Reorder.Group
                  axis="y"
                  values={reorderable}
                  onReorder={(newOrder) => {
                    onReorderExercises(
                      stepsEx ? [stepsEx.id, ...newOrder.map((x) => x.id)] : newOrder.map((x) => x.id)
                    );
                  }}
                  className="space-y-2.5"
                >
                  {reorderable.map((ex, idx) => {
                    const accent = ACCENT_META[ex.accent];
                    const isEditing = editingId === ex.id;
                    const isConfirmingDelete = confirmDeleteId === ex.id;

                    return (
                      <Reorder.Item
                        key={ex.id}
                        value={ex}
                        dragListener={!isEditing}
                        className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5 transition-colors hover:border-white/15"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="cursor-grab text-zinc-600 transition hover:text-zinc-300 active:cursor-grabbing"
                              title="Drag to reorder"
                            >
                              <GripVertical className="h-4 w-4" />
                            </span>
                            <span
                              className="h-2.5 w-2.5 shrink-0 rounded-full"
                              style={{ backgroundColor: accent.hex }}
                            />
                            <div className="min-w-0">
                              <p className="truncate font-display text-sm font-bold text-white">
                                {ex.name}
                              </p>
                              <p className="truncate text-xs text-zinc-400 tabular-nums">
                                {ex.defaultTarget.toLocaleString()} {ex.unit} • +{ex.incrementStep}{' '}
                                • {CATEGORY_LABELS[ex.category]}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMove(ex.id, -1)}
                              disabled={idx === 0}
                              className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
                              aria-label={`Move ${ex.name} up`}
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(ex.id, 1)}
                              disabled={idx === reorderable.length - 1}
                              className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/10 hover:text-white disabled:opacity-25"
                              aria-label={`Move ${ex.name} down`}
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => (isEditing ? setEditingId(null) : startEdit(ex))}
                              className={`rounded-lg p-1.5 transition ${
                                isEditing
                                  ? 'bg-amber-400/20 text-amber-200'
                                  : 'text-zinc-400 hover:bg-white/10 hover:text-white'
                              }`}
                              aria-label={`Edit ${ex.name}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setConfirmDeleteId(isConfirmingDelete ? null : ex.id);
                              }}
                              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-rose-500/15 hover:text-rose-300"
                              aria-label={`Delete ${ex.name}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {isConfirmingDelete && (
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs">
                            <span className="text-rose-200">
                              Remove <strong>{ex.name}</strong>? Past chart data stays preserved.
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="rounded-md px-2 py-1 text-zinc-300 hover:bg-white/10"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteExercise(ex.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="rounded-md bg-rose-500 px-2.5 py-1 font-bold text-white hover:bg-rose-400"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        )}

                        {isEditing && renderEditForm(ex)}
                      </Reorder.Item>
                    );
                  })}
                </Reorder.Group>
              </div>

              {/* Archived Exercises */}
              {archivedExercises.length > 0 && (
                <div className="border-t border-white/[0.08] pt-4">
                  <button
                    type="button"
                    onClick={() => setShowArchived((v) => !v)}
                    className="flex w-full items-center justify-between text-xs font-semibold text-zinc-400 hover:text-zinc-200"
                  >
                    <span className="flex items-center gap-1.5">
                      <Archive className="h-3.5 w-3.5" />
                      Archived Exercises ({archivedExercises.length})
                    </span>
                    <span>{showArchived ? 'Hide' : 'Show'}</span>
                  </button>
                  {showArchived && (
                    <div className="mt-3 space-y-2">
                      {archivedExercises.map((ex) => (
                        <div
                          key={ex.id}
                          className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-zinc-300">{ex.name}</p>
                            <p className="text-zinc-500">
                              Archived {ex.archivedAt ?? ''} • History preserved in charts
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onRestoreExercise(ex.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 font-semibold text-emerald-200 hover:bg-emerald-400/20"
                            >
                              <RotateCcw className="h-3 w-3" />
                              Restore
                            </button>
                            <button
                              type="button"
                              onClick={() => onPurgeArchivedExercise(ex.id)}
                              className="rounded-lg border border-rose-400/20 p-1.5 text-rose-300 hover:bg-rose-500/15"
                              title="Permanently delete"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
