import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Laptop,
  MoreVertical,
  Share,
  Smartphone,
  X,
} from 'lucide-react';

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
  canPromptNative: boolean;
  isStandalone: boolean;
  onTriggerNativeInstall: () => void;
}

export function InstallAppModal({
  open,
  onClose,
  canPromptNative,
  isStandalone,
  onTriggerNativeInstall,
}: InstallAppModalProps) {
  const isIos =
    typeof navigator !== 'undefined' &&
    /iPad|iPhone|iPod/.test(navigator.userAgent) &&
    !(window as unknown as { MSStream?: unknown }).MSStream;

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
          aria-label="Install Daily Target Tracker App"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-md rounded-3xl p-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] pb-4">
              <div className="flex items-center gap-3">
                <img
                  src="./icons/icon-192.png"
                  alt="Daily Target Tracker App Icon"
                  className="h-12 w-12 rounded-2xl border border-amber-400/30 shadow-[0_0_24px_-6px_rgba(245,185,66,0.45)]"
                />
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    Install as App
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Full-screen, offline-ready, home screen icon
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10 hover:text-white"
                aria-label="Close install dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {isStandalone ? (
                <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-400/12 p-4 text-sm text-emerald-100">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />
                  <span>You&apos;re already running Daily Target Tracker as an installed app!</span>
                </div>
              ) : canPromptNative ? (
                <div className="space-y-3">
                  <p className="text-sm text-zinc-300">
                    Install Daily Target Tracker straight to your home screen or desktop. It launches full-screen with zero browser bars and works offline.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onTriggerNativeInstall();
                      onClose();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 to-emerald-400 px-5 py-3 font-display text-sm font-bold text-zinc-950 shadow-[0_10px_28px_-8px_rgba(245,185,66,0.55)] transition hover:brightness-110"
                  >
                    <Download className="h-4.5 w-4.5" />
                    Install App Now
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {isIos ? (
                    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                        <Smartphone className="h-3.5 w-3.5" />
                        iPhone / iPad (Safari)
                      </div>
                      <ol className="mt-2.5 space-y-2 text-xs leading-relaxed text-zinc-300">
                        <li className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400/15 font-bold text-amber-200">1</span>
                          Tap the <Share className="inline h-3.5 w-3.5 text-amber-200" /> <strong>Share</strong> button in Safari.
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400/15 font-bold text-amber-200">2</span>
                          Scroll down and tap <strong>Add to Home Screen</strong>.
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-400/15 font-bold text-amber-200">3</span>
                          Tap <strong>Add</strong> — the app appears on your home screen.
                        </li>
                      </ol>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                          <Smartphone className="h-3.5 w-3.5" />
                          Android (Chrome)
                        </div>
                        <ol className="mt-2 space-y-1.5 text-xs leading-relaxed text-zinc-300">
                          <li className="flex items-center gap-2">
                            <span className="font-bold text-emerald-300">1.</span>
                            Tap <MoreVertical className="inline h-3.5 w-3.5" /> menu in the top-right corner.
                          </li>
                          <li className="flex items-center gap-2">
                            <span className="font-bold text-emerald-300">2.</span>
                            Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                          </li>
                        </ol>
                      </div>

                      <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
                          <Laptop className="h-3.5 w-3.5" />
                          Windows / Mac (Chrome or Edge)
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                          Click the <strong>Install icon</strong> on the right side of the browser address bar to launch it as a standalone desktop app.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Direct APK packaging tip */}
              <div className="rounded-2xl border border-amber-400/20 bg-amber-400/[0.06] p-3.5 text-xs text-zinc-300">
                <p className="font-semibold text-amber-200">Need an Android .APK file?</p>
                <p className="mt-1 leading-relaxed text-zinc-400">
                  Paste your live URL into{' '}
                  <a
                    href="https://www.pwabuilder.com/"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-amber-300 underline decoration-amber-400/40 underline-offset-2 hover:text-amber-200"
                  >
                    PWABuilder
                    <ExternalLink className="h-3 w-3" />
                  </a>{' '}
                  to download a signed Android APK / Google Play package in one minute.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
