import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  LifeBuoy,
  PhoneCall,
  ShieldCheck,
} from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';

const GOLDEN_RULES = [
  'Never share OTPs, ATM PINs, UPI PINs, CVVs, or passwords with anyone — not even someone claiming to be bank staff or police.',
  'Always verify bank or payment alerts by opening the official bank app directly or calling the customer care number printed on your card.',
  'Do not rush into payments or scan QR codes to "receive" money. Scanning a QR code or approving a UPI collect request sends money out.',
  'Do not trust sender display names, profile photos, or caller IDs alone — scammers can spoof names and logos easily.',
  'Do not open unexpected shortened links or download unknown APK files sent over WhatsApp.',
  'Contact organizations only through official websites or phone numbers you look up independently.',
];

export function SafetyEducation() {
  return (
    <section
      id="safety-guide"
      aria-labelledby="safety-guide-heading"
      className="scroll-mt-24 py-12"
    >
      <div className="mb-8 max-w-2xl">
        <h2
          id="safety-guide-heading"
          className="text-2xl font-bold text-white sm:text-3xl"
        >
          Everyday Safety Guide
        </h2>
        <p className="mt-2 text-sm text-slate-300 sm:text-base">
          Simple habits that stop almost every SMS and WhatsApp scam before it starts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <GlassPanel className="p-6 lg:col-span-7">
          <h3 className="flex items-center gap-2 text-lg font-bold text-white">
            <ShieldCheck className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            <span>Six Essential Rules to Stay Safe</span>
          </h3>
          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-200">
            {GOLDEN_RULES.map((rule, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </GlassPanel>

        <GlassPanel variant="danger" className="p-6 lg:col-span-5">
          <h3 className="flex items-center gap-2 text-lg font-bold text-red-100">
            <LifeBuoy className="h-5 w-5 text-red-400" aria-hidden="true" />
            <span>Already Shared Info or Sent Money?</span>
          </h3>
          <p className="mt-2 text-sm text-red-100/90">
            Act immediately — fast reporting improves the chance of freezing fraudulent
            transfers:
          </p>
          <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm text-slate-100">
            <li>
              <strong>Contact your bank right away</strong> using the official helpline on the back
              of your card or inside your official banking app to freeze cards, UPI, or net banking.
            </li>
            <li>
              <strong>Change passwords and PINs</strong> immediately if you entered them on a link.
            </li>
            <li>
              <strong>Save evidence:</strong> take screenshots of the SMS/WhatsApp chat, sender
              number, links, and transaction IDs. Do not delete the messages yet.
            </li>
          </ol>

          <div className="mt-5 rounded-xl border border-red-400/35 bg-slate-950/65 p-4 text-sm">
            <div className="flex items-center gap-2 font-bold text-white">
              <PhoneCall className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <span>For Users in India (Official Channels)</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Call the 24x7 National Cyber Crime Helpline at{' '}
              <strong className="text-white">1930</strong> immediately for financial fraud, and
              file a complaint on the official Ministry of Home Affairs portal:
            </p>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-300 underline decoration-sky-400/50 underline-offset-2 hover:text-sky-200"
            >
              <span>https://cybercrime.gov.in</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <p className="mt-3 flex items-start gap-1.5 text-xs text-slate-300">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" aria-hidden="true" />
            <span>
              Outside India, contact your bank&apos;s fraud desk and your local/national cybercrime
              or law enforcement agency immediately.
            </span>
          </p>
        </GlassPanel>
      </div>
    </section>
  );
}
