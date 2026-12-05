import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  LifeBuoy,
  MousePointerClick,
  PhoneCall,
  SearchCheck,
  ShieldCheck,
} from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';

interface EducationTopic {
  id: string;
  label: string;
  title: string;
  summary: string;
  points: string[];
  icon: typeof ShieldCheck;
}

const EDUCATION_TOPICS: EducationTopic[] = [
  {
    id: 'phishing-kyc',
    label: 'Phishing & Fake KYC',
    title: 'How Phishing & Fake KYC Scams Work',
    summary:
      'Scammers pretend to be your bank, telecom provider, or courier and create false urgency so you act before thinking.',
    icon: SearchCheck,
    points: [
      'Watch for countdown threats ("account blocked in 2 hours", "SIM deactivated today") — real banks give formal notice through official channels.',
      'Fake KYC scams claim your PAN, Aadhaar, or bank KYC has expired and send an unofficial link or WhatsApp APK file to "re-verify".',
      'Check the sender and web link carefully: lookalike domains (e.g., sbi-kyc-update.xyz) or link shorteners (bit.ly) are major warning signs.',
    ],
  },
  {
    id: 'otp-pin',
    label: 'OTPs & PINs',
    title: 'Why OTPs, PINs, and Passwords Must Never Be Shared',
    summary:
      'An OTP or UPI PIN is the final key that authorizes money transfers or account logins — never a "verification code" to receive money.',
    icon: KeyRound,
    points: [
      'No genuine bank employee, customer care agent, or police officer ever needs your OTP, ATM PIN, UPI PIN, or CVV.',
      'You never need to enter a UPI PIN or scan a QR code to receive a refund, prize, or payment — doing so sends money out of your account.',
      'Even if a caller knows your name or last 4 card digits, keep your OTP and PIN completely private.',
    ],
  },
  {
    id: 'verify-first',
    label: 'Verify Messages',
    title: 'How to Verify Suspicious Messages Safely',
    summary:
      'Never rely on the phone number, link, or display name inside an unexpected SMS or WhatsApp message.',
    icon: ShieldCheck,
    points: [
      'Open your bank, courier, or government portal directly by typing the official address yourself or using the official app.',
      'Call the customer care number printed on the back of your debit/credit card or on the company’s verified website.',
      'If a message claims a family member or colleague needs urgent money, call their saved phone number directly to confirm.',
    ],
  },
  {
    id: 'clicked-link',
    label: 'Clicked a Link?',
    title: 'What to Do If You Already Clicked a Suspicious Link',
    summary:
      'Clicking a link alone does not always mean your money is gone — act calmly and quickly based on what happened next.',
    icon: MousePointerClick,
    points: [
      'Close the page immediately and do NOT enter any OTP, PIN, password, card number, or personal details.',
      'If a file (.apk) downloaded, do not open or install it — delete it right away. If you installed an unknown app, uninstall it and scan your phone.',
      'If you typed a password, PIN, or card detail on that page, change your password immediately and contact your bank to block the card/UPI.',
    ],
  },
];

export function SafetyEducation() {
  const [activeTopicId, setActiveTopicId] = useState<string>(EDUCATION_TOPICS[0].id);
  const activeTopic =
    EDUCATION_TOPICS.find((t) => t.id === activeTopicId) ?? EDUCATION_TOPICS[0];
  const ActiveIcon = activeTopic.icon;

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
          Practical habits that stop SMS and WhatsApp scams before you lose money or data.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Plain-English Learning Panel */}
        <GlassPanel className="p-6 lg:col-span-7">
          <div
            role="tablist"
            aria-label="Safety education topics"
            className="flex flex-wrap gap-2 border-b border-sky-400/15 pb-4"
          >
            {EDUCATION_TOPICS.map((topic) => {
              const selected = topic.id === activeTopic.id;
              return (
                <button
                  key={topic.id}
                  id={`tab-${topic.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`panel-${topic.id}`}
                  onClick={() => setActiveTopicId(topic.id)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                    selected
                      ? 'border border-sky-400 bg-sky-500/20 text-white shadow-[0_0_16px_rgba(56,189,248,0.2)]'
                      : 'border border-slate-700/80 bg-slate-900/70 text-slate-300 hover:border-sky-400/40 hover:text-white'
                  }`}
                >
                  {topic.label}
                </button>
              );
            })}
          </div>

          <div
            id={`panel-${activeTopic.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTopic.id}`}
            className="mt-5 space-y-4"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
                <ActiveIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-white">{activeTopic.title}</h3>
                <p className="mt-1 text-sm text-slate-300">{activeTopic.summary}</p>
              </div>
            </div>

            <ul className="space-y-3 pt-1 text-sm leading-relaxed text-slate-200">
              {activeTopic.points.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </GlassPanel>

        {/* Emergency Response & India Cybercrime Reporting */}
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
              <span>Report Cybercrime in India (Official)</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              Call the 24x7 National Cyber Crime Helpline at{' '}
              <strong className="text-white">1930</strong> immediately for financial fraud, and
              file a detailed complaint on the official Ministry of Home Affairs portal:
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
