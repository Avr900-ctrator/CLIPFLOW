/** Canvas renderer for 9:16 clip exports. Draws everything synchronously with
 *  canvas 2D — no image loading, so captureStream always has visible content. */

export interface ClipCanvasSpec {
  title: string;
  kineticCaption: string;
  socialCaptionHashtags: string;
  hookScore: number;
}

export function captionCycle(spec: ClipCanvasSpec): string[] {
  return [
    spec.kineticCaption.toUpperCase(),
    `${spec.hookScore}/100 HOOK`,
    (spec.socialCaptionHashtags.split(' ')[0] ?? '#VIRAL').toUpperCase(),
  ];
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

export function drawClipFrame(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  spec: ClipCanvasSpec,
  progress: number,
  captionIdx: number
) {
  const W = canvas.width;
  const H = canvas.height;

  // Base
  ctx.fillStyle = '#09090B';
  ctx.fillRect(0, 0, W, H);

  // Violet / indigo / cyan aurora blobs
  const blobs: Array<[number, number, number, string]> = [
    [W * 0.2, H * 0.16, W * 0.6, 'rgba(124,58,237,0.55)'],
    [W * 0.9, H * 0.4, W * 0.55, 'rgba(79,70,229,0.45)'],
    [W * 0.35, H * 0.85, W * 0.65, 'rgba(6,182,212,0.35)'],
  ];
  for (const [x, y, r, color] of blobs) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(9,9,11,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  // Decorative shapes
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = '#FAFAFA';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(W * 0.8, H * 0.2, 150, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W * 0.15, H * 0.55, 90, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#7C3AED';
  ctx.beginPath();
  ctx.moveTo(W * 0.44, H * 0.3);
  ctx.lineTo(W * 0.62, H * 0.4);
  ctx.lineTo(W * 0.44, H * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#06B6D4';
  ctx.fillRect(-80, H * 0.64, W * 1.2, 10);
  ctx.restore();

  // Bottom scrim
  const scrim = ctx.createLinearGradient(0, H * 0.55, 0, H);
  scrim.addColorStop(0, 'rgba(9,9,11,0)');
  scrim.addColorStop(1, 'rgba(9,9,11,0.9)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, W, H);

  // Hook score badge (top)
  const badge = `${spec.hookScore}/100 HOOK`;
  ctx.font = 'bold 52px "Space Grotesk", sans-serif';
  const bw = ctx.measureText(badge).width + 80;
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  roundRect(ctx, (W - bw) / 2, 100, bw, 92, 46);
  ctx.fill();
  ctx.strokeStyle = 'rgba(6,182,212,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#06B6D4';
  ctx.textAlign = 'center';
  ctx.fillText(badge, W / 2, 162);

  // Title (wrapped, under badge)
  ctx.font = 'bold 54px "Space Grotesk", sans-serif';
  ctx.fillStyle = 'rgba(250,250,250,0.92)';
  const titleLines = wrapText(ctx, spec.title, W - 160);
  titleLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, 300 + i * 68);
  });

  // Kinetic caption pill (center)
  const captions = captionCycle(spec);
  const caption = captions[captionIdx % captions.length];
  ctx.font = 'bold 76px "Space Grotesk", sans-serif';
  const cw = Math.min(ctx.measureText(caption).width + 90, W - 90);
  const cy = H * 0.7;
  ctx.fillStyle = 'rgba(0,0,0,0.72)';
  roundRect(ctx, (W - cw) / 2, cy, cw, 120, 28);
  ctx.fill();
  ctx.fillStyle = '#FAFAFA';
  ctx.fillText(caption, W / 2, cy + 84);

  // ClipFlow watermark
  ctx.fillStyle = '#7C3AED';
  ctx.beginPath();
  ctx.moveTo(90, H - 165);
  ctx.lineTo(140, H - 130);
  ctx.lineTo(90, H - 95);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(250,250,250,0.85)';
  ctx.textAlign = 'left';
  ctx.font = 'bold 48px "Space Grotesk", sans-serif';
  ctx.fillText('ClipFlow', 165, H - 112);

  // Progress bar
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(0, H - 14, W, 14);
  ctx.fillStyle = '#7C3AED';
  ctx.fillRect(0, H - 14, W * Math.min(1, Math.max(0, progress)), 14);
}

/** Paints frame 0 synchronously, then animates captions + progress via RAF.
 *  Returns a stop function (cancels the RAF loop). */
export function startClipRender(
  canvas: HTMLCanvasElement,
  spec: ClipCanvasSpec,
  reduced: boolean
): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => undefined;

  let raf: number | null = null;
  let captionIdx = 0;
  let lastSwap = performance.now();
  const start = performance.now();

  // First synchronous frame — guarantees visible content before captureStream.
  drawClipFrame(ctx, canvas, spec, 0.05, 0);

  if (!reduced) {
    const loop = (now: number) => {
      const progress = (((now - start) / 6000) % 1 + 1) % 1;
      if (now - lastSwap > 1500) {
        captionIdx = (captionIdx + 1) % 3;
        lastSwap = now;
      }
      drawClipFrame(ctx, canvas, spec, progress, captionIdx);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  return () => {
    if (raf !== null) cancelAnimationFrame(raf);
    raf = null;
  };
}
