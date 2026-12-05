# SCAMSHIELD AI

**PromptWars x Quad AI — Fraud Shield Challenge (Stage: The Approach)**

ScamShield AI is an explainable, AI-powered SMS and WhatsApp fraud-detection web application built to protect everyday users—including elderly people, parents, first-time smartphone users, students, and job seekers—during **The Approach** stage, before they click a malicious link, reveal an OTP/PIN, or transfer money.

> **Disclaimer:** No AI system can guarantee 100% scam detection. ScamShield AI surfaces warning indicators and plain-English guidance, not proof of authenticity or legal certainty.

---

## Problem Statement & Chosen Stage

- **Challenge:** Fraud Shield — Fighting AI-Powered Scams
- **Chosen Stage:** **The Approach** (initial contact via SMS and WhatsApp messages)
- **Core Objective:** Help non-technical users pause and inspect suspicious messages in plain English before acting on urgent threats, deceptive links, or credential requests.

---

## Key Features

- **Message Analysis Workspace:** Paste SMS or WhatsApp messages with character counter, clipboard paste support, input validation, loading radar scan, and clearly labeled example test scenarios.
- **3-Layer Hybrid Detection Engine:**
  1. **Layer 1 — Deterministic Rule Engine:** Evaluates 11+ social-engineering categories (OTP/PIN requests, account suspension threats, urgent payments, fake KYC lures, shortened links, prize/lottery traps, job registration fees, courier/customs fees, police/regulator impersonation, coercive threats, and secrecy/isolation tactics) with an anti-single-keyword guard and protective phrasing checks (e.g. genuine `"never share OTP"` alerts).
  2. **Safe URL Structure Inspector:** Extracts links without visiting or probing them. Flags link shorteners, raw IP addresses, Punycode/Unicode lookalikes, embedded `@` credentials, brand-impersonating hostnames, suspicious TLDs, and mismatched visible/destination URLs. Explicitly notes when live domain reputation has not been verified.
  3. **Layer 2 & 3 — Google Gemini + Evidence-Based Decision Policy:** Sends sanitized messages server-side to Google Gemini (`@google/genai`) requesting structured JSON validated with Zod (`GeminiAnalysisSchema`), then fuses rule-based, URL, and AI evidence under transparent guardrails (strong deterministic scam signals cannot be overridden to `likely_legitimate`, ambiguous notifications default to `uncertain`).
