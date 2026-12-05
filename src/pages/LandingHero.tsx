import {
  ArrowDown,
  Briefcase,
  Cpu,
  KeyRound,
  Landmark,
  Link2,
  Package,
  Scale,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { HolographicGlobe } from '../components/ui/HolographicGlobe';

interface LandingHeroProps {
  onStartAnalyze: () => void;
  onLearnMore: () => void;
}

const SCAM_TYPES = [
  {
    icon: Landmark,
    title: 'Fake Bank & KYC Updates',
    desc: 'Messages claiming your bank account, PAN, or SIM will be blocked unless you click a link immediately.',
  },
  {
    icon: KeyRound,
    title: 'OTP & PIN Harvesting',
    desc: 'Tricks asking you to reply with an OTP, UPI PIN, ATM PIN, or password to claim a refund or unblock a card.',
  },
  {
    icon: Package,
    title: 'Courier & Customs Fees',
    desc: 'Alerts claiming a parcel is stuck at customs or needs a small redelivery fee through an unknown link.',
  },
  {
    icon: Briefcase,
    title: 'Job Registration Fees',
    desc: 'Part-time or work-from-home offers demanding upfront registration charges or security deposits.',
  },
  {
    icon: Scale,
    title: 'Police & Authority Threats',
    desc: 'Intimidating WhatsApp or SMS claims of arrest warrants, FIRs, or "digital arrest" demanding secrecy and payment.',
  },
  {
    icon: Trophy,
    title: 'Unexpected Prizes & Lotteries',
    desc: 'Announcements that you won cash rewards or lotteries you never entered, often hiding advance-fee traps.',
  },
];

export function LandingHero({ onStartAnalyze, onLearnMore }: LandingHeroProps) {
  return (
    <>
      <section id="top" className="pt-8 pb-12 sm:pt-12 sm:pb-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 xl:gap-10">
          <div className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-500/10 px-3.5 py-1.5 text-xs font-semibold text-sky-200">
              <ShieldCheck className="h-4 w-4 text-sky-400" aria-hidden="true" />
              <span>Focused on The Approach Stage &middot; SMS &amp; WhatsApp</span>
            </div>

            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl">
              Don&apos;t let a message become your next mistake.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              ScamShield AI checks suspicious SMS and WhatsApp messages before you click a link,
              share an OTP, or send money. Get plain-English explanations of why a message looks
              risky and clear, safe next steps.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={onStartAnalyze}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-[0_0_26px_rgba(34,211,238,0.38)] transition hover:from-sky-400 hover:to-cyan-300 sm:text-base"
              >
                <span>Analyse a Message</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onLearnMore}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-sky-400/35 bg-slate-900/75 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:border-sky-300/60 hover:bg-sky-950/60 sm:text-base"
              >
                <span>Learn How It Works</span>
              </button>
            </div>

            <p className="text-xs leading-relaxed text-slate-400">
              Built for everyday users, parents, students, and job seekers. No account or login
              required. Note: No AI system can guarantee 100% scam detection.
            </p>
          </div>

          <div className="lg:col-span-7">
            <HolographicGlobe />
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="scroll-mt-24 py-12"
      >
        <div className="mb-8 max-w-2xl">
          <h2
            id="how-it-works-heading"
            className="text-2xl font-bold text-white sm:text-3xl"
          >
            How ScamShield AI Checks a Message
          </h2>
          <p className="mt-2 text-sm text-slate-300 sm:text-base">
            Instead of guessing from a single word, ScamShield AI combines three transparent
            layers of inspection before giving advice.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          <GlassPanel className="p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
              <Cpu className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-white">
              1. Deterministic Fraud Rules
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Scans for classic social-engineering tactics like OTP requests, account suspension
              threats, fake KYC urgency, job fees, and secrecy demands without relying on one
              isolated keyword.
            </p>
          </GlassPanel>

          <GlassPanel className="p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
              <Link2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-white">
              2. Safe URL Structure Check
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Extracts links safely without visiting them. Flags shortened URLs, raw IP addresses,
              lookalike characters, and brand words used on unofficial domains.
            </p>
          </GlassPanel>

          <GlassPanel className="p-6">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold text-white">
              3. Google Gemini Context &amp; Policy
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Sends the message securely from the server to Google Gemini to evaluate manipulation,
              impersonation, and contradictions, then combines evidence under strict safety rules.
            </p>
          </GlassPanel>
        </div>
      </section>

      <section aria-labelledby="scam-types-heading" className="py-10">
        <div className="mb-8 max-w-2xl">
          <h2
            id="scam-types-heading"
            className="text-2xl font-bold text-white sm:text-3xl"
          >
            Common Scams at the Approach Stage
          </h2>
          <p className="mt-2 text-sm text-slate-300 sm:text-base">
            Most financial and identity frauds begin with a single persuasive SMS or WhatsApp
            message designed to trigger panic or excitement. Stopping to verify protects you
            before any harm happens.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SCAM_TYPES.map((item) => {
            const Icon = item.icon;
            return (
              <GlassPanel key={item.title} className="p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-500/10 text-sky-300">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-white sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {item.desc}
                    </p>
                  </div>
                </div>
              </GlassPanel>
            );
          })}
        </div>
      </section>
    </>
  );
}
