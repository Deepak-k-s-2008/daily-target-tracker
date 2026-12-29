import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface CardBurstProps {
  triggerKey: number;
}

export function CardSparkBurst({ triggerKey }: CardBurstProps) {
  const sparks = useMemo(() => {
    return Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * Math.PI * 2 + (i % 2) * 0.14;
      const dist = 58 + (i % 3) * 28;
      const isGold = i % 2 === 0;
      return {
        id: i,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 12,
        size: isGold ? 5.5 : 4.5,
        color: isGold ? '#ffd56b' : '#34d399',
        delay: (i % 4) * 0.025,
      };
    });
  }, []);

  if (triggerKey === 0) return null;

  return (
    <div
      key={triggerKey}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-2xl"
    >
      {/* Expanding radial halo shockwave */}
      <motion.div
        initial={{ scale: 0.35, opacity: 0.75 }}
        animate={{ scale: 2.4, opacity: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="h-24 w-24 rounded-full border-2 border-amber-300/70 shadow-[0_0_40px_rgba(245,185,66,0.55)]"
      />
      {/* Gold & emerald spark particles */}
      {sparks.map((s) => (
        <motion.span
          key={s.id}
          initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
          animate={{ x: s.x, y: s.y, scale: [1.3, 0.8, 0], opacity: [1, 0.9, 0] }}
          transition={{ duration: 0.78, delay: s.delay, ease: [0.16, 1, 0.3, 1] }}
          className="absolute rounded-full"
          style={{
            width: s.size,
            height: s.size,
            backgroundColor: s.color,
            boxShadow: `0 0 10px ${s.color}`,
          }}
        />
      ))}
    </div>
  );
}

interface FullDayConfettiProps {
  triggerKey: number;
}

export function FullDayConfetti({ triggerKey }: FullDayConfettiProps) {
  const pieces = useMemo(() => {
    const colors = ['#f5b942', '#ffd56b', '#10b981', '#34d399', '#fef08a', '#6ee7b7'];
    return Array.from({ length: 48 }, (_, i) => {
      const left = ((i * 2.13) % 98) + 1;
      const drift = ((i % 7) - 3) * 32;
      const rotate = (i % 2 === 0 ? 1 : -1) * (180 + (i % 5) * 90);
      const delay = (i % 10) * 0.05;
      const dur = 1.9 + (i % 4) * 0.32;
      const width = i % 3 === 0 ? 10 : 7;
      const height = i % 3 === 0 ? 4 : 7;
      return {
        id: i,
        left,
        drift,
        rotate,
        delay,
        dur,
        width,
        height,
        color: colors[i % colors.length],
        round: i % 4 === 0,
      };
    });
  }, []);

  if (triggerKey === 0) return null;

  return (
    <div
      key={triggerKey}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          initial={{ y: -24, x: 0, opacity: 1, rotate: 0, scale: 0.9 }}
          animate={{
            y: '105vh',
            x: p.drift,
            opacity: [1, 1, 0.85, 0],
            rotate: p.rotate,
            scale: [1, 1.15, 0.8],
          }}
          transition={{ duration: p.dur, delay: p.delay, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute top-0 ${p.round ? 'rounded-full' : 'rounded-[2px]'}`}
          style={{
            left: `${p.left}%`,
            width: p.width,
            height: p.height,
            backgroundColor: p.color,
            boxShadow: `0 0 12px ${p.color}aa`,
          }}
        />
      ))}
    </div>
  );
}
