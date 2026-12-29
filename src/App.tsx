import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { BarChart3, Plus, Sparkles } from 'lucide-react';
import type { AppState, ExerciseConfig, ToastMessage } from './types';
import { addDays, formatRelativeLabel, getTodayKey } from './utils/dates';
import { createInitialState, generateSampleLogs } from './utils/defaults';
import {
  computeDaySummary,
  computePersonalRecords,
  getSortedActiveExercises,
} from './utils/stats';
import {
  exportStateAsJson,
  loadState,
  normalizeAppState,
  saveState,
} from './utils/storage';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { Navbar } from './components/Navbar';
import { HeroPowerRing } from './components/HeroPowerRing';
import { DailyTargetCard } from './components/DailyTargetCard';
import { FullDayConfetti } from './components/CelebrationEffects';
import { FocusOverlay } from './components/FocusOverlay';
import { AnalyticsSection } from './components/AnalyticsSection';
import { ActivityHeatmap } from './components/ActivityHeatmap';
import { PersonalRecords } from './components/PersonalRecords';
import { ManageExercisesDrawer } from './components/ManageExercisesDrawer';
import { SettingsModal } from './components/SettingsModal';
import { InstallAppModal } from './components/InstallAppModal';
import { ConfirmModal } from './components/ConfirmModal';
import { ToastContainer } from './components/Toast';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayKey());
  const [activeView, setActiveView] = useState<'today' | 'analytics'>('today');
  const [focusExerciseId, setFocusExerciseId] = useState<string | null>(null);
  const [manageOpen, setManageOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    );
  });
  const [fullDayBurstKey, setFullDayBurstKey] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  }>({
    open: false,
    title: '',
    description: '',
    confirmLabel: 'Confirm',
    onConfirm: () => {},
  });

  // Persist every state update to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Listen for native PWA install prompt & installed events
  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleNativeInstall = useCallback(async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }, [deferredPrompt]);

  const pushToast = useCallback(
    (
      message: string,
      type: ToastMessage['type'] = 'info',
      action?: { label: string; onAction: () => void }
    ) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [
        ...prev.slice(-3),
        {
          id,
          message,
          type,
          actionLabel: action?.label,
          onAction: action?.onAction,
        },
      ]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const daySummary = useMemo(
    () =>
      computeDaySummary(state, selectedDate, {
        includeArchivedIfLogged: selectedDate < getTodayKey(),
      }),
    [state, selectedDate]
  );

  // Reset scroll position when switching top-level views so user never lands below content
  const handleChangeView = useCallback((view: 'today' | 'analytics') => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const records = useMemo(() => computePersonalRecords(state), [state]);

  const activeExercises = useMemo(
    () => getSortedActiveExercises(state.exercises),
    [state.exercises]
  );

  const archivedExercises = useMemo(
    () => state.exercises.filter((e) => e.archived),
    [state.exercises]
  );

  const focusItem = useMemo(() => {
    if (!focusExerciseId) return null;
    return daySummary.items.find((i) => i.exercise.id === focusExerciseId) ?? null;
  }, [daySummary.items, focusExerciseId]);

  // Track crossing to 100% ALL DONE on the current date to fire dramatic celebration
  const prevAllDoneRef = useRef<{ date: string; allDone: boolean }>({
    date: selectedDate,
    allDone: daySummary.allDone,
  });

  useEffect(() => {
    const prev = prevAllDoneRef.current;
    if (prev.date !== selectedDate) {
      prevAllDoneRef.current = { date: selectedDate, allDone: daySummary.allDone };
      return;
    }
    if (!prev.allDone && daySummary.allDone && daySummary.hasAnyActivity && state.preferences.celebrationsEnabled) {
      setFullDayBurstKey((k) => k + 1);
      pushToast('ALL DAILY TARGETS CRUSHED — 100% locked in!', 'gold');
    }
    prevAllDoneRef.current = { date: selectedDate, allDone: daySummary.allDone };
  }, [selectedDate, daySummary.allDone, daySummary.hasAnyActivity, state.preferences.celebrationsEnabled, pushToast]);

  // Logging handlers (snapshot-aware!)
  const updateCompleted = useCallback(
    (exerciseId: string, nextValue: number) => {
      const safeVal = Math.max(0, Number.isFinite(nextValue) ? nextValue : 0);
      setState((prev) => {
        const ex = prev.exercises.find((e) => e.id === exerciseId);
        if (!ex) return prev;
        const existingDay = prev.logs[selectedDate] ?? {
          date: selectedDate,
          entries: {},
        };
        const existingEntry = existingDay.entries[exerciseId];
        const targetSnapshot =
          existingEntry?.targetSnapshot && existingEntry.targetSnapshot > 0
            ? existingEntry.targetSnapshot
            : ex.defaultTarget;

        return {
          ...prev,
          logs: {
            ...prev.logs,
            [selectedDate]: {
              ...existingDay,
              entries: {
                ...existingDay.entries,
                [exerciseId]: {
                  completed: safeVal,
                  targetSnapshot,
                  unitSnapshot: ex.unit,
                  updatedAt: new Date().toISOString(),
                },
              },
            },
          },
        };
      });
    },
    [selectedDate]
  );

  const addCompletedAmount = useCallback(
    (exerciseId: string, amountToAdd: number) => {
      if (amountToAdd <= 0) return;
      const ex = state.exercises.find((e) => e.id === exerciseId);
      const current = state.logs[selectedDate]?.entries[exerciseId]?.completed ?? 0;
      const next = Math.round((current + amountToAdd) * 100) / 100;
      updateCompleted(exerciseId, next);
      if (ex) {
        pushToast(
          `Logged +${amountToAdd.toLocaleString()} ${ex.unit} of ${ex.name}`,
          'success'
        );
      }
    },
    [state.exercises, state.logs, selectedDate, updateCompleted, pushToast]
  );

  const updateInlineTarget = useCallback(
    (exerciseId: string, nextTarget: number) => {
      if (!Number.isFinite(nextTarget) || nextTarget <= 0) return;
      setState((prev) => {
        const ex = prev.exercises.find((e) => e.id === exerciseId);
        if (!ex) return prev;
        const existingDay = prev.logs[selectedDate] ?? {
          date: selectedDate,
          entries: {},
        };
        const existingEntry = existingDay.entries[exerciseId];
        return {
          ...prev,
          logs: {
            ...prev.logs,
            [selectedDate]: {
              ...existingDay,
              entries: {
                ...existingDay.entries,
                [exerciseId]: {
                  completed: existingEntry?.completed ?? 0,
                  targetSnapshot: nextTarget,
                  unitSnapshot: ex.unit,
                  updatedAt: new Date().toISOString(),
                },
              },
            },
          },
        };
      });
      pushToast(
        `Updated target for ${formatRelativeLabel(selectedDate)} only`,
        'info'
      );
    },
    [selectedDate, pushToast]
  );

  const resetEntry = useCallback(
    (exerciseId: string) => {
      const prevEntry = state.logs[selectedDate]?.entries[exerciseId];
      const ex = state.exercises.find((e) => e.id === exerciseId);
      if (!prevEntry || prevEntry.completed === 0) return;
      updateCompleted(exerciseId, 0);
      pushToast(
        `Cleared ${ex?.name ?? 'entry'} for ${formatRelativeLabel(selectedDate)}`,
        'info',
        {
          label: 'Undo',
          onAction: () => updateCompleted(exerciseId, prevEntry.completed),
        }
      );
    },
    [state.logs, state.exercises, selectedDate, updateCompleted, pushToast]
  );

  const handleClearDay = useCallback(() => {
    const snapshot = state.logs[selectedDate];
    if (!snapshot) return;
    setConfirmState({
      open: true,
      title: `Clear ${formatRelativeLabel(selectedDate)}'s log?`,
      description:
        'This resets every logged value for the selected date back to 0. Your targets and other dates remain untouched.',
      confirmLabel: 'Clear Day',
      onConfirm: () => {
        setState((prev) => {
          const day = prev.logs[selectedDate];
          if (!day) return prev;
          const clearedEntries = Object.fromEntries(
            Object.entries(day.entries).map(([k, v]) => [
              k,
              { ...v, completed: 0, updatedAt: new Date().toISOString() },
            ])
          );
          return {
            ...prev,
            logs: {
              ...prev.logs,
              [selectedDate]: { ...day, entries: clearedEntries },
            },
          };
        });
        pushToast(`Cleared all logs for ${formatRelativeLabel(selectedDate)}`, 'info', {
          label: 'Undo',
          onAction: () => {
            setState((prev) => ({
              ...prev,
              logs: { ...prev.logs, [selectedDate]: snapshot },
            }));
          },
        });
      },
    });
  }, [selectedDate, state.logs, pushToast]);

  // Exercise CRUD
  const handleAddExercise = useCallback(
    (payload: Omit<ExerciseConfig, 'id' | 'order' | 'createdAt'>) => {
      const slug = payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'exercise';
      const id = `${slug}-${Date.now().toString(36).slice(-4)}`;
      setState((prev) => {
        const maxOrder = prev.exercises.reduce((m, e) => Math.max(m, e.order), 0);
        const newEx: ExerciseConfig = {
          ...payload,
          id,
          order: maxOrder + 1,
          createdAt: getTodayKey(),
        };
        return {
          ...prev,
          exercises: [...prev.exercises, newEx],
        };
      });
      pushToast(`Added "${payload.name}" to your daily targets`, 'success');
    },
    [pushToast]
  );

  const handleUpdateExercise = useCallback(
    (
      id: string,
      updates: Partial<ExerciseConfig>,
      applyTargetToSelectedDate: boolean
    ) => {
      setState((prev) => {
        const nextExercises = prev.exercises.map((ex) =>
          ex.id === id ? { ...ex, ...updates } : ex
        );
        let nextLogs = prev.logs;
        if (applyTargetToSelectedDate && typeof updates.defaultTarget === 'number') {
          const day = prev.logs[selectedDate] ?? { date: selectedDate, entries: {} };
          const entry = day.entries[id];
          nextLogs = {
            ...prev.logs,
            [selectedDate]: {
              ...day,
              entries: {
                ...day.entries,
                [id]: {
                  completed: entry?.completed ?? 0,
                  targetSnapshot: updates.defaultTarget,
                  unitSnapshot: updates.unit ?? entry?.unitSnapshot,
                  updatedAt: new Date().toISOString(),
                },
              },
            },
          };
        }
        return {
          ...prev,
          exercises: nextExercises,
          logs: nextLogs,
        };
      });
      pushToast('Exercise updated successfully', 'success');
    },
    [selectedDate, pushToast]
  );

  const handleDeleteExercise = useCallback(
    (id: string) => {
      setState((prev) => {
        const hasHistory = Object.values(prev.logs).some((day) => {
          const entry = day.entries[id];
          return entry && entry.completed > 0;
        });
        const nextExercises = hasHistory
          ? prev.exercises.map((ex) =>
              ex.id === id ? { ...ex, archived: true, archivedAt: getTodayKey() } : ex
            )
          : prev.exercises.filter((ex) => ex.id !== id);
        return { ...prev, exercises: nextExercises };
      });
      pushToast('Removed exercise (historical data safely preserved)', 'info');
    },
    [pushToast]
  );

  const handleRestoreExercise = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        exercises: prev.exercises.map((ex) =>
          ex.id === id ? { ...ex, archived: false, archivedAt: undefined } : ex
        ),
      }));
      pushToast('Exercise restored to active lineup', 'success');
    },
    [pushToast]
  );

  const handlePurgeArchived = useCallback(
    (id: string) => {
      setConfirmState({
        open: true,
        title: 'Permanently delete archived exercise?',
        description:
          'This removes the exercise and its historical records permanently from charts and logs.',
        confirmLabel: 'Delete Permanently',
        onConfirm: () => {
          setState((prev) => {
            const nextLogs = Object.fromEntries(
              Object.entries(prev.logs).map(([dk, day]) => {
                const { [id]: _, ...rest } = day.entries;
                return [dk, { ...day, entries: rest }];
              })
            );
            return {
              ...prev,
              exercises: prev.exercises.filter((ex) => ex.id !== id),
              logs: nextLogs,
            };
          });
          pushToast('Archived exercise permanently deleted', 'info');
        },
      });
    },
    [pushToast]
  );

  const handleReorderExercises = useCallback((orderedIds: string[]) => {
    setState((prev) => {
      const orderMap = new Map(orderedIds.map((id, i) => [id, i]));
      return {
        ...prev,
        exercises: prev.exercises.map((ex) => {
          const nextOrder = orderMap.get(ex.id);
          return nextOrder !== undefined ? { ...ex, order: nextOrder } : ex;
        }),
      };
    });
  }, []);

  // Settings Actions
  const handleSeedSampleData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      logs: generateSampleLogs(prev.exercises, prev.logs, 90),
    }));
    pushToast(
      'Seeded 90 days of sample fitness history, streaks & PRs!',
      'gold'
    );
  }, [pushToast]);

  const handleExportJson = useCallback(() => {
    exportStateAsJson(state);
    pushToast('Exported JSON backup', 'success');
  }, [state, pushToast]);

  const handleImportJsonFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const normalized = normalizeAppState(parsed);
          if (!normalized) {
            pushToast('Invalid backup file format.', 'warning');
            return;
          }
          setState(normalized);
          pushToast('Successfully imported backup data!', 'success');
        } catch {
          pushToast('Could not parse JSON file.', 'warning');
        }
      };
      reader.readAsText(file);
    },
    [pushToast]
  );

  const handleRequestClearAllLogs = useCallback(() => {
    setConfirmState({
      open: true,
      title: 'Clear all historical logs?',
      description:
        'Every daily entry across all dates will be wiped. Your custom exercises and target configurations will remain intact.',
      confirmLabel: 'Clear All Logs',
      onConfirm: () => {
        setState((prev) => ({ ...prev, logs: {} }));
        pushToast('All logs cleared', 'info');
      },
    });
  }, [pushToast]);

  const handleRequestResetDefaults = useCallback(() => {
    setConfirmState({
      open: true,
      title: 'Reset everything to factory defaults?',
      description:
        'This restores Steps + the 10 starter exercises and clears all custom logs from browser storage.',
      confirmLabel: 'Reset App',
      onConfirm: () => {
        const fresh = createInitialState();
        setState(fresh);
        setSelectedDate(getTodayKey());
        pushToast('App reset to default configuration', 'info');
      },
    });
  }, [pushToast]);

  const stepsItem = daySummary.stepsItem;
  const exerciseItems = daySummary.items.filter((i) => !i.exercise.isSteps);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen text-zinc-100">
        <AmbientBackdrop />
        <FullDayConfetti triggerKey={fullDayBurstKey} />

        <Navbar
          selectedDate={selectedDate}
          onChangeDate={setSelectedDate}
          onShiftDate={(delta) => setSelectedDate((d) => addDays(d, delta))}
          onGoToday={() => setSelectedDate(getTodayKey())}
          currentStreak={records.currentStreak}
          activeView={activeView}
          onChangeView={handleChangeView}
          onOpenManage={() => setManageOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="mx-auto max-w-7xl space-y-7 px-4 pb-20 pt-6 sm:px-6 sm:pt-8">
          <AnimatePresence mode="wait">
            {activeView === 'today' ? (
              <motion.div
                key="view-today"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-7"
              >
                <HeroPowerRing
                  summary={daySummary}
                  currentStreak={records.currentStreak}
                  longestStreak={records.longestStreak}
                  onOpenManage={() => setManageOpen(true)}
                  onClearDay={handleClearDay}
                  onFocusSteps={() => stepsItem && setFocusExerciseId(stepsItem.exercise.id)}
                  onQuickAddSteps={() =>
                    stepsItem &&
                    addCompletedAmount(stepsItem.exercise.id, stepsItem.exercise.incrementStep)
                  }
                />

                {/* Daily Targets Grid */}
                <section aria-label="Daily targets">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                        Daily Lineup
                      </h2>
                      <p className="text-xs text-zinc-400">
                        Click any target number to edit inline, or click the ring for live Focus Mode.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {Object.keys(state.logs).length === 0 && (
                        <button
                          type="button"
                          onClick={handleSeedSampleData}
                          className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/20"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Load 30-Day Sample
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setManageOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3.5 py-1.5 text-xs font-semibold text-zinc-200 transition hover:border-amber-400/40 hover:text-amber-200"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add Exercise
                      </button>
                    </div>
                  </div>

                  {/* Steps featured card + responsive grid of exercises */}
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <AnimatePresence mode="popLayout">
                      {stepsItem && (
                        <div className="sm:col-span-2 xl:col-span-1">
                          <DailyTargetCard
                            key={`${selectedDate}-${stepsItem.exercise.id}`}
                            item={stepsItem}
                            index={0}
                            featured
                            celebrationsEnabled={state.preferences.celebrationsEnabled}
                            onUpdateCompleted={updateCompleted}
                            onUpdateInlineTarget={updateInlineTarget}
                            onResetEntry={resetEntry}
                            onOpenFocus={(id) => setFocusExerciseId(id)}
                          />
                        </div>
                      )}
                      {exerciseItems.map((item, idx) => (
                        <DailyTargetCard
                          key={`${selectedDate}-${item.exercise.id}`}
                          item={item}
                          index={idx + 1}
                          celebrationsEnabled={state.preferences.celebrationsEnabled}
                          onUpdateCompleted={updateCompleted}
                          onUpdateInlineTarget={updateInlineTarget}
                          onResetEntry={resetEntry}
                          onOpenFocus={(id) => setFocusExerciseId(id)}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </section>

                {/* Quick Preview Teaser to Insights */}
                <section className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
                  <div>
                    <p className="font-display text-lg font-bold text-white">
                      Explore Weekly/Monthly Graphs, Heatmap & Records
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      See your 16-week consistency grid, target-vs-actual trends, and unlockable badges.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleChangeView('analytics')}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-emerald-400 px-4 py-2.5 text-xs font-bold text-zinc-950 shadow-[0_0_24px_-6px_rgba(245,185,66,0.5)] transition hover:brightness-110"
                  >
                    <BarChart3 className="h-4 w-4" />
                    Open Insights & Records
                  </button>
                </section>
              </motion.div>
            ) : (
              <motion.div
                key="view-analytics"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-7"
              >
                <AnalyticsSection
                  state={state}
                  endDateKey={selectedDate}
                  onSeedSampleData={handleSeedSampleData}
                />
                <ActivityHeatmap
                  state={state}
                  selectedDate={selectedDate}
                  onSelectDate={(dk) => {
                    setSelectedDate(dk);
                    handleChangeView('today');
                  }}
                />
                <PersonalRecords records={records} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Full-screen Focus Timer Mode */}
        <FocusOverlay
          item={focusItem}
          selectedDate={selectedDate}
          onClose={() => setFocusExerciseId(null)}
          onLogAmount={addCompletedAmount}
        />

        {/* Manage Exercises & Targets Slide-Over Drawer */}
        <ManageExercisesDrawer
          open={manageOpen}
          onClose={() => setManageOpen(false)}
          selectedDate={selectedDate}
          activeExercises={activeExercises}
          archivedExercises={archivedExercises}
          onAddExercise={handleAddExercise}
          onUpdateExercise={handleUpdateExercise}
          onDeleteExercise={handleDeleteExercise}
          onRestoreExercise={handleRestoreExercise}
          onPurgeArchivedExercise={handlePurgeArchived}
          onReorderExercises={handleReorderExercises}
        />

        {/* Settings & Data Controls Modal */}
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          celebrationsEnabled={state.preferences.celebrationsEnabled}
          onToggleCelebrations={(enabled) =>
            setState((prev) => ({
              ...prev,
              preferences: { ...prev.preferences, celebrationsEnabled: enabled },
            }))
          }
          onSeedSampleData={handleSeedSampleData}
          onExportJson={handleExportJson}
          onImportJsonFile={handleImportJsonFile}
          onRequestClearAllLogs={handleRequestClearAllLogs}
          onRequestResetDefaults={handleRequestResetDefaults}
          statsSummary={{
            exerciseCount: activeExercises.length,
            loggedDays: Object.keys(state.logs).length,
          }}
        />

        <InstallAppModal
          open={installOpen}
          onClose={() => setInstallOpen(false)}
          canPromptNative={Boolean(deferredPrompt)}
          isStandalone={isStandalone}
          onTriggerNativeInstall={handleNativeInstall}
        />

        <ConfirmModal
          open={confirmState.open}
          title={confirmState.title}
          description={confirmState.description}
          confirmLabel={confirmState.confirmLabel}
          onConfirm={confirmState.onConfirm}
          onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
        />

        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}

export default App;
