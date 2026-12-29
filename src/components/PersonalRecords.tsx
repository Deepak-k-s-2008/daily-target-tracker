import { motion } from 'framer-motion';
import {
  Award,
  Crown,
  Flame,
  Footprints,
  Lock,
  Mountain,
  Rocket,
  Shield,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import type { MilestoneBadge, PersonalRecordsData } from '../types';
import { formatShortDate } from '../utils/dates';
import { ACCENT_META } from '../utils/defaults';

interface PersonalRecordsProps {
  records: PersonalRecordsData;
}

function BadgeIcon({ name, className }: { name: string; className?: string }) {
  switch (name) {
    case 'zap':
      return <Zap className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'footprints':
      return <Footprints className={className} />;
    case 'mountain':
      return <Mountain className={className} />;
    case 'rocket':
      return <Rocket className={className} />;
    default:
      return <Award className={className} />;
  }
}

export function PersonalRecords({ records }: PersonalRecordsProps) {
  const unlockedCount = records.badges.filter((b) => b.unlocked).length;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-5"
    >
      {/* Headline Personal Bests */}
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300/90">
              <Trophy className="h-3.5 w-3.5" />
              <span>Hall of Records</span>
            </div>
            <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-white">
              Personal Bests & All-Time PRs
            </h3>
          </div>
          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/12 px-3 py-1 text-xs font-semibold text-emerald-200 tabular-nums">
            {records.totalDaysLogged} active days logged
          </span>
        </div>

        <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-amber-400/25 bg-gradient-to-br from-amber-500/12 to-transparent p-4">
            <div className="flex items-center justify-between text-amber-300">
              <span className="text-[11px] font-semibold uppercase tracking-wider">
                Highest Steps Day
              </span>
              <Footprints className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
              {records.highestSteps.value.toLocaleString()}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">
              {records.highestSteps.date ? formatShortDate(records.highestSteps.date) : 'No logs yet'}
            </p>
          </div>

          <div className="rounded-2xl border border-amber-400/20 bg-gradient-to-br from-orange-500/10 to-transparent p-4">
            <div className="flex items-center justify-between text-orange-300">
              <span className="text-[11px] font-semibold uppercase tracking-wider">
                Longest Streak
              </span>
              <Flame className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
              {records.longestStreak} {records.longestStreak === 1 ? 'day' : 'days'}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">
              Current: {records.currentStreak} {records.currentStreak === 1 ? 'day' : 'days'}
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-400/25 bg-gradient-to-br from-emerald-500/12 to-transparent p-4">
            <div className="flex items-center justify-between text-emerald-300">
              <span className="text-[11px] font-semibold uppercase tracking-wider">
                Most Targets Hit
              </span>
              <Target className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
              {records.mostTargetsHit.count}
              {records.mostTargetsHit.total > 0 && (
                <span className="text-base font-medium text-zinc-400">
                  {' '}
                  / {records.mostTargetsHit.total}
                </span>
              )}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">
              {records.mostTargetsHit.date ? formatShortDate(records.mostTargetsHit.date) : 'No logs yet'}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
            <div className="flex items-center justify-between text-amber-200">
              <span className="text-[11px] font-semibold uppercase tracking-wider">
                Perfect 100% Days
              </span>
              <Crown className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-white tabular-nums">
              {records.perfectDays}
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">
              {records.totalDaysLogged > 0
                ? `${Math.round((records.perfectDays / records.totalDaysLogged) * 100)}% of logged days`
                : 'Complete all targets to earn'}
            </p>
          </div>
        </div>

        {/* Top Exercise PR Chips */}
        {records.bestExercisePRs.length > 0 && (
          <div className="mt-5 border-t border-white/[0.07] pt-4">
            <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
              Top Exercise Single-Day Peaks
            </p>
            <div className="flex flex-wrap gap-2">
              {records.bestExercisePRs.map((pr) => {
                const accent = ACCENT_META[pr.accent];
                return (
                  <div
                    key={pr.id}
                    className={`inline-flex items-center gap-2 rounded-full border ${accent.border} ${accent.bg} px-3 py-1.5 text-xs`}
                  >
                    <span className="font-semibold text-white">{pr.name}</span>
                    <span className={`font-mono-num font-bold ${accent.text}`}>
                      {pr.value.toLocaleString()} {pr.unit}
                    </span>
                    <span className="text-zinc-400">{formatShortDate(pr.date)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Unlockable Milestone Badges */}
      <div className="glass-card rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-300/90">
              <Award className="h-3.5 w-3.5" />
              <span>Milestones</span>
            </div>
            <h3 className="mt-1 font-display text-xl font-bold tracking-tight text-white">
              Unlockable Athletic Badges
            </h3>
          </div>
          <span className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-semibold text-zinc-200 tabular-nums">
            {unlockedCount} / {records.badges.length} Unlocked
          </span>
        </div>

        <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {records.badges.map((badge: MilestoneBadge) => {
            const accent = ACCENT_META[badge.accent];
            return (
              <div
                key={badge.id}
                className={`relative overflow-hidden rounded-2xl border p-4 transition ${
                  badge.unlocked
                    ? `${accent.border} bg-gradient-to-br from-white/[0.07] via-black/30 to-black/50 shadow-[0_0_24px_-12px_rgba(245,185,66,0.45)]`
                    : 'border-white/[0.06] bg-white/[0.02] opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                      badge.unlocked
                        ? `${accent.border} ${accent.bg} ${accent.text}`
                        : 'border-white/10 bg-white/[0.04] text-zinc-500'
                    }`}
                  >
                    <BadgeIcon name={badge.icon} className="h-5 w-5" />
                  </div>
                  {badge.unlocked ? (
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                      Unlocked
                    </span>
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-zinc-600" />
                  )}
                </div>

                <h4 className="mt-3 font-display text-sm font-bold text-white">
                  {badge.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  {badge.description}
                </p>

                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${badge.progressPct}%`,
                        backgroundColor: badge.unlocked ? accent.hex : 'rgba(255,255,255,0.28)',
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-zinc-400 tabular-nums">
                    {badge.progressText}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
