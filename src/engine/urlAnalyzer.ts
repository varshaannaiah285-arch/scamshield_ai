import type { UrlFinding } from './types.js';

const SHORTENER_DOMAINS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'rb.gy',
  'is.gd',
  'cutt.ly',
  'shorturl.at',
  'ow.ly',
  'buff.ly',
  'tiny.cc',
  'rebrand.ly',
  'bl.ink',
  's.id',
  'short.io',
  'clck.ru',
  'v.gd',
  'lnkd.in',
  't.ly',
  'bitly.com',
]);

const SUSPICIOUS_TLDS = new Set([
  'xyz',
  'top',
  'click',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'buzz',
  'icu',
  'vip',
  'loan',
  'work',
  'monster',
  'rest',
  'cam',
  'cfd',
  'sbs',
]);

const BRAND_DOMAIN_ALLOWLIST: Record<string, string[]> = {
  sbi: ['sbi.co.in', 'onlinesbi.sbi', 'sbicard.com'],
  hdfc: ['hdfcbank.com', 'hdfc.com'],
  icici: ['icicibank.com'],
  axis: ['axisbank.com'],
  kotak: ['kotak.com'],
  paytm: ['paytm.com'],
  phonepe: ['phonepe.com'],
  gpay: ['pay.google.com', 'google.com'],
  google: ['google.com', 'g.co', 'goo.gle'],
  amazon: ['amazon.in', 'amazon.com', 'amzn.in', 'amzn.to'],
  flipkart: ['flipkart.com'],
  dhl: ['dhl.com', 'dhl.de'],
  fedex: ['fedex.com'],
  indiapost: ['indiapost.gov.in'],
  bluedart: ['bluedart.com'],
  delhivery: ['delhivery.com'],
  rbi: ['rbi.org.in'],
  uidai: ['uidai.gov.in'],
  aadhaar: ['uidai.gov.in'],
  epfo: ['epfindia.gov.in'],
  incometax: ['incometax.gov.in'],
  whatsapp: ['whatsapp.com', 'wa.me'],
  cybercrime: ['cybercrime.gov.in'],
  paypal: ['paypal.com'],
  netflix: ['netflix.com'],
};

const KNOWN_TLDS_PATTERN =
  '(?:com|org|net|in|co\\.in|gov\\.in|org\\.in|edu|io|co|info|biz|me|ly|gl|gy|gd|cc|ru|tk|ml|ga|cf|gq|xyz|top|click|buzz|icu|vip|online|site|store|app|dev|ai|us|uk|de|ca|au|cc|sbs|cfd)';

// Matches explicit http(s) URLs, www. domains, or bare domain/path strings with recognized TLDs
const URL_REGEX = new RegExp(
  `(?:https?:\\/\\/[^\\s<>"'\\)\\]]+|www\\.[^\\s<>"'\\)\\]]+|\\b(?:[a-z0-9-]+\\.)+${KNOWN_TLDS_PATTERN}(?::\\d{2,5})?(?:\\/[^\\s<>"'\\)\\]]*)?)`,
  'giu',
);

const MARKDOWN_LINK_REGEX = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/gi;

