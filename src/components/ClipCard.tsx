import { useEffect, useRef, useState } from 'react';
import { Download, Loader2, Play } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { exportClipToVideo } from '@/lib/export';
import { startClipRender } from '@/lib/clipCanvas';
import { useStore } from '@/lib/store';
import type { Clip } from '@/lib/types';
import { cn } from '@/lib/cn';

interface Props {
  clip: Clip;
  className?: string;
}

/** Animated 9:16 clip preview with kinetic caption, hook badge and canvas video export. */
export default function ClipCard({ clip, className }: Props) {
  const reduced = useReducedMotion();
  const [captionIdx, setCaptionIdx] = useState(0);
  const [exporting, setExporting] = useState(false);
  const exportingRef = useRef(false);
  const stopRenderRef = useRef<(() => void) | null>(null);
  const pushToast = useStore((s) => s.pushToast);

  const captions = [
    clip.kineticCaption,
    `${clip.hookScore}/100 hook`,
    clip.socialCaptionHashtags.split(' ')[0],
  ];

  // Rotate preview captions
  useEffect(() => {
    if (reduced) return;
    const iv = setInterval(() => setCaptionIdx((i) => (i + 1) % 3), 2200);
    return () => clearInterval(iv);
  }, [reduced]);

  // Clean up any running export render on unmount
  useEffect(
    () => () => {
      stopRenderRef.current?.();
      stopRenderRef.current = null;
    },
    []
  );

  const handleExport = async () => {
    if (exportingRef.current) return;
    exportingRef.current = true;
    setExporting(true);

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;

    // Start the RAF loop; frame 0 is painted synchronously inside.
    const stopRender = startClipRender(canvas, clip, reduced);
    stopRenderRef.current = stopRender;

    const recordSeconds = Math.min(clip.durationSec, 6);

    const result = await exportClipToVideo(canvas, () => {
      stopRenderRef.current?.();
      stopRenderRef.current = null;
    }, {
      durationSec: recordSeconds,
      reduced,
    });

    if (result.ok === 'video') {
      pushToast({
        title: 'Clip downloaded.',
        description: 'Silent clip · add audio in your editor.',
        variant: 'success',
      });
    } else {
      pushToast({
        title: "Video export isn't supported in this browser — downloaded a poster instead.",
        variant: 'info',
      });
    }

    exportingRef.current = false;
    setExporting(false);
  };

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-card', className)}>
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-bg">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/50 via-secondary/40 to-metric/40" />
        <div className="absolute inset-0 flex flex-col justify-between p-4">
          <div className="flex justify-center">
            <span className="rounded-full border border-metric/50 bg-black/60 px-3 py-1 font-display text-xs font-bold text-metric backdrop-blur-sm">
              {clip.hookScore}/100
            </span>
          </div>

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/50 p-4 backdrop-blur-sm">
            <Play size={28} className="fill-text text-text" />
          </div>

          <div className="flex justify-center">
            <span
              key={captionIdx}
              className={`rounded-lg bg-black/70 px-3 py-1.5 text-center font-display text-sm font-extrabold uppercase text-text ${reduced ? '' : 'animate-caption-in'}`}
            >
              {captions[captionIdx]}
            </span>
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <div className={cn('h-full bg-primary', reduced ? 'w-full' : 'w-2/3')} />
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div>
          <h3 className="font-display text-base font-bold text-text">{clip.title}</h3>
          <p className="mt-0.5 text-xs text-muted">
            {clip.durationSec}s · hook {clip.hookScore}/100
          </p>
        </div>
        <p className="rounded-lg bg-bg px-3 py-2 text-xs text-muted">{clip.socialCaptionHashtags}</p>
        <button
          onClick={handleExport}
          disabled={exporting}
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-primary/15 px-4 py-2.5 text-sm font-semibold text-primary-300 ring-1 ring-primary/30 transition-colors hover:bg-primary/25 disabled:opacity-60"
          title="Silent clip · add audio in your editor"
        >
          {exporting ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Rendering {Math.min(clip.durationSec, 6)}s…
            </>
          ) : (
            <>
              <Download size={16} />
              Download 9:16 Clip
            </>
          )}
        </button>
      </div>
    </div>
  );
}
