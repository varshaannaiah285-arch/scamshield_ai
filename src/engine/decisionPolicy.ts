import type {
  Classification,
  DeterministicAnalysis,
  EvidenceBreakdown,
  FinalAssessment,
  GeminiAnalysisResponse,
  RiskLevel,
} from './types.js';

const SCORE_LABEL = 'Heuristic indicator score, not a probability';

const BASE_LIMITATIONS = [
  'This assessment is an automated risk indicator, not a guarantee of safety or proof of fraud.',
  'ScamShield AI cannot cryptographically verify who actually sent an SMS or WhatsApp message.',
  'Sender names and phone numbers can be spoofed; always verify using official apps or numbers you find yourself.',
];

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const clean = item.trim();
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      out.push(clean);
    }
  }
  return out;
}

function buildAvoidActions(
  classification: Classification,
  deterministic: DeterministicAnalysis,
): string[] {
  const actions: string[] = [];
  if (classification === 'likely_scam' || classification === 'suspicious') {
    actions.push('Do not click any links or download attachments in this message.');
    actions.push('Do not reply with OTPs, PINs, passwords, CVV numbers, or bank details.');
    actions.push('Do not transfer money, pay fees, or scan QR codes sent by an unverified contact.');
    if (deterministic.urls.length > 0) {
      actions.push('Do not log in to your bank or email through the web link inside this message.');
    }
  } else if (classification === 'uncertain') {
    actions.push('Do not share personal information or click links until you verify independently.');
    actions.push('Do not call back phone numbers listed inside an unexpected message.');
  } else {
    actions.push('Still avoid sharing sensitive OTPs, PINs, or passwords in any chat or SMS.');
  }
  return actions;
}

function buildFallbackRecommendations(classification: Classification): string[] {
  if (classification === 'likely_scam') {
    return [
      'Ignore the message and block or report the sender in your SMS or WhatsApp app.',
      'If this claims to be your bank, courier, or employer, open their official app or website directly to check.',
      'If you already shared an OTP, PIN, or sent money, contact your bank immediately and report to cybercrime.gov.in or helpline 1930 (India).',
    ];
  }
  if (classification === 'suspicious') {
    return [
      'Pause before acting — verify the claim directly through the organization\'s official app or customer care number.',
      'Ask a trusted family member or friend for a second opinion if you feel pressured.',
    ];
  }
  if (classification === 'uncertain') {
    return [
      'Verify independently using an official app or known phone number before replying or clicking anything.',
      'Check whether you were expecting this message or transaction.',
    ];
  }
  return [
    'No strong scam triggers were found, but verify unexpected requests through a trusted channel.',
  ];
}

function resolveDecision(
  deterministic: DeterministicAnalysis,
  ai: GeminiAnalysisResponse | null,
): {
  classification: Classification;
  riskLevel: RiskLevel;
  riskScore: number;
  summary: string;
} {
  const nonBenign = deterministic.indicators.filter((i) => i.severity !== 'benign');

  // Case 1: Gemini response is available and validated
  if (ai) {
    // Policy Guard A: Strong verified deterministic scam indicators cannot be overridden to "likely_legitimate"
    if (deterministic.hasStrongScamSignals) {
      const classification: Classification =
        ai.classification === 'likely_scam' || deterministic.heuristicScore >= 65
          ? 'likely_scam'
          : 'suspicious';
      const riskScore = Math.min(
        100,
        Math.max(
          deterministic.heuristicScore,
          Math.round(ai.risk_score),
          classification === 'likely_scam' ? 75 : 55,
        ),
      );
      const hasSevereDirectHarmSignal = deterministic.indicators.some(
        (i) =>
          i.category === 'credential_request' || i.category === 'coercive_threat',
      );
      const riskLevel: RiskLevel =
        classification === 'likely_scam'
          ? riskScore >= 85 || ai.risk_level === 'critical' || hasSevereDirectHarmSignal
            ? 'critical'
            : 'high'
          : 'medium';
      return {
        classification,
        riskLevel,
        riskScore,
        summary: ai.summary,
      };
    }

    // Policy Guard B: Moderate deterministic signals prevent "likely_legitimate"
    if (deterministic.hasModerateSignals && ai.classification === 'likely_legitimate') {
      return {
        classification: 'suspicious',
        riskLevel: 'medium',
        riskScore: Math.max(40, deterministic.heuristicScore),
        summary: `${ai.summary} However, automated checks still spotted warning signs that warrant caution.`,
      };
    }

    // Policy Guard C: Contradictory or limited context (e.g., ambiguous bank message)
    if (
      deterministic.hasMissingVerificationContext &&
      ai.classification === 'likely_legitimate'
    ) {
      return {
        classification: 'uncertain',
        riskLevel: 'unknown',
        riskScore: Math.max(25, Math.min(45, Math.round(ai.risk_score))),
        summary:
          'This message mentions sensitive account or verification details without enough context to confirm it is genuine. Treat it as unverified until checked directly.',
      };
    }

    // Otherwise align cleanly with AI + bounded deterministic context
    const blendedScore =
      nonBenign.length > 0
        ? Math.round(ai.risk_score * 0.65 + deterministic.heuristicScore * 0.35)
        : Math.round(ai.risk_score);

    return {
      classification: ai.classification,
      riskLevel: ai.risk_level,
      riskScore: Math.max(0, Math.min(100, blendedScore)),
      summary: ai.summary,
    };
  }

  // Case 2: Deterministic Fallback (Gemini unavailable / unconfigured / malformed)
  if (deterministic.hasStrongScamSignals) {
    const score = Math.max(70, deterministic.heuristicScore);
    const hasSevereSignal = deterministic.indicators.some(
      (i) =>
        i.category === 'credential_request' || i.category === 'coercive_threat',
    );
    return {
      classification: 'likely_scam',
      riskLevel: score >= 85 || hasSevereSignal ? 'critical' : 'high',
      riskScore: score,
      summary:
        'Multiple high-risk scam patterns were found by our rule engine (AI contextual analysis is currently unavailable). Treat this message as highly suspicious.',
    };
  }

  if (deterministic.hasModerateSignals) {
    return {
      classification: 'suspicious',
      riskLevel: 'medium',
      riskScore: Math.max(40, deterministic.heuristicScore),
      summary:
        'Automated pattern checks found warning signs commonly used in scams. Live AI review was unavailable, so verify carefully before acting.',
    };
  }

  if (deterministic.hasMissingVerificationContext || !deterministic.hasLegitimateSignals) {
    return {
      classification: 'uncertain',
      riskLevel: 'unknown',
      riskScore: Math.max(15, deterministic.heuristicScore),
      summary:
        'No obvious rule-based scam triggers were detected, but live AI contextual analysis was unavailable and sender identity cannot be verified.',
    };
  }

  return {
    classification: 'likely_legitimate',
    riskLevel: 'low',
    riskScore: deterministic.heuristicScore,
    summary:
      'No fraud indicators were matched by rule-based checks, though live AI analysis was unavailable and authenticity is not guaranteed.',
  };
}

