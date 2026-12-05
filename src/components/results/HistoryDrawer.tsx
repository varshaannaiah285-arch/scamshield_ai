import { useEffect, useRef } from 'react';
import { History, RotateCcw, Trash2, X } from 'lucide-react';
import type { HistoryEntry } from '../../engine/types';
import { ClassificationBadge, getRiskLevelLabel } from '../ui/Badge';

interface HistoryDrawerProps {
  isOpen: boolean;
  entries: HistoryEntry[];
  onClose: () => void;
  onSelectEntry: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
}

export function HistoryDrawer({
  isOpen,
  entries,
  onClose,
  onSelectEntry,
  onClearHistory,
}: HistoryDrawerProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="history-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-sky-400/25 bg-[#050d1f] shadow-2xl">
        <div className="flex items-center justify-between border-b border-sky-400/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <h2 id="history-drawer-title" className="text-base font-bold text-white">
              Recent Local Checks
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close history panel"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200 hover:border-sky-400/50 hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-sky-400/10 bg-sky-950/25 px-5 py-3 text-xs text-slate-300">
          Saved only in this browser&apos;s local storage (never synced to an external database).
          Long number sequences are masked in previews.
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {entries.length === 0 ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-center text-sm text-slate-400">
              No recent checks saved yet. Analysed messages will appear here so you can review them
              later.
            </div>
          ) : (
            entries.map((entry) => {
              const formattedDate = new Date(entry.analyzedAt).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
              });
              return (
                <article
                  key={entry.id}
                  className="rounded-xl border border-sky-400/20 bg-slate-900/75 p-4 transition hover:border-sky-300/45"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <ClassificationBadge classification={entry.classification} size="sm" />
                    <span className="text-[11px] text-slate-400">{formattedDate}</span>
                  </div>

                  <p className="mt-2 text-xs font-medium text-slate-300">
                    {entry.channel.toUpperCase()} &middot; {getRiskLevelLabel(entry.riskLevel)} (
                    {entry.riskScore}/100)
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-300">
                    {entry.messagePreview}
                  </p>

                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectEntry(entry);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-200 hover:bg-sky-500/25"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reopen Result</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {entries.length > 0 && (
          <div className="border-t border-sky-400/15 p-4">
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/35 bg-red-950/35 px-4 py-2.5 text-xs font-semibold text-red-200 transition hover:bg-red-950/60"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Clear Local History</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
