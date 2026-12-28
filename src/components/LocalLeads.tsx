import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Database, Download, X } from 'lucide-react';
import { triggerDownload } from '@/lib/export';
import { loadWaitlist, type WaitlistEntry } from './WaitlistButton';
import { useStore } from '@/lib/store';

function toCSV(entries: WaitlistEntry[]): string {
  const header = 'name,email,role,youtubeUrl,savedAt';
  const rows = entries.map((e) =>
    [e.name, e.email, e.role, e.youtubeUrl, e.savedAt]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(',')
  );
  return [header, ...rows].join('\n');
}

interface Props {
  className?: string;
  label?: string;
}

/** Owner-only viewer: lists waitlist entries saved in this browser, with CSV export. */
export default function LocalLeads({ className = '', label = 'View Local Leads' }: Props) {
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<WaitlistEntry[]>([]);
  const pushToast = useStore((s) => s.pushToast);

  useEffect(() => {
    if (open) setEntries(loadWaitlist());
  }, [open]);

  const downloadCSV = () => {
    const csv = toCSV(entries);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    triggerDownload(blob, `clipflow-leads-${new Date().toISOString().slice(0, 10)}.csv`);
    pushToast({ title: 'Leads CSV downloaded.', variant: 'success' });
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className={className} title="Waitlist emails saved in this browser">
        {label}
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
              className="glass my-auto w-full max-w-lg rounded-2xl border border-border p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 font-display text-lg font-bold text-text">
                    <Database size={18} className="text-metric" /> Local Leads
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    {entries.length} waitlist {entries.length === 1 ? 'entry' : 'entries'} saved in this browser.
                    These are only visible on this device.
                  </p>
                </div>
                <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-muted hover:text-text" aria-label="Close">
                  <X size={18} />
                </button>
              </div>

              {entries.length === 0 ? (
                <p className="rounded-xl border border-border bg-bg px-4 py-8 text-center text-sm text-muted">
                  No leads yet. Submissions from the Join Waitlist form are saved here.
                </p>
              ) : (
                <div className="space-y-3">
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {entries
                      .slice()
                      .reverse()
                      .map((e) => (
                        <div key={e.email + e.savedAt} className="rounded-xl border border-border bg-bg px-4 py-3">
                          <p className="text-sm font-semibold text-text">
                            {e.name || 'Unnamed'} <span className="font-normal text-muted">· {e.role}</span>
                          </p>
                          <p className="truncate text-xs text-metric">{e.email}</p>
                          {e.youtubeUrl && <p className="truncate text-xs text-muted">{e.youtubeUrl}</p>}
                          <p className="mt-1 text-[10px] text-muted">{new Date(e.savedAt).toLocaleString('en-IN')}</p>
                        </div>
                      ))}
                  </div>
                  <button
                    onClick={downloadCSV}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-primary font-semibold text-text transition-transform hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Download size={16} /> Download CSV
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