function stripTrailingPunctuation(raw: string): string {
  return raw.replace(/[.,;:!?'"\])}]+$/u, '');
}

function isIpv4Host(hostname: string): boolean {
  const ipv4Pattern = /^(?:\d{1,3}\.){3}\d{1,3}$/;
  if (!ipv4Pattern.test(hostname)) return false;
  return hostname.split('.').every((octet) => Number(octet) <= 255);
}

function isIpv6OrNumericIp(hostname: string): boolean {
  if (hostname.startsWith('[') && hostname.endsWith(']')) return true;
  if (/^0x[0-9a-f]+$/i.test(hostname)) return true;
  if (/^\d{8,}$/.test(hostname)) return true;
  return isIpv4Host(hostname);
}

function hasNonAsciiOrMixedScript(hostname: string): boolean {
  for (let i = 0; i < hostname.length; i++) {
    if (hostname.charCodeAt(i) > 127) {
      return true;
    }
  }
  return false;
}

function matchesAllowlistedDomain(hostname: string, allowlist: string[]): boolean {
  return allowlist.some(
    (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
  );
}

function detectBrandImpersonation(hostname: string): string | null {
  const lower = hostname.toLowerCase();
  for (const [brand, officialDomains] of Object.entries(BRAND_DOMAIN_ALLOWLIST)) {
    if (lower.includes(brand) && !matchesAllowlistedDomain(lower, officialDomains)) {
      return brand;
    }
  }
  return null;
}

function extractMarkdownMismatches(text: string): Set<string> {
  const mismatchedTargets = new Set<string>();
  let match: RegExpExecArray | null;
  const regex = new RegExp(MARKDOWN_LINK_REGEX.source, 'gi');
  while ((match = regex.exec(text)) !== null) {
    const label = match[1].trim();
    const target = stripTrailingPunctuation(match[2].trim());
    if (/^(?:https?:\/\/|www\.|[a-z0-9.-]+\.[a-z]{2,})/i.test(label)) {
      try {
        const labelHost = new URL(
          label.startsWith('http') ? label : `https://${label}`,
        ).hostname.toLowerCase();
        const targetHost = new URL(target).hostname.toLowerCase();
        if (labelHost && targetHost && labelHost !== targetHost) {
          mismatchedTargets.add(target);
        }
      } catch {
        // Ignore unparseable label
      }
    }
  }
  return mismatchedTargets;
}

export function extractRawUrls(text: string): string[] {
  const seen = new Set<string>();
  const results: string[] = [];

  const matches = text.match(URL_REGEX) ?? [];
  for (const candidate of matches) {
    const cleaned = stripTrailingPunctuation(candidate.trim());
    if (!cleaned || cleaned.includes('@') && !/^https?:\/\//i.test(cleaned)) {
      // Skip bare email addresses like support@bank.com unless explicit http(s) URL with @
      continue;
    }
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      results.push(cleaned);
    }
  }
  return results;
}

export function inspectUrl(rawUrl: string, mismatchSet?: Set<string>): UrlFinding {
  const candidate = rawUrl.trim();
  const hasScheme = /^https?:\/\//i.test(candidate);
  const toParse = hasScheme ? candidate : `https://${candidate}`;

  let parsed: URL | null = null;
  try {
    parsed = new URL(toParse);
  } catch {
    parsed = null;
  }

  if (!parsed || !parsed.hostname) {
    return {
      rawUrl: candidate,
      normalizedUrl: null,
      hostname: null,
      protocol: null,
      isValidUrl: false,
      isShortener: false,
      isIpAddress: false,
      hasUnicodeLookalike: hasNonAsciiOrMixedScript(candidate),
      hasPunycode: candidate.toLowerCase().includes('xn--'),
      hasSuspiciousTld: false,
      hasBrandImpersonationHint: false,
      hasCredentialsInUrl: false,
      hasMismatchHint: Boolean(mismatchSet?.has(candidate)),
      flags: ['Malformed or unparseable URL structure'],
      reputationNote:
        'Domain reputation has not been verified (non-invasive structural check only).',
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const protocol = hasScheme ? parsed.protocol.replace(':', '').toLowerCase() : 'unspecified';
  const tld = hostname.split('.').pop() ?? '';

  const isShortener = SHORTENER_DOMAINS.has(hostname);
  const isIpAddress = isIpv6OrNumericIp(hostname);
  const hasUnicodeLookalike = hasNonAsciiOrMixedScript(candidate) || hasNonAsciiOrMixedScript(hostname);
  const hasPunycode = hostname.includes('xn--') || candidate.toLowerCase().includes('xn--');
  const hasSuspiciousTld = SUSPICIOUS_TLDS.has(tld);
  const impersonatedBrand = detectBrandImpersonation(hostname);
  const hasBrandImpersonationHint = impersonatedBrand !== null;
  const hasCredentialsInUrl = Boolean(parsed.username || parsed.password);
  const hasMismatchHint = Boolean(mismatchSet?.has(candidate));

  const flags: string[] = [];
  if (protocol === 'http') {
    flags.push('Uses unencrypted HTTP instead of HTTPS');
  }
  if (isShortener) {
    flags.push('Shortened URL hides the true destination domain');
  }
  if (isIpAddress) {
    flags.push('Uses a raw IP address instead of a standard domain name');
  }
  if (hasUnicodeLookalike || hasPunycode) {
    flags.push('Contains non-ASCII characters or Punycode (possible lookalike domain)');
  }
  if (hasSuspiciousTld) {
    flags.push(`Uses a top-level domain (.${tld}) frequently seen in phishing campaigns`);
  }
  if (hasBrandImpersonationHint && impersonatedBrand) {
    flags.push(
      `Contains "${impersonatedBrand}" in the web address without matching an official domain`,
    );
  }
  if (hasCredentialsInUrl) {
    flags.push('Contains embedded username/password syntax (@) often used to disguise the real host');
  }
  if (hasMismatchHint) {
    flags.push('Visible link text differs from the actual destination URL');
  }
  if (hostname.split('.').length >= 4 && !isIpAddress) {
    flags.push('Deeply nested subdomain structure can disguise the real root domain');
  }

  return {
    rawUrl: candidate,
    normalizedUrl: parsed.toString(),
    hostname,
    protocol,
    isValidUrl: true,
    isShortener,
    isIpAddress,
    hasUnicodeLookalike,
    hasPunycode,
    hasSuspiciousTld,
    hasBrandImpersonationHint,
    hasCredentialsInUrl,
    hasMismatchHint,
    flags,
    reputationNote:
      'Live domain reputation has not been verified (URL was parsed safely without visiting it).',
  };
}

export function analyzeUrlsInMessage(text: string): UrlFinding[] {
  const mismatchSet = extractMarkdownMismatches(text);
  const rawUrls = extractRawUrls(text);
  return rawUrls.map((url) => inspectUrl(url, mismatchSet));
}
