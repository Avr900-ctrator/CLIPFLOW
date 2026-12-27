/** Export a 9:16 canvas as a short video via MediaRecorder, with PNG fallback. */

export function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadPNG(canvas: HTMLCanvasElement, fileName: string) {
  canvas.toBlob((blob) => {
    if (blob && blob.size > 0) triggerDownload(blob, fileName + '.png');
  }, 'image/png');
}

const CODECS = [
  'video/mp4;codecs=avc1.42E01E',
  'video/webm;codecs=vp9',
  'video/webm',
];

function sniffCodec(): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  for (const m of CODECS) {
    try {
      if (MediaRecorder.isTypeSupported(m)) return m;
    } catch {
      continue;
    }
  }
  return null;
}

export interface ExportOptions {
  /** Max seconds to record. The actual duration is min(durationSec, 6). */
  durationSec: number;
  reduced: boolean;
  onStart?: () => void;
}

export interface ExportResult {
  ok: 'video' | 'png';
}

/** Records a running, already-painted canvas for up to 6 seconds and triggers
 *  the download. The caller must have painted at least one frame and keep the
 *  RAF render loop running while recording. */
export function exportClipToVideo(
  canvas: HTMLCanvasElement,
  stopRender: () => void,
  opts: ExportOptions
): Promise<ExportResult> {
  const duration = Math.max(1, Math.min(opts.durationSec, 6)) * 1000;

  const fallbackPNG = (resolve: (r: ExportResult) => void) => {
    stopRender();
    downloadPNG(canvas, 'clipflow-clip');
    resolve({ ok: 'png' });
  };

  return new Promise((resolve) => {
    if (opts.reduced) {
      opts.onStart?.();
      fallbackPNG(resolve);
      return;
    }

    const mimeType = sniffCodec();
    if (!mimeType || typeof canvas.captureStream !== 'function') {
      opts.onStart?.();
      fallbackPNG(resolve);
      return;
    }

    let stream: MediaStream;
    try {
      stream = canvas.captureStream(30);
    } catch {
      opts.onStart?.();
      fallbackPNG(resolve);
      return;
    }

    // Sanity: canvas must be painted and sized.
    if (canvas.width === 0 || canvas.height === 0) {
      fallbackPNG(resolve);
      return;
    }

    let recorder: MediaRecorder;
    const chunks: Blob[] = [];
    try {
      recorder = new MediaRecorder(stream, { mimeType });
    } catch {
      opts.onStart?.();
      fallbackPNG(resolve);
      return;
    }

    let settled = false;
    const finish = (result: ExportResult) => {
      if (settled) return;
      settled = true;
      stopRender();
      stream.getTracks().forEach((t) => t.stop());
      resolve(result);
    };

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      opts.onStart?.();
      try {
        const blob = new Blob(chunks, { type: mimeType });
        if (blob.size < 1000) {
          fallbackPNG(resolve);
          return;
        }
        const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
        triggerDownload(blob, `clipflow-clip.${ext}`);
        finish({ ok: 'video' });
      } catch {
        fallbackPNG(resolve);
      }
    };
    recorder.onerror = () => {
      fallbackPNG(resolve);
    };

    try {
      recorder.start(250);
    } catch {
      fallbackPNG(resolve);
      return;
    }

    setTimeout(() => {
      try {
        if (recorder.state !== 'inactive') recorder.stop();
        else finish({ ok: 'video' });
      } catch {
        finish({ ok: 'video' });
      }
    }, duration);
  });
}
