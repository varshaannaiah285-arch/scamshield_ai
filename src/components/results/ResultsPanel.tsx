import {
  AlertOctagon,
  AlertTriangle,
  Ban,
  Bot,
  CheckCircle2,
  Cpu,
  Eye,
  HelpCircle,
  Info,
  ListChecks,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type { AnalyzeApiError, FinalAssessment } from '../../engine/types';
import {
  ClassificationBadge,
  getClassificationMeta,
  getRiskLevelLabel,
} from '../ui/Badge';
import { GlassPanel } from '../ui/GlassPanel';
import { HighlightedMessage } from './HighlightedMessage';
import { UrlAnalysisCard } from './UrlAnalysisCard';

interface ResultsPanelProps {
  assessment: FinalAssessment | null;
  analyzedMessage: string;
  apiError: AnalyzeApiError | null;
  isHistoryPreview?: boolean;
}

export function ResultsPanel({
  assessment,
  analyzedMessage,
  apiError,
  isHistoryPreview = false,
}: ResultsPanelProps) {
  if (!assessment && !apiError) {
    return null;
  }

  // Error with no deterministic fallback
  if (!assessment && apiError) {
    return (
      <section aria-labelledby="results-error-heading" className="mt-8">
        <GlassPanel variant="danger" className="p-6">
          <div className="flex items-start gap-3">
            <AlertOctagon className="mt-0.5 h-6 w-6 shrink-0 text-red-400" aria-hidden="true" />
            <div>
              <h3 id="results-error-heading" className="text-lg font-bold text-white">
                Analysis Could Not Be Completed
              </h3>
              <p className="mt-1 text-sm text-red-100">{apiError.message}</p>
            </div>
          </div>
        </GlassPanel>
      </section>
    );
  }

  if (!assessment) return null;

  const meta = getClassificationMeta(assessment.classification);
  const isHighRisk =
    assessment.classification === 'likely_scam' ||
    assessment.riskLevel === 'high' ||
    assessment.riskLevel === 'critical';

  return (
    <section
      id="analysis-results"
      aria-labelledby="results-heading"
      className="mt-8 space-y-6"
    >
      {/* Honest API status / setup banner if Gemini did not run */}
      {apiError && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-400/45 bg-amber-950/35 p-4 text-sm text-amber-100"
        >
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold text-white">
              {apiError.setupRequired
                ? 'Gemini API Key Setup Required for Live AI Review'
                : 'Showing Offline Rule-Based & URL Pre-Check Only'}
            </p>
            <p className="text-xs leading-relaxed text-amber-100/90 sm:text-sm">
              {apiError.message}
            </p>
          </div>
        </div>
      )}

      {/* Prominent High-Risk Safety Warning */}
      {isHighRisk && (
        <div
          role="alert"
          className="glass-panel-danger flex items-start gap-3.5 rounded-2xl p-5"
        >
          <ShieldAlert className="mt-0.5 h-7 w-7 shrink-0 text-red-400" aria-hidden="true" />
          <div>
            <h3 className="text-base font-bold text-red-100 sm:text-lg">
              High Risk Warning — Pause Before Taking Any Action
            </h3>
            <p className="mt-1 text-sm text-red-100/90">
              This message contains strong indicators commonly used in scams. Do not click links,
              share OTPs/PINs, or send money. Verify independently using an official app or
              trusted number you look up yourself.
            </p>
          </div>
        </div>
      )}

      {/* Primary Summary Card */}
      <GlassPanel variant={meta.panelVariant} className="p-6 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <ClassificationBadge classification={assessment.classification} size="lg" />
              <span className="rounded-full border border-slate-500/40 bg-slate-900/75 px-3 py-1 text-xs font-semibold text-slate-200">
                {getRiskLevelLabel(assessment.riskLevel)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-950/60 px-3 py-1 text-xs text-sky-200">
                {assessment.aiStatus === 'verified' ? (
                  <>
                    <Bot className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                    <span>Hybrid AI ({assessment.aiModelUsed}) + Rules</span>
                  </>
                ) : (
                  <>
                    <Cpu className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                    <span>Deterministic Rules + URL Check Only</span>
                  </>
                )}
              </span>
            </div>

            <h3 id="results-heading" className="text-2xl font-bold text-white">
              {assessment.possibleScamType}
            </h3>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
              {assessment.summary}
            </p>
          </div>

          {/* Heuristic Score Meter */}
          <div className="w-full shrink-0 rounded-2xl border border-slate-600/40 bg-slate-950/70 p-4 lg:w-64">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
                Risk Indicator Score
              </span>
              <span className={`text-2xl font-extrabold ${meta.ringClass}`}>
                {assessment.riskScore}
                <span className="text-sm font-normal text-slate-400">/100</span>
              </span>
            </div>
            <div
              className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-800"
              role="progressbar"
              aria-valuenow={assessment.riskScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Heuristic risk indicator score"
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${meta.barClass}`}
                style={{ width: `${assessment.riskScore}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] leading-snug text-slate-400">
              {assessment.riskScoreLabel}. It reflects combined warning signs, not a statistically
              calibrated fraud probability.
            </p>
          </div>
        </div>
      </GlassPanel>

      {/* Two-Column Actionable Guidance: Recommended vs Avoid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <GlassPanel className="p-5 sm:p-6">
          <h4 className="flex items-center gap-2 text-base font-bold text-emerald-300">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <span>Recommended Safe Next Steps</span>
          </h4>
          <ul className="mt-3.5 space-y-2.5 text-sm text-slate-200">
            {assessment.recommendedActions.map((action, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <span>{action}</span>
              </li>
            ))}
          </ul>
        </GlassPanel>

        <GlassPanel className="p-5 sm:p-6">
          <h4 className="flex items-center gap-2 text-base font-bold text-red-300">
            <Ban className="h-5 w-5" aria-hidden="true" />
            <span>What You Should Avoid Doing</span>
          </h4>
          <ul className="mt-3.5 space-y-2.5 text-sm text-slate-200">
            {assessment.avoidActions.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-400"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </GlassPanel>
      </div>

      {/* Highlighted Message & Detected Indicators */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <GlassPanel className="p-5 sm:p-6">
          <h4 className="flex items-center gap-2 text-base font-bold text-white">
            <Eye className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <span>Highlighted Suspicious Phrases</span>
          </h4>
          <p className="mt-1 mb-3 text-xs text-slate-400">
            Key words or links that triggered warning rules or AI concern are highlighted below.
            {isHistoryPreview ? ' (Showing masked preview saved in local history.)' : ''}
          </p>
          <HighlightedMessage
            message={analyzedMessage}
            suspiciousPhrases={assessment.suspiciousPhrases}
          />
        </GlassPanel>

        <GlassPanel className="p-5 sm:p-6">
          <h4 className="flex items-center gap-2 text-base font-bold text-white">
            <ListChecks className="h-5 w-5 text-sky-400" aria-hidden="true" />
            <span>Detected Scam Indicators</span>
          </h4>
          <ul className="mt-3.5 space-y-2.5 text-sm text-slate-200">
            {assessment.detectedIndicators.map((indicator, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5"
              >
                <span
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sky-400"
                  aria-hidden="true"
                />
                <span>{indicator}</span>
              </li>
            ))}
          </ul>
        </GlassPanel>
      </div>

      {/* URL Inspection */}
      <GlassPanel className="p-5 sm:p-6">
        <h4 className="mb-3 text-base font-bold text-white">
          Safe Link (URL) Structural Analysis
        </h4>
        <UrlAnalysisCard urls={assessment.urls} />
      </GlassPanel>

      {/* Transparent Evidence Separation & Limitations */}
      <GlassPanel className="p-5 sm:p-6">
        <h4 className="flex items-center gap-2 text-base font-bold text-white">
          <HelpCircle className="h-5 w-5 text-sky-400" aria-hidden="true" />
          <span>Why the System Reached This Assessment</span>
        </h4>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h5 className="text-xs font-semibold tracking-wide text-sky-300 uppercase">
              Observed Evidence
            </h5>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
              {assessment.evidenceBreakdown.observedEvidence.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h5 className="text-xs font-semibold tracking-wide text-cyan-300 uppercase">
              AI Contextual Interpretation
            </h5>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
              {assessment.evidenceBreakdown.aiInterpretation.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h5 className="text-xs font-semibold tracking-wide text-amber-300 uppercase">
              Unverified Claims
            </h5>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
              {assessment.evidenceBreakdown.unverifiedClaims.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <h5 className="text-xs font-semibold tracking-wide text-slate-300 uppercase">
              Limitations &amp; Verification Guidance
            </h5>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
              {assessment.limitations.map((item, idx) => (
                <li key={idx}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>
      </GlassPanel>
    </section>
  );
}
