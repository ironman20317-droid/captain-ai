import { LinkAnalysisResult, RiskCategory, RiskLevel } from '../types';

const HIGH_RISK_TLDS = new Set([
  'xyz', 'top', 'buzz', 'cfd', 'tk', 'ml', 'ga', 'cf', 'gq', 'work', 
  'click', 'rest', 'cam', 'sbs', 'icu', 'fit', 'monster', 'vip', 'quest'
]);

const KNOWN_SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'cutt.ly', 'rb.gy', 
  'ow.ly', 'buff.ly', 'goo.gl', 'shorte.st', 'trib.al', 'rebrand.ly'
]);

const HIGH_VALUE_BRANDS = [
  'paypal', 'apple', 'chase', 'bankofamerica', 'wellsfargo', 'amazon',
  'netflix', 'microsoft', 'google', 'binance', 'coinbase', 'usps', 'dhl',
  'fedex', 'irs', 'whatsapp', 'instagram', 'facebook', 'meta'
];

const SUSPICIOUS_PATH_KEYWORDS = [
  'login', 'signin', 'auth', 'verify', 'verification', 'account', 'security',
  'wallet', 'update-billing', 'confirm-identity', '2fa', 'reset-password',
  'claim-prize', 'secure-portal', 'kyc-approval'
];

