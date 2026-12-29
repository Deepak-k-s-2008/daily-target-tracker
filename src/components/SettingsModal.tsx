import { useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Database,
  Download,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  celebrationsEnabled: boolean;
  onToggleCelebrations: (enabled: boolean) => void;
  onSeedSampleData: () => void;
  onExportJson: () => void;
  onImportJsonFile: (file: File) => void;
  onRequestClearAllLogs: () => void;
  onRequestResetDefaults: () => void;
  statsSummary: {
    exerciseCount: number;
    loggedDays: number;
  };
}

export function SettingsModal({
  open,
  onClose,
  celebrationsEnabled,
  onToggleCelebrations,
  onSeedSampleData,
  onExportJson,
  onImportJsonFile,
  onRequestClearAllLogs,
  onRequestResetDefaults,
  statsSummary,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Settings and Data Controls"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-lg rounded-3xl p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Settings & Data Controls
                </h2>
                <p className="mt-0.5 text-xs text-zinc-400 tabular-nums">
                  Local-first storage • {statsSummary.exerciseCount} exercises •{' '}
                  {statsSummary.loggedDays} days saved in browser
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
                aria-label="Close settings"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {/* Celebrations Preference */}
              <div className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <Sparkles className="h-4.5 w-4.5 text-amber-300" />
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Celebration Effects
                    </p>
                    <p className="text-xs text-zinc-400">
                      Gold spark bursts & 100% day confetti shower.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleCelebrations(!celebrationsEnabled)}
                  className={`relative h-6 w-11 rounded-full transition ${
                    celebrationsEnabled ? 'bg-emerald-500' : 'bg-zinc-700'
                  }`}
                  role="switch"
                  aria-checked={celebrationsEnabled}
                  aria-label="Toggle celebration effects"
                >
                  <span
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      celebrationsEnabled ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Sample Data & Backup */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  Data & Portability
                </p>

                <button
                  type="button"
                  id="btn-seed-sample-data"
                  onClick={() => {
                    onSeedSampleData();
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-left transition hover:bg-amber-400/18"
                >
                  <div className="flex items-center gap-3">
                    <Database className="h-4.5 w-4.5 text-amber-300" />
                    <div>
                      <p className="text-sm font-semibold text-amber-100">
                        Seed sample 30-day data
                      </p>
                      <p className="text-xs text-amber-200/70">
                        Populates realistic streaks, PRs & heatmap history.
                      </p>
                    </div>
                  </div>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    id="btn-export-json"
                    onClick={onExportJson}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-zinc-100 transition hover:border-emerald-400/40 hover:bg-emerald-400/10"
                  >
                    <Download className="h-4 w-4 text-emerald-300" />
                    Export JSON
                  </button>

                  <button
                    type="button"
                    id="btn-import-json"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-zinc-100 transition hover:border-amber-400/40 hover:bg-amber-400/10"
                  >
                    <Upload className="h-4 w-4 text-amber-300" />
                    Import JSON
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        onImportJsonFile(file);
                        onClose();
                      }
                      e.target.value = '';
                    }}
                  />
                </div>
              </div>

              {/* Danger Zone */}
              <div className="space-y-2.5 border-t border-white/[0.08] pt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-400/80">
                  Reset Controls
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    id="btn-clear-all-logs"
                    onClick={() => {
                      onClose();
                      onRequestClearAllLogs();
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-2xl border border-rose-400/25 bg-rose-500/[0.07] px-3 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Clear all logs
                  </button>
                  <button
                    type="button"
                    id="btn-reset-defaults"
                    onClick={() => {
                      onClose();
                      onRequestResetDefaults();
                    }}
                    className="flex items-center justify-center gap-1.5 rounded-2xl border border-rose-400/25 bg-rose-500/[0.07] px-3 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/15"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset to defaults
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
