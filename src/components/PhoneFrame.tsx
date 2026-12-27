import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';

interface Props {
  children: ReactNode;
  className?: string;
  bob?: boolean;
}

/** 9:16 phone frame with optional bob animation. */
export default function PhoneFrame({ children, className, bob = false }: Props) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const move = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      setTilt({ x: ((e.clientY - cy) / r.height) * -4, y: ((e.clientX - cx) / r.width) * 6 });
    };
    const leave = () => setTilt({ x: 0, y: 0 });
    window.addEventListener('mousemove', move);
    el.addEventListener('mouseleave', leave);
    return () => {
      window.removeEventListener('mousemove', move);
      el.removeEventListener('mouseleave', leave);
    };
  }, [reduced]);

  return (
    <div
      ref={ref}
      className={cn('relative mx-auto w-full max-w-[280px] transition-transform duration-200 ease-out', bob && !reduced && 'animate-bob', className)}
      style={!reduced ? { transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` } : undefined}
    >
      <div className="rounded-[2.2rem] border border-white/15 bg-black p-2 shadow-2xl shadow-primary/20">
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[1.7rem] bg-card">
          <div className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-black/80" />
          {children}
        </div>
      </div>
    </div>
  );
}
