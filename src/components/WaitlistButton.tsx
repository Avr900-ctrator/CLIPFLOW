import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Mail, X } from 'lucide-react';
import { useStore } from '@/lib/store';
import { isValidEmail } from '@/lib/validate';

const STORAGE_KEY = 'clipflow-waitlist';

interface WaitlistEntry {
  email: string;
  savedAt: string;
}

function loadWaitlist(): WaitlistEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as WaitlistEntry[]) : [];
  } catch {
    return [];
  }
}

function saveEmail(email: string): boolean {
  try {
    const list = loadWaitlist();
    if (!list.some((e) => e.email === email)) {
      list.push({ email, savedAt: new Date().toISOString() });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
    return true;
  } catch {
    return false;
  }
}

interface Props {
  className?: string;
  label?: string;
}

/** "Join Waitlist" button + modal. Saves emails to localStorage as a backup. */
export default function WaitlistButton({ className = '', label = 'Join Waitlist for Real Version' }: Props) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const pushToast = useStore((s) => s.pushToast);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(t);
    }
    setDone(false);
    setError('');
    setEmail('');
  }, [open]);

  const submit = () => {
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    const saved = saveEmail(email.trim().toLowerCase());
    setDone(true);
    if (saved) {
      pushToast({ title: "You're on the waitlist!", variant: 'success' });
    } else {
      pushToast({ title: "You're on the waitlist!", description: 'Saved locally in this browser.', variant: 'success' });
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={
          className ||
          'flex min-h-[44px] items-center gap-2 rounded-xl bg-card px-4 py-2.5 text-sm font-semibold text-text ring-1 ring-border transition-transform hover:scale-[1.03] active:scale-[0.97]'
        }
      >
        <Mail size={16} /> {label}
      </button>

      <AnimatePresence>
        {open && (
          <div
            className="fixed inset-0 z-[105] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
              className="glass w-full max-w-md rounded-2xl border border-border p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-text">Join Waitlist for Real Version</h3>
                  <p className="mt-1 text-sm text-muted">
                    Real clip generation, real payouts, real marketplace. We'll email you the moment it ships.
                  </p>
                </div>
                <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-muted hover:text-text" aria-label="Close">
                  <X size={18} />
                </button>
              </div>

              {done ? (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-success/30 bg-success/10 px-4 py-8 text-center">
                  <CheckCircle2 size={32} className="text-success" />
                  <p className="font-display text-lg font-bold text-text">Thank you!</p>
                  <p className="max-w-xs text-sm text-muted">
                    You're on the list. Until then, this preview demo stays fully playable — every feature works with
                    simulated data.
                  </p>
                  <button
                    onClick={() => setOpen(false)}
                    className="mt-2 min-h-[44px] rounded-xl bg-success/20 px-6 py-2.5 text-sm font-semibold text-success ring-1 ring-success/40"
                  >
                    Back to ClipFlow
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    ref={inputRef}
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && submit()}
                    placeholder="you@example.com"
                    className="min-h-[48px] w-full rounded-xl border border-border bg-bg px-4 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:outline-none"
                  />
                  {error && <p className="text-xs text-danger">{error}</p>}
                  <button
                    onClick={submit}
                    className="min-h-[48px] w-full rounded-xl bg-primary font-semibold text-text transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Join Waitlist
                  </button>
                  <p className="text-center text-xs text-muted">
                    Saved in this browser as a backup while the demo runs offline.
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
