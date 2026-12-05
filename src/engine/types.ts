import { z } from 'zod';

export type MessageChannel = 'sms' | 'whatsapp' | 'other';

export type Classification =
  | 'likely_scam'
  | 'suspicious'
  | 'uncertain'
  | 'likely_legitimate';

export type RiskLevel = 'critical' | 'high' | 'medium' | 'low' | 'unknown';

export type EvidenceSource = 'rule_engine' | 'url_inspector' | 'gemini_ai';

export interface DeterministicIndicator {
  id: string;
  category:
    | 'credential_request'
    | 'account_threat'
    | 'urgent_payment'
    | 'kyc_lure'
    | 'shortened_url'
    | 'prize_lottery'
    | 'job_fee'
    | 'courier_customs'
    | 'authority_impersonation'
    | 'coercive_threat'
    | 'secrecy_isolation'
    | 'url_anomaly'
    | 'legitimate_context';
  title: string;
  description: string;
  matchedPhrases: string[];
  severity: 'high' | 'medium' | 'low' | 'benign';
  weight: number;
}

export interface UrlFinding {
  rawUrl: string;
  normalizedUrl: string | null;
  hostname: string | null;
  protocol: string | null;
  isValidUrl: boolean;
  isShortener: boolean;
  isIpAddress: boolean;
  hasUnicodeLookalike: boolean;
  hasPunycode: boolean;
  hasSuspiciousTld: boolean;
  hasBrandImpersonationHint: boolean;
  hasCredentialsInUrl: boolean;
  hasMismatchHint: boolean;
  flags: string[];
  reputationNote: string;
}

export interface DeterministicAnalysis {
  channel: MessageChannel;
  charCount: number;
  indicators: DeterministicIndicator[];
  suspiciousPhrases: string[];
  urls: UrlFinding[];
  heuristicScore: number;
  hasStrongScamSignals: boolean;
  hasModerateSignals: boolean;
  hasLegitimateSignals: boolean;
  hasMissingVerificationContext: boolean;
  possibleScamTypes: string[];
}

export const GeminiAnalysisSchema = z.object({
  classification: z.enum([
    'likely_scam',
    'suspicious',
    'uncertain',
    'likely_legitimate',
  ]),
  risk_level: z.enum(['critical', 'high', 'medium', 'low', 'unknown']),
  summary: z.string().min(1).max(1000),
  risk_score: z.number().min(0).max(100),
  risk_score_label: z.string().min(1).max(160),
  detected_indicators: z.array(z.string().max(240)).max(20),
  suspicious_phrases: z.array(z.string().max(200)).max(20),
  possible_scam_type: z.string().max(160),
  reasoning: z.array(z.string().max(400)).max(15),
  recommended_actions: z.array(z.string().max(300)).max(12),
  limitations: z.array(z.string().max(300)).max(12),
});

export type GeminiAnalysisResponse = z.infer<typeof GeminiAnalysisSchema>;

export interface EvidenceBreakdown {
  observedEvidence: string[];
  suspiciousIndicators: string[];
  aiInterpretation: string[];
  unverifiedClaims: string[];
}

export interface FinalAssessment {
  classification: Classification;
  riskLevel: RiskLevel;
  riskScore: number;
  riskScoreLabel: string;
  summary: string;
  possibleScamType: string;
  detectedIndicators: string[];
  suspiciousPhrases: string[];
  avoidActions: string[];
  recommendedActions: string[];
  limitations: string[];
  evidenceBreakdown: EvidenceBreakdown;
  urls: UrlFinding[];
  deterministic: DeterministicAnalysis;
  aiAnalysis: GeminiAnalysisResponse | null;
  aiStatus: 'verified' | 'unavailable' | 'not_configured' | 'malformed_fallback';
  aiModelUsed: string | null;
  analyzedAt: string;
}

export interface AnalyzeRequestPayload {
  message: string;
  channel: MessageChannel;
}

export interface AnalyzeApiSuccess {
  ok: true;
  assessment: FinalAssessment;
}

export interface AnalyzeApiError {
  ok: false;
  errorCode:
    | 'INVALID_INPUT'
    | 'MISSING_API_KEY'
    | 'RATE_LIMITED'
    | 'AI_UNAVAILABLE'
    | 'AI_MALFORMED_OUTPUT'
    | 'INTERNAL_ERROR';
  message: string;
  setupRequired?: boolean;
  deterministicFallback?: DeterministicAnalysis;
}

export type AnalyzeApiResponse = AnalyzeApiSuccess | AnalyzeApiError;

export interface HistoryEntry {
  id: string;
  analyzedAt: string;
  channel: MessageChannel;
  messagePreview: string;
  classification: Classification;
  riskLevel: RiskLevel;
  riskScore: number;
  possibleScamType: string;
  assessment: FinalAssessment;
}
