import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const STAGES = [
  { label: 'Downloading video', detail: 'Fetching the source from YouTube' },
  { label: 'Transcribing audio', detail: 'Word-level timestamps incoming' },
  { label: 'Scoring hook density', detail: 'Finding the moments people rewind' },
  { label: 'Cutting 9:16 clips', detail: 'Reframing with face tracking' },
  { label: 'Ready to distribute. Go make someone\'s feed.', detail: '3 clips generated' },
];

interface Props {
  onComplete: () => void;
}

/** The 5-second generation moment: 5 stages, 1s each. */
export default function GenerationOverlay({ onComplete }: Props) {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const perStage = reduced ? 50 : 1000;
    for (let i = 1; i <= 5; i++) {
      timersRef.current.push(
        window.setTimeout(() => {
          setStage(i);
          if (i === 5) {
            timersRef.current.push(window.setTimeout(onComplete, reduced ? 60 : 500));
          }
        }, perStage * i)
      );
    }
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, [onComplete, reduced]);

  return (
    <div className="fixed inset-0 z-[110] flex flex-col items-center justify-center gap-8 bg-bg/95 px-6 backdrop-blur-sm">
      <div className="relative h-28 w-28">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="#7C3AED"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={2 * Math.PI * 44}
            strokeDashoffset={2 * Math.PI * 44 * (1 - stage / 5)}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-display text-2xl font-bold text-text">
          {stage * 20}%
        </div>
      </div>

      <div className="w-full max-w-sm space-y-2 text-center">
        <p className="font-display text-lg font-bold text-text">
          {STAGES[Math.min(stage, 4)].label}
        </p>
        <p className="text-sm text-muted">{STAGES[Math.min(stage, 4)].detail}</p>
        {stage < 4 && stage === 0 && (
          <p className="text-xs text-muted pt-2">Warming up the scissors…</p>
        )}
      </div>

      <div className="flex w-full max-w-sm flex-col gap-1.5">
        {STAGES.map((s, i) => (
          <div key={s.label} className="flex items-center gap-2 text-left">
            <span
              className={`h-2 w-2 rounded-full transition-colors ${
                i < stage ? 'bg-success' : i === stage ? 'bg-primary' : 'bg-white/15'
              }`}
            />
            <span className={`text-xs ${i < stage ? 'text-muted' : i === stage ? 'text-text' : 'text-muted/50'}`}>
              {s.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
