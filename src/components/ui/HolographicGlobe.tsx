import {
  AlertTriangle,
  Fingerprint,
  Globe,
  KeyRound,
  Link2,
  Lock,
  MessageSquareWarning,
  Shield,
  ShieldAlert,
} from 'lucide-react';

export function HolographicGlobe() {
  return (
    <div
      className="relative mx-auto flex w-full max-w-[580px] flex-col items-center justify-center py-6 select-none"
      aria-hidden="true"
    >
      {/* Ambient cyan radial glow */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl sm:h-80 sm:w-80" />
      </div>

      {/* Floating Threat Cards — Left & Right (Inspired by Reference Visual) */}
      <div className="relative z-10 flex w-full items-center justify-center">
        {/* Left Floating Cards (Desktop/Tablet) */}
        <div className="hidden flex-col gap-3 sm:flex sm:mr-3 lg:mr-5">
          <div className="glass-panel animate-float-slow flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs shadow-lg">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
              <KeyRound className="h-4 w-4" />
            </span>
            <div>
              <div className="font-semibold text-slate-100">OTP Traps</div>
              <div className="text-[11px] text-slate-400">Credential Theft</div>
            </div>
            <AlertTriangle className="ml-1 h-4 w-4 text-red-400" />
          </div>

          <div className="glass-panel flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs shadow-lg">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
              <MessageSquareWarning className="h-4 w-4" />
            </span>
            <div>
              <div className="font-semibold text-slate-100">Fake Bank KYC</div>
              <div className="text-[11px] text-slate-400">Urgent Threats</div>
            </div>
            <AlertTriangle className="ml-1 h-4 w-4 text-red-400" />
          </div>

          <div className="glass-panel flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs shadow-lg">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div>
              <div className="font-semibold text-slate-100">Impersonation</div>
              <div className="text-[11px] text-slate-400">Coercive Claims</div>
            </div>
            <AlertTriangle className="ml-1 h-4 w-4 text-red-400" />
          </div>
        </div>

        {/* Central Holographic Globe + Shield + Lock */}
        <div className="relative flex h-60 w-60 shrink-0 items-center justify-center xl:h-68 xl:w-68">
          {/* Top orbiting icons */}
          <div className="glass-panel absolute -top-3 left-10 flex h-8 w-8 items-center justify-center rounded-full text-cyan-300">
            <Fingerprint className="h-4 w-4" />
          </div>
          <div className="glass-panel absolute -top-2 right-10 flex h-8 w-8 items-center justify-center rounded-full text-cyan-300">
            <Shield className="h-4 w-4" />
          </div>
          <div className="glass-panel absolute bottom-5 right-2 flex h-8 w-8 items-center justify-center rounded-full text-cyan-300">
            <Lock className="h-4 w-4" />
          </div>

          {/* Outer holographic wireframe SVG globe */}
          <svg
            viewBox="0 0 240 240"
            className="h-full w-full drop-shadow-[0_0_24px_rgba(34,211,238,0.35)]"
            fill="none"
          >
            <defs>
              <radialGradient id="globeCore" cx="50%" cy="45%" r="50%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.28" />
                <stop offset="65%" stopColor="#0369a1" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#020617" stopOpacity="0.65" />
              </radialGradient>
              <linearGradient id="shieldStroke" x1="80" y1="60" x2="160" y2="175" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="100%" stopColor="#0284c7" />
              </linearGradient>
            </defs>

            {/* Outer dashed orbit ring */}
            <circle
              cx="120"
              cy="115"
              r="98"
              stroke="#38bdf8"
              strokeOpacity="0.28"
              strokeWidth="1"
              strokeDasharray="4 6"
            />

            {/* Main sphere */}
            <circle
              cx="120"
              cy="115"
              r="84"
              fill="url(#globeCore)"
              stroke="#38bdf8"
              strokeOpacity="0.6"
              strokeWidth="1.5"
            />

            {/* Latitude & longitude ellipses */}
            <ellipse cx="120" cy="115" rx="84" ry="26" stroke="#38bdf8" strokeOpacity="0.25" strokeWidth="1" />
            <ellipse cx="120" cy="115" rx="84" ry="54" stroke="#38bdf8" strokeOpacity="0.18" strokeWidth="1" />
            <ellipse cx="120" cy="115" rx="46" ry="84" stroke="#38bdf8" strokeOpacity="0.24" strokeWidth="1" />
            <ellipse cx="120" cy="115" rx="20" ry="84" stroke="#38bdf8" strokeOpacity="0.18" strokeWidth="1" />
            <line x1="120" y1="31" x2="120" y2="199" stroke="#38bdf8" strokeOpacity="0.2" strokeWidth="1" />

            {/* Network lines connecting red threat hotspots */}
            <path
              d="M66 90 L102 68 L156 80 L174 134 L142 162 L76 148 Z"
              stroke="#f87171"
              strokeOpacity="0.45"
              strokeWidth="1"
              strokeDasharray="3 3"
            />

            {/* Threat hotspot nodes */}
            <circle cx="66" cy="90" r="4" fill="#ef4444" />
            <circle cx="66" cy="90" r="8" fill="#ef4444" fillOpacity="0.22" />
            <circle cx="156" cy="80" r="4" fill="#ef4444" />
            <circle cx="156" cy="80" r="8" fill="#ef4444" fillOpacity="0.22" />
            <circle cx="174" cy="134" r="3.5" fill="#fbbf24" />
            <circle cx="76" cy="148" r="3.5" fill="#ef4444" />

            {/* Cyan network nodes */}
            <circle cx="102" cy="68" r="2.5" fill="#38bdf8" />
            <circle cx="142" cy="162" r="2.5" fill="#38bdf8" />

            {/* Central Shield */}
            <path
              d="M120 66 L154 80 V110 C154 133 139 152 120 160 C101 152 86 133 86 110 V80 L120 66 Z"
              fill="#071630"
              fillOpacity="0.92"
              stroke="url(#shieldStroke)"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path
              d="M120 74 L147 85 V109 C147 128 135 144 120 151 C105 144 93 128 93 109 V85 L120 74 Z"
              stroke="#38bdf8"
              strokeOpacity="0.3"
              strokeWidth="1"
            />

            {/* Central Padlock inside Shield */}
            <rect x="108" y="109" width="24" height="20" rx="4" fill="#38bdf8" />
            <path
              d="M113 109 V102 C113 98.1 116.1 95 120 95 C123.9 95 127 98.1 127 102 V109"
              stroke="#7dd3fc"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <circle cx="120" cy="119" r="2.4" fill="#071630" />
          </svg>

          {/* Holographic Base Pedestal */}
          <div className="pointer-events-none absolute -bottom-2 flex flex-col items-center">
            <div className="animate-pulse-ring h-6 w-48 rounded-[100%] border border-cyan-400/60 bg-cyan-400/15 shadow-[0_0_24px_rgba(34,211,238,0.55)]" />
            <div className="-mt-4 h-4 w-32 rounded-[100%] border border-sky-300/70 bg-sky-400/20" />
          </div>
        </div>

        {/* Right Floating Cards (Desktop/Tablet) */}
        <div className="hidden flex-col gap-3 sm:flex sm:ml-3 lg:ml-5">
          <div className="glass-panel animate-float-slow flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs shadow-lg">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
              <Globe className="h-4 w-4" />
            </span>
            <div>
              <div className="font-semibold text-slate-100">Exposed Links</div>
              <div className="text-[11px] text-slate-400">Lookalike URLs</div>
            </div>
            <AlertTriangle className="ml-1 h-4 w-4 text-red-400" />
          </div>

          <div className="glass-panel flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs shadow-lg">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-300">
              <Link2 className="h-4 w-4" />
            </span>
            <div>
              <div className="font-semibold text-slate-100">Shortened URLs</div>
              <div className="text-[11px] text-slate-400">Hidden Targets</div>
            </div>
            <AlertTriangle className="ml-1 h-4 w-4 text-amber-400" />
          </div>
        </div>
      </div>

      {/* Compact threat pills on mobile screens */}
      <div className="mt-6 flex flex-wrap justify-center gap-2 sm:hidden">
        <span className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-slate-200">
          <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
          OTP &amp; KYC Traps
        </span>
        <span className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-slate-200">
          <Link2 className="h-3.5 w-3.5 text-amber-400" />
          Deceptive Links
        </span>
        <span className="glass-panel inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-slate-200">
          <ShieldAlert className="h-3.5 w-3.5 text-cyan-300" />
          Approach Protection
        </span>
      </div>
    </div>
  );
}
