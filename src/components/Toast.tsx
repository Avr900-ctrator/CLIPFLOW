import { createContext, useCallback, useContext, useEffect, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useStore } from '@/lib/store';

const ToastCtx = createContext<(t: { title: string; description?: string; variant?: 'success' | 'error' | 'info' }) => void>(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

const ICONS = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
} as const;

const ACCENT = {
  success: 'text-success',
  error: 'text-danger',
  info: 'text-metric',
} as const;

export function ToastProvider({ children }: { children: ReactNode }) {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);

  return (
    <ToastCtx.Provider value={useStore.getState().pushToast}>
      <div className="pointer-events-none fixed z-[100] flex flex-col gap-2 top-4 right-4 max-md:bottom-4 max-md:top-auto max-md:left-1/2 max-md:-translate-x-1/2 max-md:right-auto max-md:items-center">
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastItem key={t.id} id={t.id} title={t.title} description={t.description} variant={t.variant} onDismiss={dismiss} />
          ))}
        </AnimatePresence>
      </div>
      {children}
    </ToastCtx.Provider>
  );
}

function ToastItem({
  id,
  title,
  description,
  variant,
  onDismiss,
}: {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'error' | 'info';
  onDismiss: (id: string) => void;
}) {
  const Icon = ICONS[variant];
  const dismiss = useCallback(() => onDismiss(id), [id, onDismiss]);

  useEffect(() => {
    const t = setTimeout(dismiss, 2500);
    return () => clearTimeout(t);
  }, [dismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      className="glass pointer-events-auto flex w-[calc(100vw-32px)] max-w-sm items-start gap-3 rounded-xl border border-border px-4 py-3 shadow-xl"
      role="status"
    >
      <Icon size={18} className={`mt-0.5 shrink-0 ${ACCENT[variant]}`} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-text">{title}</p>
        {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
      </div>
      <button
        onClick={dismiss}
        className="shrink-0 rounded-lg p-1 text-muted transition-colors hover:text-text"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </motion.div>
  );
}
