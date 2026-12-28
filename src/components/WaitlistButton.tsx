import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Copy, Mail, MessageCircle, X } from 'lucide-react';
import { useStore } from '@/lib/store';
import { isValidEmail } from '@/lib/validate';

export const WAITLIST_KEY = 'clipflow_waitlist';

export interface WaitlistEntry {
  name: string;
  email: string;
  role: string;
  youtubeUrl: string;
  savedAt: string;
}

export function loadWaitlist(): WaitlistEntry[] {
  try {
    const raw = localStorage.getItem(WAITLIST_KEY);
    return raw ? (JSON.parse(raw) as WaitlistEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveWaitlistEntry(entry: WaitlistEntry): boolean {
  try {
    const list = loadWaitlist();
    if (!list.some((e) => e.email.toLowerCase() === entry.email.toLowerCase())) {
      list.push(entry);
      localStorage.setItem(WAITLIST_KEY, JSON.stringify(list));
    }
    return true;
  } catch {
    return false;
  }
}

export function leadSummary(e: WaitlistEntry): string {
  return [
    'New ClipFlow waitlist lead',
    `Name: ${e.name || '—'}`,
    `Email: ${e.email}`,
    `Role: ${e.role}`,
    `YouTube: ${e.youtubeUrl || '—'}`,
    `Saved: ${new Date(e.savedAt).toLocaleString('en-IN')}`,
  ].join('\n');
}

interface Props {
  className?: string;
  label?: string;
}

/** "Join Waitlist" button + modal. Saves to localStorage and gives the owner
 *  WhatsApp / clipboard / email paths so leads actually reach them. */
export default function WaitlistButton({ className = '', label = 'Join Waitlist for Real Version' }: Props) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'creator' | 'clipper'>('creator');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [error, setError] = useState('');
  const [entry, setEntry] = useState<WaitlistEntry | null>(null);
  const pushToast = useStore((s) => s.pushToast);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 100);
      return () => clearTimeout(t);
    }
    setEntry(null);
    setError('');
    setName('');
    setEmail('');
    setYoutubeUrl('');
  }, [open]);

  const summary = entry ? leadSummary(entry) : '';

  const submit = () => {
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    const saved: WaitlistEntry = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      role,
      youtubeUrl: youtubeUrl.trim(),
      savedAt: new Date().toISOString(),
    };
    const stored = saveWaitlistEntry(saved);
    setEntry(saved);
    pushToast({
      title: "You're on the waitlist!",
      description: stored ? undefined : 'Saved locally in this browser.',
      variant: 'success',
    });
  };

  const copyLead = () => {
    if (!entry) return;
    navigator.clipboard?.writeText(summary).then(
      () => pushToast({ title: 'Lead info copied — paste it to the owner.', variant: 'success' }),
      () => pushToast({ title: 'Copy failed.', variant: 'error' })
    );
  };

  const sendWhatsApp = () => {
    if (!entry) return;
    window.open(`https://wa.me/?text=${encodeURIComponent(summary)}`, '_blank', 'noopener,noreferrer');
  };

  const sendMailto = () => {
    if (!entry) return;
    window.location.href = `mailto:?subject=${encodeURIComponent('ClipFlow waitlist lead')}&body=${encodeURIComponent(summary)}`;
  };

  const inputCls =
    'min-h-[48px] w-full rounded-xl border border-border bg-bg px-4 text-sm text-text placeholder:text-muted/60 focus:border-primary focus:outline-none';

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
            className="fixed inset-0 z-[105] flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
              className="glass my-auto w-full max-w-md rounded-2xl border border-border p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-text">Join Waitlist for Real Version</h3>
                  <p className="mt-1 text-sm text-muted">
                    Real clip generation, real payouts, real marketplace. Leave your details and send them straight
                    to the owner.
                  </p>
                </div>
                <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-muted hover:text-text" aria-label="Close">
                  <X size={18} />
                </button>
              </div>

              {entry ? (
                <div className="space-y-4">
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-6 text-center">
                    <CheckCircle2 size={32} className="text-success" />
                    <p className="font-display text-lg font-bold text-text">Thank you{name ? `, ${name.split(' ')[0]}` : ''}!</p>
                    <p className="max-w-xs text-sm text-muted">
                      You're on the list. Send your details to the owner so you're first in line when the real
                      version ships.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <button
                      onClick={sendWhatsApp}
                      className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-success/15 px-3 py-2 text-xs font-semibold text-success ring-1 ring-success/40 hover:bg-success/25"
                    >
                      <MessageCircle size={14} /> Send on WhatsApp
                    </button>
                    <button
                      onClick={copyLead}
                      className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-card px-3 py-2 text-xs font-semibold text-text ring-1 ring-border hover:bg-white/5"
                    >
                      <Copy size={14} /> Copy Lead Info
                    </button>
                    <button
                      onClick={sendMailto}
                      className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-metric/15 px-3 py-2 text-xs font-semibold text-metric ring-1 ring-metric/40 hover:bg-metric/25"
                    >
                      <Mail size={14} /> Email Owner
                    </button>
                  </div>

                  <button
                    onClick={() => setOpen(false)}
                    className="min-h-[44px] w-full rounded-xl bg-white/5 py-2.5 text-sm font-semibold text-muted ring-1 ring-border hover:text-text"
                  >
                    Back to ClipFlow
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    ref={inputRef}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className={inputCls}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError('');
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && submit()}
                    placeholder="you@example.com"
                    className={inputCls}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {(['creator', 'clipper'] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={
                          role === r
                            ? 'min-h-[44px] rounded-xl border border-primary bg-primary/15 text-sm font-semibold capitalize text-primary-300'
                            : 'min-h-[44px] rounded-xl border border-border bg-card text-sm font-semibold capitalize text-muted hover:text-text'
                        }
                      >
                        I'm a {r}
                      </button>
                    ))}
                  </div>
                  <input
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="Your YouTube channel link (optional)"
                    className={inputCls}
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
