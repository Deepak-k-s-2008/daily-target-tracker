import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, Sparkles, AlertTriangle, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  return (
    <div
      className="pointer-events-none fixed bottom-5 right-5 z-[80] flex max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const styles =
            t.type === 'gold'
              ? 'border-amber-300/45 bg-[#19150b]/92 text-amber-100 shadow-[0_0_32px_-10px_rgba(245,185,66,0.55)]'
              : t.type === 'success'
                ? 'border-emerald-400/40 bg-[#0b1814]/92 text-emerald-100 shadow-[0_0_28px_-10px_rgba(16,185,129,0.5)]'
                : t.type === 'warning'
                  ? 'border-rose-400/40 bg-[#1a0d11]/92 text-rose-100'
                  : 'border-white/15 bg-[#11151f]/92 text-zinc-100';

          const Icon =
            t.type === 'gold'
              ? Sparkles
              : t.type === 'success'
                ? CheckCircle2
                : t.type === 'warning'
                  ? AlertTriangle
                  : Info;

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, x: 32, scale: 0.94 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              className={`pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-medium backdrop-blur-xl ${styles}`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 leading-snug">{t.message}</span>
              {t.actionLabel && t.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    t.onAction?.();
                    onDismiss(t.id);
                  }}
                  className="rounded-lg border border-white/20 bg-white/10 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  {t.actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => onDismiss(t.id)}
                className="text-zinc-400 transition hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
