import type {
  DeterministicAnalysis,
  DeterministicIndicator,
  MessageChannel,
} from './types.js';
import { analyzeUrlsInMessage } from './urlAnalyzer.js';

interface RuleDefinition {
  id: string;
  category: DeterministicIndicator['category'];
  title: string;
  description: string;
  severity: DeterministicIndicator['severity'];
  weight: number;
  scamTypeHint?: string;
  patterns: RegExp[];
  negativeGuard?: RegExp;
}

const RULES: RuleDefinition[] = [
  {
    id: 'credential-harvest',
    category: 'credential_request',
    title: 'Requests OTP, PIN, or secret credentials',
    description:
      'Legitimate banks, payment apps, and government agencies never ask you to reply with or enter your OTP, PIN, CVV, or password via message.',
    severity: 'high',
    weight: 34,
    scamTypeHint: 'Credential / OTP Harvesting Scam',
    patterns: [
      /\b(?:share|send|reply|provide|enter|verify|confirm|tell|forward)\b[^.!?\n]{0,40}\b(?:otp|one[- ]time password|mpin|upi pin|atm pin|pin|cvv|password|passcode|secret code)\b/gi,
      /\b(?:otp|pin|cvv|password)\b[^.!?\n]{0,30}\b(?:required|needed|to verify|to unblock|to claim|to receive|immediately)\b/gi,
    ],
    // Guard against standard legitimate OTP alerts: "Your OTP is 123456. Do not share this OTP with anyone."
    negativeGuard:
      /\b(?:never|do not|don't)\s+share\b[^.!?\n]{0,30}\b(?:otp|pin|password|cvv)\b/i,
  },
  {
    id: 'account-suspension',
    category: 'account_threat',
    title: 'Threatens account, card, or service suspension',
    description:
      'Uses fear of sudden account blocking, SIM deactivation, or service cutoff to pressure you into acting quickly.',
    severity: 'medium',
    weight: 20,
    scamTypeHint: 'Account Suspension Phishing',
    patterns: [
      /\b(?:account|card|upi|wallet|sim|number|connection|electricity|power)\b[^.!?\n]{0,45}\b(?:suspended|blocked|deactivated|frozen|terminated|closed|disconnected|on hold)\b/gi,
      /\b(?:will be|shall be|get)\s+(?:blocked|suspended|deactivated|frozen|disconnected)\b/gi,
    ],
  },
  {
    id: 'fake-kyc',
    category: 'kyc_lure',
    title: 'Urgent KYC / PAN / Aadhaar update lure',
    description:
      'Claims your KYC or PAN verification has expired and asks you to update it through a link or phone number.',
    severity: 'high',
    weight: 26,
    scamTypeHint: 'Fake Bank KYC Update Scam',
    patterns: [
      /\b(?:update|complete|verify|re-?verify|renew)\b[^.!?\n]{0,35}\b(?:kyc|e-?kyc|pan\s*card|pan|aadhaar)\b/gi,
      /\b(?:kyc|pan)\s+(?:expired|pending|incomplete|suspended|update)\b/gi,
    ],
  },
  {
    id: 'urgent-payment',
    category: 'urgent_payment',
    title: 'Urgent payment or fee demand',
    description:
      'Pressures you to transfer money, pay a fee, or approve a UPI payment request right away.',
    severity: 'high',
    weight: 24,
    scamTypeHint: 'Advance-Fee / Payment Scam',
    patterns: [
      /\b(?:pay|transfer|send|deposit|remit)\b[^.!?\n]{0,40}\b(?:rs\.?|inr|\$|usd|rupees|fee|fine|penalty|charges?|amount)\b/gi,
      /\b(?:scan|approve|accept)\b[^.!?\n]{0,30}\b(?:qr|upi|collect request|payment link)\b/gi,
      /\b(?:within|in)\s+(?:\d+\s*(?:hours?|hrs?|minutes?|mins?)|24\s*hrs?|today)\b[^.!?\n]{0,40}\b(?:pay|penalty|fine|fee|blocked|action)\b/gi,
    ],
  },
  {
    id: 'prize-lottery',
    category: 'prize_lottery',
    title: 'Unexpected prize, lottery, or reward claim',
    description:
      'Announces you won money, a lottery, or a reward you never entered, often followed by a processing fee or link.',
    severity: 'high',
    weight: 28,
    scamTypeHint: 'Lottery / Prize Scam',
    patterns: [
      /\b(?:congratulations|winner|won|selected)\b[^.!?\n]{0,45}\b(?:lottery|prize|jackpot|lucky draw|cashback|reward|gift|kbc)\b/gi,
      /\bclaim\s+(?:your|the)\s+(?:prize|reward|winnings|bonus|cash)\b/gi,
    ],
  },
  {
    id: 'job-fee',
    category: 'job_fee',
    title: 'Upfront job registration fee or easy-money task lure',
    description:
      'Legitimate employers do not ask candidates to pay registration fees, training deposits, or recharge tasks to earn money.',
    severity: 'high',
    weight: 28,
    scamTypeHint: 'Fake Job / Task Scam',
    patterns: [
      /\b(?:job|offer|hiring|vacancy|interview|work from home|part[- ]time)\b[\s\S]{0,120}\b(?:registration fee|security deposit|processing fee|training fee|pay rs|deposit)\b/gi,
      /\b(?:earn|income|salary)\b[^.!?\n]{0,45}\b(?:daily|per day|weekly)\b[^.!?\n]{0,45}\b(?:like|liking|subscribe|review|rating|task|telegram|whatsapp)\b/gi,
    ],
  },
  {
    id: 'courier-customs',
    category: 'courier_customs',
    title: 'Courier delivery or customs release fee request',
    description:
      'Claims a parcel cannot be delivered unless you pay a customs/redelivery fee or update your address via a link.',
    severity: 'high',
    weight: 26,
    scamTypeHint: 'Fake Courier / Customs Scam',
    patterns: [
      /\b(?:parcel|package|courier|shipment|consignment|delivery)\b[^.!?\n]{0,50}\b(?:held|detained|customs|incomplete address|redelivery|clearance fee|release fee|pay|verify address)\b/gi,
      /\b(?:india post|dhl|fedex|bluedart|delhivery|aramex)\b[^.!?\n]{0,45}\b(?:fee|charge|click|update address|suspended|held)\b/gi,
    ],
  },
  {
    id: 'authority-impersonation',
    category: 'authority_impersonation',
    title: 'Claims to be police, cybercrime, court, or regulator',
    description:
      'Impersonating law enforcement, courts, RBI, or tax authorities via SMS or WhatsApp is a common intimidation tactic.',
    severity: 'medium',
    weight: 22,
    scamTypeHint: 'Government / Police Impersonation Scam',
    patterns: [
      /\b(?:cyber\s*crime|police|cbi|ncb|ed|enforcement directorate|customs department|trai|income tax|supreme court|high court|rbi)\b/gi,
      /\b(?:digital arrest|arrest warrant|fir\s+(?:filed|registered)|money laundering|illegal parcel|narcotics)\b/gi,
    ],
  },
  {
    id: 'coercive-threat',
    category: 'coercive_threat',
    title: 'Coercive or legal intimidation language',
    description:
      'Uses threats of immediate arrest, police raid, court summons, or criminal prosecution to trigger panic.',
    severity: 'high',
    weight: 28,
    scamTypeHint: 'Coercive Extortion / Digital Arrest Scam',
    patterns: [
      /\b(?:arrest|warrant|prosecution|legal action|jail|imprisonment|fir|seized|freeze all accounts)\b[^.!?\n]{0,45}\b(?:immediate|hours?|today|avoid|pay|verify|call|stay online)\b/gi,
      /\b(?:arrest warrant|digital arrest|non-bailable warrant|fir\s+(?:has been |have been )?(?:filed|registered)|under\s+(?:digital arrest|investigation|surveillance))\b/gi,
    ],
  },
  {
    id: 'secrecy-isolation',
    category: 'secrecy_isolation',
    title: 'Asks to keep the conversation secret',
    description:
      'Scammers often tell victims not to inform family, friends, or their bank so nobody can warn them.',
    severity: 'high',
    weight: 25,
    scamTypeHint: 'Social Engineering Isolation Tactic',
    patterns: [
      /\b(?:do not|don't|never)\s+(?:tell|inform|share|discuss|talk to)\b[^.!?\n]{0,35}\b(?:anyone|family|friends|bank|police|colleagues)\b/gi,
      /\bkeep\s+(?:this|it)\s+(?:strictly\s+)?(?:confidential|secret|private)\b/gi,
      /\b(?:stay on|do not disconnect|don't hang up)\s+(?:the\s+)?(?:call|video|line)\b/gi,
    ],
  },
];

const BENIGN_PATTERNS: RegExp[] = [
  /\bappointment\b[^.!?\n]{0,40}\b(?:confirmed|scheduled|reminder|clinic|hospital|dentist|doctor)\b/gi,
  /\b(?:see you|call me when|let me know|happy birthday|good morning|reached safely|on my way|dinner)\b/gi,
];

function collectMatches(text: string, patterns: RegExp[]): string[] {
  const matches = new Set<string>();
  for (const regex of patterns) {
    const fresh = new RegExp(regex.source, regex.flags);
    let m: RegExpExecArray | null;
    while ((m = fresh.exec(text)) !== null) {
      const snippet = m[0].trim();
      if (snippet.length > 0) {
        matches.add(snippet);
      }
      if (m.index === fresh.lastIndex) {
        fresh.lastIndex++;
      }
    }
  }
  return Array.from(matches);
}

export function runDeterministicAnalysis(
  message: string,
  channel: MessageChannel = 'sms',
): DeterministicAnalysis {
  const trimmed = message.trim();
  const urls = analyzeUrlsInMessage(trimmed);
  const indicators: DeterministicIndicator[] = [];
  const suspiciousPhraseSet = new Set<string>();
  const scamTypeSet = new Set<string>();

  for (const rule of RULES) {
    if (rule.negativeGuard && rule.negativeGuard.test(trimmed)) {
      continue;
    }
    const matched = collectMatches(trimmed, rule.patterns);
    if (matched.length > 0) {
      indicators.push({
        id: rule.id,
        category: rule.category,
        title: rule.title,
        description: rule.description,
        matchedPhrases: matched,
        severity: rule.severity,
        weight: rule.weight,
      });
      matched.forEach((p) => suspiciousPhraseSet.add(p));
      if (rule.scamTypeHint) {
        scamTypeSet.add(rule.scamTypeHint);
      }
    }
  }

  // Evaluate URL findings
  const shortenedUrls = urls.filter((u) => u.isShortener);
  if (shortenedUrls.length > 0) {
    const phrases = shortenedUrls.map((u) => u.rawUrl);
    indicators.push({
      id: 'shortened-url',
      category: 'shortened_url',
      title: 'Contains shortened web link(s)',
      description:
        'Shortened URLs hide the real website domain. Legitimate banks and government bodies rarely use public link shorteners for sensitive actions.',
      matchedPhrases: phrases,
      severity: 'medium',
      weight: 18,
    });
    phrases.forEach((p) => suspiciousPhraseSet.add(p));
  }

  const anomalousUrls = urls.filter(
    (u) =>
      u.isIpAddress ||
      u.hasUnicodeLookalike ||
      u.hasPunycode ||
      u.hasBrandImpersonationHint ||
      u.hasCredentialsInUrl ||
      u.hasMismatchHint ||
      u.hasSuspiciousTld,
  );
  if (anomalousUrls.length > 0) {
    const phrases = anomalousUrls.map((u) => u.rawUrl);
    const hasHighUrlRisk = anomalousUrls.some(
      (u) =>
        u.isIpAddress ||
        u.hasUnicodeLookalike ||
        u.hasPunycode ||
        u.hasBrandImpersonationHint ||
        u.hasCredentialsInUrl ||
        u.hasMismatchHint,
    );
    indicators.push({
      id: 'url-anomalies',
      category: 'url_anomaly',
      title: hasHighUrlRisk
        ? 'Suspicious or deceptive link structure detected'
        : 'Unusual domain extension in link',
      description: hasHighUrlRisk
        ? 'One or more links contain deceptive patterns (such as brand lookalikes, IP addresses, Unicode/Punycode characters, or mismatched destinations).'
        : 'A link uses a domain extension often seen in phishing messages, though unusual extensions alone do not prove malice.',
      matchedPhrases: phrases,
      severity: hasHighUrlRisk ? 'high' : 'low',
      weight: hasHighUrlRisk ? 28 : 10,
    });
    phrases.forEach((p) => suspiciousPhraseSet.add(p));
  }

  // Check benign context
  const benignMatches = collectMatches(trimmed, BENIGN_PATTERNS);
  const hasLegitimateSignals =
    benignMatches.length > 0 ||
    (/\b(?:never|do not|don't)\s+share\b[^.!?\n]{0,30}\b(?:otp|pin)\b/i.test(trimmed) &&
      urls.length === 0);

  if (hasLegitimateSignals && indicators.length === 0) {
    indicators.push({
      id: 'benign-context',
      category: 'legitimate_context',
      title: 'Standard informational or personal phrasing observed',
      description:
        'No classic fraud triggers were matched, though automated checks cannot prove who actually sent the message.',
      matchedPhrases: benignMatches,
      severity: 'benign',
      weight: 0,
    });
  }

  // Compute heuristic score without blindly triggering high risk on a single weak keyword
  const rawScore = indicators.reduce((sum, item) => sum + item.weight, 0);
  const nonBenignIndicators = indicators.filter((i) => i.severity !== 'benign');
  const highSeverityCount = nonBenignIndicators.filter(
    (i) => i.severity === 'high',
  ).length;
  const mediumSeverityCount = nonBenignIndicators.filter(
    (i) => i.severity === 'medium',
  ).length;

  // Anti-single-keyword guard: a single medium/low indicator without URL or high signal stays capped at 38
  let heuristicScore = Math.min(100, rawScore);
  if (nonBenignIndicators.length === 1 && highSeverityCount === 0) {
    heuristicScore = Math.min(38, heuristicScore);
  }
  // If multiple high signals or high signal + URL anomaly/shortener, boost synergy carefully
  if (highSeverityCount >= 2 || (highSeverityCount >= 1 && urls.length > 0 && mediumSeverityCount >= 1)) {
    heuristicScore = Math.min(98, Math.max(heuristicScore, 75));
  }

  const hasStrongScamSignals =
    highSeverityCount >= 2 ||
    (highSeverityCount >= 1 &&
      (shortenedUrls.length > 0 || anomalousUrls.length > 0 || mediumSeverityCount >= 1)) ||
    indicators.some((i) => i.id === 'credential-harvest' || i.id === 'coercive-threat');

  const hasModerateSignals = !hasStrongScamSignals && nonBenignIndicators.length >= 1;

  // Ambiguous bank/service message check: mentions bank/account/transaction/verify without full context
  const mentionsSensitiveInstitution =
    /\b(?:bank|account|card|kyc|upi|statement|verify|confirm|support|helpline)\b/i.test(
      trimmed,
    );
  const hasMissingVerificationContext =
    mentionsSensitiveInstitution && nonBenignIndicators.length === 0 && !hasLegitimateSignals;

  return {
    channel,
    charCount: trimmed.length,
    indicators,
    suspiciousPhrases: Array.from(suspiciousPhraseSet),
    urls,
    heuristicScore,
    hasStrongScamSignals,
    hasModerateSignals,
    hasLegitimateSignals,
    hasMissingVerificationContext,
    possibleScamTypes: Array.from(scamTypeSet),
  };
}
