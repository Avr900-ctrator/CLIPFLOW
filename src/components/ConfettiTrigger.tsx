import confetti from 'canvas-confetti';
import { useEffect } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const COLORS = ['#7C3AED', '#06B6D4', '#10B981'];

/** Fire celebration confetti. No-op with prefers-reduced-motion. */
export function fireConfetti() {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const base = { colors: COLORS, zIndex: 120, disableForReducedMotion: true };
  confetti({ ...base, particleCount: 90, spread: 70, origin: { y: 0.6 } });
  setTimeout(
    () =>
      confetti({
        ...base,
        particleCount: 50,
        angle: 60,
        spread: 60,
        origin: { x: 0, y: 0.7 },
      }),
    150
  );
  setTimeout(
    () =>
      confetti({
        ...base,
        particleCount: 50,
        angle: 120,
        spread: 60,
        origin: { x: 1, y: 0.7 },
      }),
    300
  );
}

export default function ConfettiTrigger({ fire, onDone }: { fire: number; onDone?: () => void }) {
  useReducedMotion();
  useEffect(() => {
    if (fire > 0) {
      fireConfetti();
      onDone?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fire]);
  return null;
}