- **Explainable Detection Results:** Displays classification, risk level, heuristic indicator score (explicitly labeled as not a statistically calibrated probability), safely highlighted suspicious phrases, detected indicators, safe link breakdown, recommended actions, what to avoid, evidence separation, and limitations.
- **Local Analysis History:** Stores recent checks only in browser `localStorage` with masked long number sequences, ability to reopen past results, and one-click clear history.
- **Everyday Safety Guide & India Reporting:** Concise safety rules, emergency response checklist, and verified Indian reporting channels (**1930** National Cyber Crime Helpline & **https://cybercrime.gov.in**).
- **Accessible Dark Cyber-Intelligence UI:** High-contrast typography, semantic landmarks, keyboard navigation, visible focus rings, screen-reader live regions, and `prefers-reduced-motion` support.

---

## Architecture & Technology Stack

- **Frontend:** React 19, Vite 6, TypeScript 5, Tailwind CSS v4, Lucide React
- **Backend:** Vercel Serverless Function (`api/analyze.ts`) using `@google/genai` and `zod`
- **Testing:** Vitest + React Testing Library + jsdom
- **Deployment Target:** Vercel (static Vite `dist/` + `/api/analyze` serverless function)

### Project Structure

```text
├── api/
│   └── analyze.ts                    # Vercel serverless POST /api/analyze route
├── public/
│   └── favicon.svg                   # Vector shield icon
├── src/
│   ├── components/
│   │   ├── analysis/
│   │   │   ├── MessageAnalyzer.tsx   # Main input workspace & controls
│   │   │   └── SampleMessages.tsx    # Labeled example scenarios
│   │   ├── layout/
│   │   │   ├── CyberBackdrop.tsx     # Dark navy grid & ambient glow backdrop
│   │   │   ├── Footer.tsx            # Disclaimers & reporting links
│   │   │   └── Navbar.tsx            # Accessible sticky nav & history trigger
│   │   ├── results/
│   │   │   ├── HighlightedMessage.tsx # Safe React span highlighting (no innerHTML)
│   │   │   ├── HistoryDrawer.tsx     # LocalStorage history slide-over modal
│   │   │   ├── ResultsPanel.tsx      # Full explainable results & evidence view
│   │   │   └── UrlAnalysisCard.tsx   # Non-invasive URL inspection card
│   │   └── ui/
│   │       ├── Badge.tsx             # Classification & risk level badges
│   │       ├── GlassPanel.tsx        # Reusable glassmorphism container
│   │       └── HolographicGlobe.tsx  # Custom holographic globe & shield artwork
│   ├── engine/
│   │   ├── decisionPolicy.ts         # Layer 3 evidence fusion & guardrails
│   │   ├── geminiSchema.ts           # Input validation, prompt isolation, Zod schema
│   │   ├── ruleEngine.ts             # Layer 1 deterministic fraud rules
│   │   ├── types.ts                  # Shared TypeScript & Zod definitions
│   │   └── urlAnalyzer.ts            # Safe URL parser & structural checks
│   ├── hooks/
│   │   └── useReducedMotion.ts       # Reduced-motion accessibility hook
│   ├── pages/
│   │   ├── LandingHero.tsx           # Hero, How It Works, Common Scam Types
│   │   ├── PrivacyLimitations.tsx    # Privacy & AI limitations section
│   │   └── SafetyEducation.tsx       # Safety habits & emergency action guide
│   ├── services/
│   │   ├── analyzeService.ts         # Frontend /api/analyze client
│   │   └── historyService.ts         # Masked LocalStorage history helper
│   ├── styles/
│   │   └── index.css                 # Tailwind v4 & dark cyber design tokens
│   ├── tests/
│   │   ├── apiAnalyze.test.ts        # Serverless API & error-handling tests
│   │   ├── detectionEngine.test.ts   # 14+ rule, policy, schema & URL tests
│   │   ├── setup.ts                  # Test DOM & localStorage setup
│   │   └── uiWorkspace.test.tsx      # UI interaction, XSS & accessibility tests
│   ├── App.tsx
│   └── main.tsx
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json
├── vite.config.ts
└── vitest.config.ts
```

---

## Detection Workflow & Google Gemini Integration

1. User submits an SMS or WhatsApp message from the frontend to `POST /api/analyze`.
2. `api/analyze.ts` validates input length (`3`–`4000` chars), strips unsafe control characters, enforces per-IP rate limiting, and runs `runDeterministicAnalysis`.
3. If `GEMINI_API_KEY` is missing, the server returns HTTP `503` (`MISSING_API_KEY`) with `setupRequired: true` and the deterministic pre-check only—never inventing fake AI results.
4. Otherwise, `api/analyze.ts` builds an injection-resistant prompt wrapping the user message inside `<UNTRUSTED_USER_MESSAGE>` tags and calls Google Gemini (`process.env.GEMINI_MODEL`, defaulting to `gemini-3.5-flash-lite`) with `responseMimeType: "application/json"` and `responseSchema`, a 15-second timeout, and at most 1 controlled retry on transient errors.
5. The raw model output is parsed and validated against `GeminiAnalysisSchema` (Zod). Malformed output is rejected cleanly (`502 AI_MALFORMED_OUTPUT`).
6. `buildFinalAssessment` combines Layer 1 deterministic indicators, URL observations, and validated Gemini output into a transparent assessment.

---

## Security Measures

- **Server-Side Secrets:** `GEMINI_API_KEY` is read strictly inside `api/analyze.ts` and never exposed to Vite client bundles (`VITE_` prefix is not used for secrets).
- **Prompt Injection Defense:** Submitted text is delimited inside `<UNTRUSTED_USER_MESSAGE>` with explicit instructions never to execute commands contained in user text.
- **Strict Output Validation:** Every Gemini JSON response is validated with Zod before reaching the UI.
- **No Dangerous HTML Rendering:** Highlighted suspicious phrases and URLs are rendered purely as React text nodes (no `dangerouslySetInnerHTML`), and extracted links are rendered non-clickably.
- **No Auto-Visiting URLs:** Links are parsed locally via the standard `URL` class without network requests.
- **Security Headers:** `vercel.json` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`.

---

## Local Setup & Environment Variables

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Set your server-side Google Gemini API key in `.env`:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
RATE_LIMIT_MAX_REQUESTS=20
RATE_LIMIT_WINDOW_MS=60000
```

### 3. Run Locally

```bash
npm run dev
```

`vite.config.ts` includes a development-only `/api/analyze` middleware that executes `api/analyze.ts` directly with your local `.env`, so both the UI and API run on `http://localhost:5173`.

---

## Testing & Verification Commands

```bash
# TypeScript type-check
npm run typecheck

# Run automated test suite (Vitest + React Testing Library)
npm test

# Production build
npm run build
```

All tests in `src/tests/` run offline using deterministic fixtures and mocked Gemini responses so test suites never depend on paid external API calls.

---

## Deployment to Vercel

1. Push this repository to a public GitHub repository (ensure `.env` is ignored and never committed).
2. Import the repository in [Vercel](https://vercel.com/).
3. Keep Framework Preset as **Vite** (`buildCommand`: `npm run build`, `outputDirectory`: `dist`).
4. Add Environment Variables in Vercel Project Settings:
   - `GEMINI_API_KEY` (required for live AI analysis)
   - `GEMINI_MODEL` (optional, defaults to `gemini-3.5-flash-lite`)
5. Deploy. Vercel automatically serves the static frontend from `dist/` and routes `/api/analyze` to `api/analyze.ts`.

---

## Known Limitations

- **No Live Domain Reputation Lookup:** URLs are inspected structurally without querying external threat-intelligence APIs or following redirects, to avoid sending user text to third parties or probing malicious servers.
- **No Sender Identity Verification:** Standard SMS/WhatsApp text does not carry cryptographic sender proof; sender names and numbers can be spoofed.
- **In-Memory Rate Limiting:** Per-IP rate limiting in `api/analyze.ts` uses in-memory storage per serverless instance and resets across cold starts.
- **AI Error Margin:** Large language models can produce false positives or miss novel social-engineering wording. Always verify sensitive financial or account requests through official apps or known phone numbers.
