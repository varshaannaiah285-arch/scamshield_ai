import { LockKeyhole, Server, ShieldAlert } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';

export function PrivacyLimitations() {
  return (
    <section
      id="privacy"
      aria-labelledby="privacy-heading"
      className="scroll-mt-24 py-10"
    >
      <div className="mb-6 max-w-2xl">
        <h2
          id="privacy-heading"
          className="text-2xl font-bold text-white sm:text-3xl"
        >
          Privacy &amp; Responsible AI Limitations
        </h2>
        <p className="mt-2 text-sm text-slate-300 sm:text-base">
          Transparency matters when evaluating security advice. Here is exactly how your data is
          handled and what this tool cannot do.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <GlassPanel className="p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <LockKeyhole className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>Data Handling &amp; Privacy</span>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
            <li>• Messages are processed only to perform the fraud check you requested.</li>
            <li>• Never paste your own passwords, OTPs, Aadhaar numbers, or bank PINs.</li>
            <li>• Recent check history is stored only inside your browser&apos;s local storage.</li>
          </ul>
        </GlassPanel>

        <GlassPanel className="p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Server className="h-4 w-4 text-sky-400" aria-hidden="true" />
            <span>Server-Side AI Security</span>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
            <li>• API keys stay strictly on the server and are never exposed in the browser.</li>
            <li>• Pasted messages are isolated as untrusted text to resist prompt injection.</li>
            <li>• Links are never automatically opened or probed by ScamShield AI.</li>
          </ul>
        </GlassPanel>

        <GlassPanel className="p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ShieldAlert className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>Important AI Limitations</span>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
            <li>• AI assessments can make mistakes (both false alarms and missed scams).</li>
            <li>• A &ldquo;Likely Legitimate&rdquo; or low-risk result is not proof of authenticity.</li>
            <li>• Sender identity and live domain reputation are not verified automatically.</li>
          </ul>
        </GlassPanel>
      </div>
    </section>
  );
}