export function buildFinalAssessment(params: {
  deterministic: DeterministicAnalysis;
  aiAnalysis: GeminiAnalysisResponse | null;
  aiStatus: FinalAssessment['aiStatus'];
  aiModelUsed: string | null;
}): FinalAssessment {
  const { deterministic, aiAnalysis, aiStatus, aiModelUsed } = params;
  const decision = resolveDecision(deterministic, aiAnalysis);

  const nonBenignIndicators = deterministic.indicators.filter(
    (i) => i.severity !== 'benign',
  );

  const observedEvidence: string[] = [];
  observedEvidence.push(
    `Analysed ${deterministic.charCount} characters submitted via ${deterministic.channel.toUpperCase()} context.`,
  );
  if (deterministic.urls.length > 0) {
    observedEvidence.push(
      `Extracted ${deterministic.urls.length} link(s) safely without opening or visiting them.`,
    );
    for (const url of deterministic.urls) {
      if (url.flags.length > 0) {
        observedEvidence.push(`Link "${url.rawUrl}": ${url.flags.join('; ')}.`);
      } else {
        observedEvidence.push(`Link "${url.rawUrl}" parsed cleanly (domain reputation unverified).`);
      }
    }
  } else {
    observedEvidence.push('No web links (URLs) were detected in the message.');
  }

  const suspiciousIndicators = dedupeStrings([
    ...nonBenignIndicators.map((i) => `${i.title}: ${i.description}`),
    ...(aiAnalysis?.detected_indicators ?? []),
  ]);

  const aiInterpretation = aiAnalysis
    ? dedupeStrings(aiAnalysis.reasoning)
    : [
        'Live Gemini AI contextual review did not run for this result; assessment relies strictly on transparent deterministic rules and URL structure checks.',
      ];

  const unverifiedClaims = [
    'The sender\'s true identity, phone number ownership, and organization affiliation are not cryptographically verified.',
    ...(deterministic.urls.length > 0
      ? ['Live website reputation and destination redirects behind links have not been checked.']
      : []),
  ];

  const evidenceBreakdown: EvidenceBreakdown = {
    observedEvidence,
    suspiciousIndicators:
      suspiciousIndicators.length > 0
        ? suspiciousIndicators
        : ['No clear scam indicators were identified in the text.'],
    aiInterpretation,
    unverifiedClaims,
  };

  const suspiciousPhrases = dedupeStrings([
    ...deterministic.suspiciousPhrases,
    ...(aiAnalysis?.suspicious_phrases ?? []),
  ]);

  const rawAiScamType = aiAnalysis?.possible_scam_type?.trim() ?? '';
  const normalizedAiScamType = /^(?:none|n\/a|na|not applicable|no scam)$/i.test(
    rawAiScamType,
  )
    ? ''
    : rawAiScamType;

  const possibleScamType =
    normalizedAiScamType ||
    deterministic.possibleScamTypes[0] ||
    (decision.classification === 'likely_legitimate'
      ? 'No specific scam pattern identified'
      : 'Unverified / Potential Social Engineering');

  const recommendedActions = dedupeStrings([
    ...(aiAnalysis?.recommended_actions ?? []),
    ...buildFallbackRecommendations(decision.classification),
  ]);

  const limitations = dedupeStrings([
    ...BASE_LIMITATIONS,
    ...(aiAnalysis?.limitations ?? []),
    ...(deterministic.urls.length > 0
      ? ['Live domain reputation was not queried to protect your privacy and avoid probing suspicious servers.']
      : []),
  ]);

  return {
    classification: decision.classification,
    riskLevel: decision.riskLevel,
    riskScore: decision.riskScore,
    riskScoreLabel: SCORE_LABEL,
    summary: decision.summary,
    possibleScamType,
    detectedIndicators:
      suspiciousIndicators.length > 0
        ? suspiciousIndicators
        : ['No obvious fraud indicators detected'],
    suspiciousPhrases,
    avoidActions: buildAvoidActions(decision.classification, deterministic),
    recommendedActions,
    limitations,
    evidenceBreakdown,
    urls: deterministic.urls,
    deterministic,
    aiAnalysis,
    aiStatus,
    aiModelUsed,
    analyzedAt: new Date().toISOString(),
  };
}
