import { useEffect, useRef, useState } from 'react';
import { X, Download, Share2 } from 'lucide-react';
import { formatINR, formatUSD } from '@/lib/economics';
import { useToast } from './Toast';
import type { Clip } from '@/lib/types';

interface Props {
  clip: Clip | null;
  /** Total clipper earnings used when no specific clip is selected. */
  totalEarned: number;
  handle: string;
  open: boolean;
  onClose: () => void;
}

/** Canvas-rendered 1080x1080 earnings share card with X / WhatsApp / download actions.
 *  Works even with zero earnings — falls back to a "Clipping on ClipFlow" card. */
export default function ShareEarningsCard({ clip, totalEarned, handle, open, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const toast = useToast();
  const hasEarnings = totalEarned > 0 || (clip?.clipperShare ?? 0) > 0;

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(draw, 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, clip, totalEarned]);

  function draw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const S = 1080;

    const bg = ctx.createLinearGradient(0, 0, S, S);
    bg.addColorStop(0, '#09090B');
    bg.addColorStop(0.5, '#121216');
    bg.addColorStop(1, '#09090B');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, S, S);

    const glow = ctx.createRadialGradient(S * 0.2, S * 0.15, 0, S * 0.2, S * 0.15, 600);
    glow.addColorStop(0, 'rgba(124,58,237,0.5)');
    glow.addColorStop(1, 'rgba(124,58,237,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, S, S);
    const glow2 = ctx.createRadialGradient(S * 0.9, S * 0.9, 0, S * 0.9, S * 0.9, 500);
    glow2.addColorStop(0, 'rgba(6,182,212,0.3)');
    glow2.addColorStop(1, 'rgba(6,182,212,0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, S, S);

    // Wordmark
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FAFAFA';
    ctx.font = 'bold 64px "Space Grotesk", sans-serif';
    ctx.fillText('ClipFlow', 80, 130);
    ctx.fillStyle = '#7C3AED';
    ctx.beginPath();
    ctx.moveTo(S - 200, 80);
    ctx.lineTo(S - 120, 130);
    ctx.lineTo(S - 200, 180);
    ctx.closePath();
    ctx.fill();

    ctx.textAlign = 'center';
    if (hasEarnings) {
      const amount = clip?.clipperShare ?? totalEarned;
      ctx.fillStyle = '#A1A1AA';
      ctx.font = '500 40px Inter, sans-serif';
      ctx.fillText(clip ? 'I earned with one clip' : 'My clipper earnings so far', S / 2, 300);

      ctx.fillStyle = '#FAFAFA';
      ctx.font = 'bold 170px "Space Grotesk", sans-serif';
      ctx.fillText(formatINR(amount), S / 2, 500);
      ctx.fillStyle = '#06B6D4';
      ctx.font = 'bold 72px "Space Grotesk", sans-serif';
      ctx.fillText(formatUSD(amount), S / 2, 610);

      ctx.font = '500 36px Inter, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      roundRect(ctx, 100, 700, 420, 90, 24);
      ctx.fill();
      roundRect(ctx, 560, 700, 420, 90, 24);
      ctx.fill();
      ctx.fillStyle = '#FAFAFA';
      ctx.fillText(`${(clip?.viewsCount ?? 0).toLocaleString('en-IN')} views`, 310, 758);
      ctx.fillText(`${clip?.hookScore ?? 0}/100 hook`, 770, 758);

      if (clip) {
        ctx.fillStyle = '#A1A1AA';
        ctx.font = 'italic 34px Inter, sans-serif';
        ctx.fillText(`"${clip.title}"`, S / 2, 900);
      }
    } else {
      ctx.fillStyle = '#FAFAFA';
      ctx.font = 'bold 88px "Space Grotesk", sans-serif';
      ctx.fillText('Clipping on', S / 2, 460);
      ctx.fillStyle = '#7C3AED';
      ctx.fillText('ClipFlow', S / 2, 570);
      ctx.fillStyle = '#A1A1AA';
      ctx.font = '500 36px Inter, sans-serif';
      ctx.fillText('60% automated revenue share for clippers', S / 2, 700);
    }

    ctx.fillStyle = 'rgba(250,250,250,0.55)';
    ctx.font = '500 32px Inter, sans-serif';
    ctx.fillText(`@${handle}`, S / 2, S - 90);
  }

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clipflow-earnings${clip ? `-${clip.id}` : ''}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast({ title: 'Card downloaded.', variant: 'success' });
    }, 'image/png');
  };

  const shareX = () => {
    const text = hasEarnings
      ? `I earned ${formatINR(clip?.clipperShare ?? totalEarned)} on ClipFlow — 60% automated revenue share.`
      : 'Clipping on ClipFlow — 60% automated revenue share for clippers.';
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const shareWhatsApp = () => {
    const text = hasEarnings
      ? `I earned ${formatINR(clip?.clipperShare ?? totalEarned)} on ClipFlow — 60% automated revenue share.`
      : 'Clipping on ClipFlow — 60% automated revenue share for clippers.';
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div
        className="glass w-full max-w-md rounded-2xl border border-border p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-lg font-bold text-text">Share My Earnings</h3>
          <button onClick={onClose} className="rounded-lg p-2 text-muted hover:text-text" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        {!hasEarnings && (
          <p className="mb-3 rounded-lg bg-warning/10 px-3 py-2 text-xs text-warning">
            No verified earnings yet — this card shares your ClipFlow profile. Switch to the Demo Clipper to
            earn from claimed clips.
          </p>
        )}
        <div className="overflow-hidden rounded-xl">
          <canvas ref={canvasRef} width={1080} height={1080} className="h-auto w-full" />
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button onClick={shareX} className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-card px-3 py-2 text-sm font-semibold text-text ring-1 ring-border hover:bg-white/5">
            <Share2 size={16} /> X
          </button>
          <button onClick={shareWhatsApp} className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-card px-3 py-2 text-sm font-semibold text-text ring-1 ring-border hover:bg-white/5">
            <Share2 size={16} /> WhatsApp
          </button>
          <button onClick={download} className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-text">
            <Download size={16} /> PNG
          </button>
        </div>
      </div>
    </div>
  );
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
