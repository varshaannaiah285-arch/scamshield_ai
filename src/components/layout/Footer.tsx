import { ShieldAlert } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-sky-400/15 bg-[#020612]/90 py-10">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <ShieldAlert className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>SCAMSHIELD AI — Fraud Shield Challenge (The Approach Stage)</span>
          </div>
          <p className="max-w-xl text-xs leading-relaxed text-slate-400">
            ScamShield AI helps identify fraud indicators in SMS and WhatsApp messages before you
            click links, share OTPs, or transfer money. No AI system can guarantee 100% scam
            detection; always confirm sensitive requests directly through official channels.
          </p>
        </div>

        <div className="text-xs text-slate-400 md:text-right">
          <p>History is saved only in your browser&apos;s local storage.</p>
          <p className="mt-1">
            India Cyber Crime Helpline:{' '}
            <span className="font-semibold text-sky-300">1930</span> &middot;{' '}
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-sky-400/50 underline-offset-2 hover:text-sky-200"
            >
              cybercrime.gov.in
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
