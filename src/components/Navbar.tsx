import { motion } from 'framer-motion';
import {
  BarChart3,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Download,
  Flame,
  Settings,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { formatRelativeLabel, formatShortDate, isTodayKey } from '../utils/dates';

interface NavbarProps {
  selectedDate: string;
  onChangeDate: (dateKey: string) => void;
  onShiftDate: (delta: number) => void;
  onGoToday: () => void;
  currentStreak: number;
  activeView: 'today' | 'analytics';
  onChangeView: (view: 'today' | 'analytics') => void;
  onOpenManage: () => void;
  onOpenSettings: () => void;
  showInstallButton?: boolean;
  onOpenInstall?: () => void;
}

export function Navbar({
  selectedDate,
  onChangeDate,
  onShiftDate,
  onGoToday,
  currentStreak,
  activeView,
  onChangeView,
  onOpenManage,
  onOpenSettings,
  showInstallButton = false,
  onOpenInstall,
}: NavbarProps) {
  const isToday = isTodayKey(selectedDate);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#06070a]/75 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-amber-400/35 bg-gradient-to-br from-amber-400/20 via-amber-500/10 to-emerald-500/15 shadow-[0_0_24px_-6px_rgba(245,185,66,0.45)]">
            <Zap className="h-4.5 w-4.5 text-amber-300" strokeWidth={2.4} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
                Daily Target Tracker
              </span>
              {currentStreak > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                  <Flame className="flame-glow h-3 w-3 text-amber-400" fill="currentColor" />
                  <span className="tabular-nums">{currentStreak}d</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center: Date Switcher */}
        <div className="order-3 flex w-full items-center justify-center gap-2 sm:order-2 sm:w-auto">
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <motion.button
              type="button"
              id="btn-date-prev"
              whileTap={{ scale: 0.9 }}
              onClick={() => onShiftDate(-1)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Previous day"
              title="Previous day"
            >
              <ChevronLeft className="h-4 w-4" />
            </motion.button>

            <label className="relative flex cursor-pointer items-center gap-2 rounded-full px-3 py-1 text-xs font-medium text-zinc-100 transition hover:bg-white/[0.06] sm:text-sm">
              <Calendar className="h-3.5 w-3.5 text-amber-300" />
              <span className="font-display font-semibold tracking-tight">
                {formatRelativeLabel(selectedDate)}
              </span>
              <span className="hidden text-xs text-zinc-400 md:inline">
                {formatShortDate(selectedDate)}
              </span>
              <input
                id="input-date-picker"
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) onChangeDate(e.target.value);
                }}
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                aria-label="Select date"
              />
            </label>

            <motion.button
              type="button"
              id="btn-date-next"
              whileTap={{ scale: 0.9 }}
              onClick={() => onShiftDate(1)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Next day"
              title="Next day"
            >
              <ChevronRight className="h-4 w-4" />
            </motion.button>
          </div>

          {!isToday && (
            <motion.button
              type="button"
              id="btn-go-today"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.94 }}
              onClick={onGoToday}
              className="rounded-full border border-amber-400/35 bg-amber-400/12 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-400/20"
            >
              Today
            </motion.button>
          )}
        </div>

        {/* Right: Actions */}
        <div className="order-2 flex items-center gap-1.5 sm:order-3 sm:gap-2">
          <div className="flex items-center rounded-full border border-white/10 bg-white/[0.04] p-0.5">
            {(['today', 'analytics'] as const).map((tab) => {
              const active = activeView === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  id={`btn-nav-${tab}`}
                  onClick={() => onChangeView(tab)}
                  className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    active ? 'text-zinc-950' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-view-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-300 to-emerald-300 shadow-[0_0_20px_-4px_rgba(245,185,66,0.5)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1">
                    {tab === 'analytics' && <BarChart3 className="h-3.5 w-3.5" />}
                    {tab === 'today' ? 'Targets' : 'Insights'}
                  </span>
                </button>
              );
            })}
          </div>

          {showInstallButton && onOpenInstall && (
            <motion.button
              type="button"
              id="btn-install-app"
              whileTap={{ scale: 0.94 }}
              onClick={onOpenInstall}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/12 px-3 text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/55 hover:bg-emerald-400/20"
              title="Install Daily Target Tracker App"
            >
              <Download className="h-3.5 w-3.5 text-emerald-300" />
              <span className="hidden md:inline">Install</span>
            </motion.button>
          )}

          <motion.button
            type="button"
            id="btn-manage-exercises"
            whileTap={{ scale: 0.94 }}
            onClick={onOpenManage}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-3 text-xs font-semibold text-zinc-100 transition hover:border-amber-400/40 hover:bg-white/[0.1]"
            title="Manage Exercises & Targets"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden lg:inline">Manage</span>
          </motion.button>

          <motion.button
            type="button"
            id="btn-open-settings"
            whileTap={{ scale: 0.92 }}
            onClick={onOpenSettings}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 transition hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
            aria-label="Settings and data controls"
            title="Settings & Data"
          >
            <Settings className="h-4 w-4" />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