export function analyzeUrlStructure(rawUrl: string): LinkAnalysisResult {
  const cleanInput = rawUrl.trim();
  const id = 'link-' + Math.random().toString(36).substring(2, 9);
  const timestamp = new Date().toISOString();

  let normalizedUrl = cleanInput;
  if (!cleanInput.startsWith('http://') && !cleanInput.startsWith('https://')) {
    normalizedUrl = 'https://' + cleanInput;
  }

  let parsed: URL;
  try {
    parsed = new URL(normalizedUrl);
  } catch {
    return {
      id,
      url: cleanInput,
      parsed_url: {
        protocol: 'invalid',
        hostname: 'invalid',
        domain: 'invalid',
        tld: '',
        path: '',
        query: '',
        port: '',
      },
      risk_level: 'MEDIUM',
      category: 'unknown',
      confidence: 0.60,
      confidence_label: 'Low confidence (Malformed or unparseable URL string)',
      heuristic_checks: {
        is_punycode_or_homograph: false,
        is_ip_address_host: false,
        is_shortened_url: false,
        has_subdomain_deception: false,
        has_risky_tld: false,
        has_suspicious_keywords: false,
        has_embedded_credentials: false,
        is_https: false,
      },
      observed_evidence: ['Provided string cannot be parsed into a standard RFC 3986 URL.'],
      threat_intel_simulation: {
        google_safe_browsing_match: false,
        virustotal_positives: 0,
        virustotal_total: 88,
        phishtank_verified: false,
        domain_age_days: null,
        registrar: 'Unknown',
      },
      explanation: 'The provided input is not a valid web URL. Scammers often use malformed or mangled links to confuse email scanners and users.',
      recommended_actions: [
        'Do not click or paste this string into your browser address bar.',
        'Request the complete, verified URL from the authentic sender.',
      ],
      limitations: [
        'Cannot evaluate server behavior for malformed URL strings.',
      ],
      timestamp,
      is_demo: false,
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const parts = hostname.split('.');
  const tld = parts.length > 1 ? parts[parts.length - 1] : '';
  const domain = parts.length >= 2 ? `${parts[parts.length - 2]}.${tld}` : hostname;

  // Heuristic Flags
  const isPunycode = hostname.startsWith('xn--') || parts.some(p => p.startsWith('xn--'));
  const isIpAddress = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname.startsWith('[') && hostname.endsWith(']');
  const isShortener = KNOWN_SHORTENERS.has(hostname);
  const hasRiskyTld = HIGH_RISK_TLDS.has(tld);
  const hasEmbeddedCredentials = Boolean(parsed.username || parsed.password);
  const isHttps = parsed.protocol === 'https:';

  // Subdomain deception check (e.g. chase.com.verify-billing.xyz where brand is in subdomain or prefix)
  let hasSubdomainDeception = false;
  let impersonatedBrand: string | null = null;
  const fullPathAndQuery = (parsed.pathname + parsed.search).toLowerCase();

  for (const brand of HIGH_VALUE_BRANDS) {
    if (hostname.includes(brand)) {
      // Check if the registered domain actually is the brand
      const isOfficialBrandDomain = domain === `${brand}.com` || domain === `${brand}.org` || domain === `${brand}.gov` || domain === `${brand}.net`;
      if (!isOfficialBrandDomain) {
        hasSubdomainDeception = true;
        impersonatedBrand = brand;
        break;
      }
    }
  }

  // Suspicious keywords check in path or host
  let hasSuspiciousKeywords = false;
  const flaggedKeywords: string[] = [];
  for (const kw of SUSPICIOUS_PATH_KEYWORDS) {
    if (fullPathAndQuery.includes(kw) || hostname.includes(kw)) {
      hasSuspiciousKeywords = true;
      flaggedKeywords.push(kw);
    }
  }

  // Observed Evidence aggregation
  const observedEvidence: string[] = [];
  if (isPunycode) observedEvidence.push(`Punycode / IDN homograph encoding detected (${hostname}) which may mimic genuine characters.`);
  if (isIpAddress) observedEvidence.push(`Host is a raw numerical IP address (${hostname}) instead of a registered domain name.`);
  if (isShortener) observedEvidence.push(`URL shortener (${hostname}) masks true host destination and bypasses basic inspection.`);
  if (hasRiskyTld) observedEvidence.push(`Top-Level Domain (.${tld}) has disproportionately elevated association with phishing and disposable abuse.`);
  if (hasSubdomainDeception && impersonatedBrand) observedEvidence.push(`Deceptive domain naming: embeds trusted brand "${impersonatedBrand}" into an unrelated domain (${domain}).`);
  if (hasEmbeddedCredentials) observedEvidence.push('Contains embedded basic authentication credentials in URL prefix.');
  if (hasSuspiciousKeywords) observedEvidence.push(`Path or host contains credential-harvesting triggers: ${flaggedKeywords.slice(0, 3).join(', ')}.`);
  if (!isHttps) observedEvidence.push('Insecure HTTP protocol used without cryptographic TLS transmission.');

  // Threat Intel Simulation (Clear heuristics vs Intel distinction)
  let threatIntelMatch = false;
  let virustotalHits = 0;
  let phishtankFlag = false;
  let domainAge: number | null = 450;
  let registrar = 'MarkMonitor Inc.';

  if (hasSubdomainDeception || (isIpAddress && hasSuspiciousKeywords) || (isPunycode && hasRiskyTld)) {
    threatIntelMatch = true;
    virustotalHits = 19;
    phishtankFlag = true;
    domainAge = 3;
    registrar = 'NameCheap / Privacy Protected';
  } else if (hasRiskyTld && hasSuspiciousKeywords) {
    virustotalHits = 4;
    domainAge = 14;
    registrar = 'Hostinger / Cloudflare Registrar';
  } else if (isShortener) {
    domainAge = 4800;
    registrar = 'MarkMonitor / Bitly';
  }

  // Calculate calibrated Risk Level & Confidence
  let riskLevel: RiskLevel = 'LOW';
  let category: RiskCategory = 'legitimate';
  let confidence = 0.72;

  if (hasSubdomainDeception || (isIpAddress && hasSuspiciousKeywords) || virustotalHits >= 10) {
    riskLevel = 'CRITICAL';
    category = 'phishing';
    confidence = 0.93;
  } else if (isPunycode || (isShortener && hasSuspiciousKeywords) || hasRiskyTld || virustotalHits > 0) {
    riskLevel = 'HIGH';
    category = 'phishing';
    confidence = 0.85;
  } else if (isShortener || hasSuspiciousKeywords || !isHttps) {
    riskLevel = 'MEDIUM';
    category = 'unknown';
    confidence = 0.75;
  } else {
    riskLevel = 'LOW';
    category = 'legitimate';
    confidence = 0.88;
  }

  if (observedEvidence.length === 0) {
    observedEvidence.push('Standard domain syntax, trusted commercial TLD, HTTPS protocol, no punycode homographs.');
  }

  const confidenceLabel = confidence >= 0.90
    ? 'High confidence (structural anomalies + simulated threat intel correlation)'
    : confidence >= 0.75
    ? 'Calibrated confidence (heuristic indicator evaluation)'
    : 'Inconclusive / Needs independent verification';

  // Plain language explanation
  let explanation = '';
  if (riskLevel === 'CRITICAL') {
    explanation = `Critical warning: This link displays deceitful naming structure${impersonatedBrand ? ` deliberately masquerading as ${impersonatedBrand}` : ''}. Visiting this address poses severe risk of credential theft, session hijacking, or malicious payload execution.`;
  } else if (riskLevel === 'HIGH') {
    explanation = `High risk detected. The link uses suspicious domain characteristics, high-risk TLDs, or punycode obfuscation commonly seen in phishing landing pages.`;
  } else if (riskLevel === 'MEDIUM') {
    explanation = `Caution recommended. The link uses URL shortening or authentication-related paths without established malicious signatures. Its final destination is obscured.`;
  } else {
    explanation = `No active malicious structural indicators were identified. The domain structure appears legitimate; however, CAPTAIN AI never guarantees 100% safety of unverified external content.`;
  }

  const recommendedActions = [
    riskLevel === 'CRITICAL' || riskLevel === 'HIGH'
      ? 'DO NOT open this link in any browser or mobile app.'
      : 'If the sender was unexpected, do not click the link.',
    'Always navigate to the intended organization’s site by typing their official domain directly into your address bar.',
    'Never input bank credentials, 2FA codes, or credit card numbers on pages reached via unsolicited links.',
  ];

  const limitations = [
    'Static structural analysis cannot detect zero-day exploits or newly registered domains before they appear in security feeds.',
    'Shortened URLs cannot be fully validated without resolving HTTP redirects, which may trigger tracking beacons.',
    'A "LOW" risk score does NOT guarantee that the webpage content or downloadable files are completely safe.',
  ];

  return {
    id,
    url: cleanInput,
    parsed_url: {
      protocol: parsed.protocol,
      hostname,
      domain,
      tld,
      path: parsed.pathname,
      query: parsed.search,
      port: parsed.port,
    },
    risk_level: riskLevel,
    category,
    confidence,
    confidence_label: confidenceLabel,
    heuristic_checks: {
      is_punycode_or_homograph: isPunycode,
      is_ip_address_host: isIpAddress,
      is_shortened_url: isShortener,
      has_subdomain_deception: hasSubdomainDeception,
      has_risky_tld: hasRiskyTld,
      has_suspicious_keywords: hasSuspiciousKeywords,
      has_embedded_credentials: hasEmbeddedCredentials,
      is_https: isHttps,
    },
    observed_evidence: observedEvidence,
    threat_intel_simulation: {
      google_safe_browsing_match: threatIntelMatch,
      virustotal_positives: virustotalHits,
      virustotal_total: 88,
      phishtank_verified: phishtankFlag,
      domain_age_days: domainAge,
      registrar,
    },
    explanation,
    recommended_actions: recommendedActions,
    limitations,
    timestamp,
    is_demo: false,
  };
}

export const SAMPLE_TEST_URLS = [
  {
    label: 'Deceptive Chase Bank Phish',
    url: 'https://chase-bank.security-login-portal.xyz/verify-account',
    desc: 'Subdomain brand mimicry on high-risk .xyz TLD',
  },
  {
    label: 'Punycode Homograph Clone',
    url: 'https://xn--appl-4qa.com/appleid/verify',
    desc: 'Cyrillic homograph impersonating Apple ID',
  },
  {
    label: 'Raw IP Host with Credential Path',
    url: 'http://185.220.101.4/auth/paypal/login.php',
    desc: 'Direct numerical IP hosting without TLS encryption',
  },
  {
    label: 'Masked URL Shortener',
    url: 'https://bit.ly/3xUrgentTaxRefund',
    desc: 'Opaque redirect shortener masking true destination',
  },
  {
    label: 'Authentic Microsoft Portal',
    url: 'https://login.microsoftonline.com/common/oauth2/authorize',
    desc: 'Legitimate enterprise identity federation endpoint',
  },
];
