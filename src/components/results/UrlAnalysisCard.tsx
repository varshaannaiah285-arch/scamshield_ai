import type { UrlFinding } from '../../engine/types';
import { AlertTriangle, Info, Link2Off, ShieldQuestion } from 'lucide-react';

interface UrlAnalysisCardProps {
  urls: UrlFinding[];
}

export function UrlAnalysisCard({ urls }: UrlAnalysisCardProps) {
  if (urls.length === 0) {
    return (
      <div className="rounded-xl border border-slate-700/60 bg-slate-900/50 p-4 text-sm text-slate-300">
        <div className="flex items-center gap-2 font-medium text-slate-200">
          <Link2Off className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <span>No web links (URLs) found in this message</span>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Note: Scammers may still try to contact you via phone numbers, WhatsApp calls, or QR
          codes.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-2 rounded-xl border border-sky-400/25 bg-sky-950/35 px-3.5 py-2.5 text-xs text-sky-100">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
        <span>
          Links below were inspected structurally without opening or visiting them.{' '}
          <strong>
            Structural analysis does not establish whether a website is genuinely malicious — live
            domain reputation has not been verified.
          </strong>
        </span>
      </div>

      {urls.map((url, idx) => {
        const hasFlags = url.flags.length > 0;
        return (
          <div
            key={`${url.rawUrl}-${idx}`}
            className={`rounded-xl border p-4 ${
              hasFlags
                ? 'border-amber-400/40 bg-amber-950/20'
                : 'border-slate-700/70 bg-slate-900/60'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
                  Extracted Link (Not Clickable for Your Safety)
                </p>
                <p className="mt-1 break-all font-mono text-xs text-slate-100 sm:text-sm">
                  {url.rawUrl}
                </p>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  hasFlags
                    ? 'border border-amber-400/45 bg-amber-500/20 text-amber-200'
                    : 'border border-slate-500/40 bg-slate-700/40 text-slate-200'
                }`}
              >
                {hasFlags ? (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{url.flags.length} Structural Flag(s)</span>
                  </>
                ) : (
                  <>
                    <ShieldQuestion className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>No Structural Flags</span>
                  </>
                )}
              </span>
            </div>

            <dl className="mt-3 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
              <div className="rounded-lg bg-slate-950/60 px-3 py-2">
                <dt className="text-slate-400">Parsed Hostname</dt>
                <dd className="mt-0.5 break-all font-mono text-slate-200">
                  {url.hostname ?? 'Unable to parse cleanly'}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-950/60 px-3 py-2">
                <dt className="text-slate-400">Protocol</dt>
                <dd className="mt-0.5 font-mono text-slate-200">
                  {url.protocol ?? 'Unknown'}
                </dd>
              </div>
            </dl>

            {hasFlags && (
              <ul className="mt-3 space-y-1.5 text-xs text-amber-100">
                {url.flags.map((flag, fIdx) => (
                  <li key={fIdx} className="flex items-start gap-2">
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
                      aria-hidden="true"
                    />
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            )}

            <p className="mt-2.5 text-[11px] text-slate-400">{url.reputationNote}</p>
          </div>
        );
      })}
    </div>
  );
}
