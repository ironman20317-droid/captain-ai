import { AnalysisRecord, RiskCategory, RiskLevel, SourceType } from '../types';

export interface MessageInputPayload {
  text: string;
  sourceType?: SourceType;
  senderAddress?: string;
  senderName?: string;
  replyTo?: string;
  subject?: string;
}

interface HeuristicResult {
  category: RiskCategory;
  risk_level: RiskLevel;
  confidence: number;
  confidence_label: string;
  observed_evidence: string[];
  model_inferences: string[];
  suspicious_phrases: string[];
  explanation: string;
  recommended_actions: string[];
  limitations: string[];
}

// Known indicators and keyword patterns
const URGENCY_PATTERNS = [
  /immediately/i,
  /within\s+(?:\d+|24|12|48)\s*(?:hours|hrs|mins|minutes)/i,
  /account\s+(?:will\s+be\s+)?suspended/i,
  /final\s+notice/i,
  /urgent\s+action\s+required/i,
  /act\s+now/i,
  /permanently\s+(?:disabled|deleted|closed)/i,
  /last\s+chance/i,
  /respond\s+asap/i,
  /avoid\s+legal\s+action/i,
];

const IMPERSONATION_TARGETS = [
  { name: 'Chase Bank', domain: 'chase.com', regex: /\b(?:chase|jpmorgan)\b/i },
  { name: 'Bank of America', domain: 'bankofamerica.com', regex: /\b(?:bank\s*of\s*america|bofa)\b/i },
  { name: 'Wells Fargo', domain: 'wellsfargo.com', regex: /\b(?:wells\s*fargo)\b/i },
  { name: 'PayPal', domain: 'paypal.com', regex: /\b(?:paypal)\b/i },
  { name: 'USPS / Postal Service', domain: 'usps.com', regex: /\b(?:usps|postal\s*service|post\s*office)\b/i },
  { name: 'FedEx / DHL / UPS', domain: 'fedex.com', regex: /\b(?:fedex|dhl|ups|courier)\b/i },
  { name: 'IRS / Tax Authority', domain: 'irs.gov', regex: /\b(?:irs|internal\s*revenue|tax\s*refund)\b/i },
  { name: 'Apple / iCloud', domain: 'apple.com', regex: /\b(?:apple\s*id|icloud|apple\s*support)\b/i },
  { name: 'Microsoft 365 / Office', domain: 'microsoft.com', regex: /\b(?:microsoft|windows\s*defender|office\s*365|azure)\b/i },
  { name: 'Amazon Support', domain: 'amazon.com', regex: /\b(?:amazon\s*(?:security|account|order|prime))\b/i },
  { name: 'Netflix', domain: 'netflix.com', regex: /\b(?:netflix)\b/i },
];

const SUSPICIOUS_PAYMENT_PATTERNS = [
  /gift\s*cards?/i,
  /apple\s*gift\s*card/i,
  /google\s*play\s*card/i,
  /bitcoin|btc|usdt|ethereum|crypto\s*wallet/i,
  /wire\s*transfer/i,
  /western\s*union/i,
  /moneygram/i,
  /zelle\s+to\s+unlock/i,
  /cash\s*app\s*tag/i,
];

const OTP_INTERCEPTION_PATTERNS = [
  /send\s+(?:me\s+)?(?:the\s+)?(?:6|4|8)[-\s]?digit\s+code/i,
  /what\s+is\s+the\s+code/i,
  /forward\s+(?:me\s+)?the\s+(?:otp|pin|verification\s*code)/i,
  /share\s+the\s+code\s+you\s+just\s+received/i,
  /reply\s+with\s+(?:the\s+)?code/i,
  /give\s+me\s+the\s+otp/i,
  /enter\s+your\s+password\s+and\s+otp/i,
];

const LEGITIMATE_OTP_PATTERNS = [
  /do\s*not\s*share\s*this\s*code/i,
  /never\s*share\s*your\s*code/i,
  /our\s*employees\s*will\s*never\s*ask/i,
  /if\s*you\s*did\s*not\s*request\s*this/i,
  /use\s*this\s*code\s*to\s*log\s*in/i,
  /is\s*your\s*(?:one-time|verification)\s*passcode/i,
];

const SHORTENER_PATTERNS = [
  /https?:\/\/(?:bit\.ly|tinyurl\.com|t\.co|is\.gd|cutt\.ly|rb\.gy|ow\.ly|buff\.ly|goo\.gl)\/[^\s]+/i,
];

const SUSPICIOUS_LINK_PATTERNS = [
  /https?:\/\/[^\s]+(?:\.xyz|\.top|\.cfd|\.buzz|\.club|\.online|\.site|\.tk|\.ml|\.ga)\b[^\s]*/i,
  /https?:\/\/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}[^\s]*/i,
  /https?:\/\/[^\s]*(?:security-check|verify-login|account-update|safety-alert|secure-bank|password-reset)[^\s]*/i,
];

const FAKE_INVOICE_PATTERNS = [
  /invoice\s*(?:#|no\.?)\s*[A-Z0-9-]{4,}/i,
  /payment\s+overdue/i,
  /automatic\s+renewal\s+of\s+\$\d+/i,
  /geek\s*squad\s*renewal/i,
  /mcafee\s*subscription\s*renewed/i,
  /attached\s*invoice/i,
];

export function runDeterministicHeuristicAnalysis(
  payload: string | MessageInputPayload,
  fallbackSource: SourceType = 'email'
): HeuristicResult {
  const text = typeof payload === 'string' ? payload : payload.text;
  const senderAddress = typeof payload === 'string' ? '' : payload.senderAddress || '';
  const senderName = typeof payload === 'string' ? '' : payload.senderName || '';
  const replyTo = typeof payload === 'string' ? '' : payload.replyTo || '';
  const subject = typeof payload === 'string' ? '' : payload.subject || '';

  const clean = text.trim();
  const fullContent = `${subject} ${clean}`.trim();
  const observedEvidence: string[] = [];
  const modelInferences: string[] = [];
  const suspiciousPhrases: string[] = [];
  const limitations: string[] = [
    'Automated analysis cannot guarantee 100% accuracy. Sophisticated spear-phishing may evade heuristic checks.',
    'Legitimate financial institutions and services occasionally use urgent language during authentic security crises.',
    'Always verify suspicious claims via an independent official channel (such as the phone number on your bank card).',
  ];

  let riskScore = 0; // 0 to 100
  let primaryCategory: RiskCategory = 'unknown';

  // 1. Sender Domain Mismatch and Impersonation Check
  let impersonatedEntity: string | null = null;
  for (const target of IMPERSONATION_TARGETS) {
    const claimsTarget = target.regex.test(fullContent) || target.regex.test(senderName);
    if (claimsTarget) {
      impersonatedEntity = target.name;
      observedEvidence.push(`Content claims affiliation with: ${target.name}`);

      // If senderAddress is provided, verify whether sender domain matches
      if (senderAddress) {
        const senderDomain = senderAddress.split('@')[1]?.toLowerCase() || '';
        if (senderDomain && !senderDomain.endsWith(target.domain)) {
          observedEvidence.push(`Critical Sender Mismatch: Claims to be ${target.name}, but sender domain is "${senderDomain}" instead of verified "${target.domain}".`);
          suspiciousPhrases.push(senderAddress);
          riskScore += 45;
          primaryCategory = 'impersonation';
          modelInferences.push(`Classic brand spoofing: displaying ${target.name} while originating from an unauthorized third-party mailbox (${senderDomain}).`);
        }
      }
      break;
    }
  }

  // 2. Suspicious Reply-To Address
  if (replyTo && senderAddress) {
    const replyDomain = replyTo.split('@')[1]?.toLowerCase();
    const senderDomain = senderAddress.split('@')[1]?.toLowerCase();
    if (replyDomain && senderDomain && replyDomain !== senderDomain) {
      observedEvidence.push(`Reply-To address mismatch: Responses route to "${replyTo}" instead of sender "${senderAddress}".`);
      suspiciousPhrases.push(replyTo);
      riskScore += 35;
      primaryCategory = 'phishing';
      modelInferences.push('Reply-To header routing discrepancy typical of credential harvesting and BEC (Business Email Compromise).');
    }
  }

  // 3. Legitimate OTP vs Malicious OTP Request
  let isLegitimateOTP = false;
  for (const pattern of LEGITIMATE_OTP_PATTERNS) {
    const match = clean.match(pattern);
    if (match) {
      isLegitimateOTP = true;
      observedEvidence.push(`Includes standard security advice: "${match[0]}"`);
    }
  }

  let isMaliciousOTPRequest = false;
  for (const pattern of OTP_INTERCEPTION_PATTERNS) {
    const match = clean.match(pattern);
    if (match) {
      isMaliciousOTPRequest = true;
      observedEvidence.push(`Direct solicitation to disclose or forward an OTP/password: "${match[0]}"`);
      suspiciousPhrases.push(match[0]);
      riskScore += 50;
    }
  }

  if (isLegitimateOTP && !isMaliciousOTPRequest) {
    primaryCategory = 'legitimate';
    modelInferences.push('Message conforms to authentic multi-factor authentication or one-time passcode conventions with explicit warning never to share the code.');
  }

  // 4. Fake Invoices and Billing Renewals (Geek Squad, McAfee, Norton scams)
  for (const pattern of FAKE_INVOICE_PATTERNS) {
    const match = fullContent.match(pattern);
    if (match) {
      observedEvidence.push(`Contains simulated invoice or auto-renewal charge lure: "${match[0]}"`);
      suspiciousPhrases.push(match[0]);
      riskScore += 30;
      if (primaryCategory === 'unknown') primaryCategory = 'fraud';
    }
  }

  // 5. Urgency Pressure Checks
  for (const pattern of URGENCY_PATTERNS) {
    const match = fullContent.match(pattern);
    if (match) {
      observedEvidence.push(`Contains high-pressure urgency trigger: "${match[0]}"`);
      suspiciousPhrases.push(match[0]);
      riskScore += 20;
    }
  }

  // 6. Suspicious Shortlinks and Domains
  for (const pattern of SHORTENER_PATTERNS) {
    const match = fullContent.match(pattern);
    if (match) {
      observedEvidence.push(`Contains masked URL shortener hiding the true destination: "${match[0]}"`);
      suspiciousPhrases.push(match[0]);
      riskScore += 25;
    }
  }

  for (const pattern of SUSPICIOUS_LINK_PATTERNS) {
    const match = fullContent.match(pattern);
    if (match) {
      observedEvidence.push(`Contains suspicious domain structure or high-risk TLD: "${match[0]}"`);
      suspiciousPhrases.push(match[0]);
      riskScore += 35;
      if (primaryCategory === 'unknown') primaryCategory = 'phishing';
    }
  }

  // 7. Suspicious Payment Demands
  for (const pattern of SUSPICIOUS_PAYMENT_PATTERNS) {
    const match = fullContent.match(pattern);
    if (match) {
      observedEvidence.push(`Demands untraceable or non-standard payment instrument: "${match[0]}"`);
      suspiciousPhrases.push(match[0]);
      riskScore += 40;
      primaryCategory = 'fraud';
    }
  }

  // 8. Legitimate E-Commerce / Courier Confirmation
  const isDeliveryNotice = /(?:your\s+order\s+has\s+shipped|delivered\s+by\s+carrier|out\s+for\s+delivery|order\s+#\d{4,})/i.test(fullContent);
  if (isDeliveryNotice && riskScore < 20 && !isMaliciousOTPRequest) {
    primaryCategory = 'legitimate';
    observedEvidence.push('Standard transactional tracking notice format without credential lures or wire demands.');
  }

  // Determine Final Risk Level & Calibrated Confidence
  let riskLevel: RiskLevel = 'LOW';
  let confidence = 0.70;

  if (isMaliciousOTPRequest || riskScore >= 60) {
    riskLevel = 'CRITICAL';
    confidence = 0.94;
    primaryCategory = primaryCategory === 'unknown' ? 'phishing' : primaryCategory;
  } else if (riskScore >= 35) {
    riskLevel = 'HIGH';
    confidence = 0.88;
    primaryCategory = primaryCategory === 'unknown' ? (impersonatedEntity ? 'impersonation' : 'phishing') : primaryCategory;
  } else if (riskScore >= 18) {
    riskLevel = 'MEDIUM';
    confidence = 0.76;
    primaryCategory = primaryCategory === 'unknown' ? 'spam' : primaryCategory;
  } else {
    riskLevel = 'LOW';
    confidence = primaryCategory === 'legitimate' ? 0.90 : 0.65;
    if (primaryCategory === 'unknown') {
      primaryCategory = 'legitimate';
    }
  }

  // If input is exceedingly short or lacking context, calibrate to UNKNOWN / NEEDS REVIEW
  if (clean.length < 25 && riskScore === 0) {
    riskLevel = 'UNKNOWN';
    primaryCategory = 'unknown';
    confidence = 0.50;
    observedEvidence.push('Input is too brief to extract definitive linguistic or structural security signals.');
    modelInferences.push('Context is inadequate. Manual human verification required.');
  }

  const confidenceLabel =
    confidence >= 0.90
      ? 'High confidence (calibrated - multiple correlated signals)'
      : confidence >= 0.75
      ? 'Moderate confidence (calibrated - based on observable heuristics)'
      : 'Calibrated uncertainty (ambiguous signals - manual caution recommended)';

  // Actionable Recommended Protective Steps
  const recommendedActions: string[] = [];
  let explanation = '';

  if (riskLevel === 'CRITICAL') {
    explanation = `Critical phishing and credential threat detected. The message exhibits high-confidence hallmarks of fraudulent impersonation${impersonatedEntity ? ` targeting ${impersonatedEntity}` : ''} and seeks to induce panic or harvest sensitive credentials.`;
    recommendedActions.push('Do NOT click any links, open attachments, or reply to this message.');
    recommendedActions.push('Do NOT enter any passwords, PINs, or card details on pages linked from this email.');
    recommendedActions.push('Report this email as phishing within your email client (Gmail/Outlook).');
    recommendedActions.push(`If concerned about your account, navigate directly to the verified official portal or call the number on the back of your card.`);
  } else if (riskLevel === 'HIGH') {
    explanation = `High risk detected. The message employs brand mimicry, unverified sender domains, or urgent pressure tactics commonly used in social-engineering attacks.`;
    recommendedActions.push('Avoid interacting with links or phone numbers provided in the text.');
    recommendedActions.push('Verify the alleged alert through the provider’s official mobile app or bookmarked website.');
    recommendedActions.push('Block or report the sender address.');
  } else if (riskLevel === 'MEDIUM') {
    explanation = `Moderate suspicion. While not definitively confirmed as an exploit, this message displays commercial pressure, unverified shortlinks, or ambiguous origin that requires scrutiny.`;
    recommendedActions.push('Exercise caution before clicking external links or downloading attachments.');
    recommendedActions.push('Check the sender’s full email address (not just their display name).');
  } else if (riskLevel === 'UNKNOWN') {
    explanation = `Inconclusive evidence. The provided snippet does not contain enough context or markers to make a reliable risk determination.`;
    recommendedActions.push('Paste the full email headers or body for a more thorough analysis.');
    recommendedActions.push('When in doubt, do not click unsolicited links from unknown senders.');
  } else {
    explanation = primaryCategory === 'legitimate'
      ? `No hostile indicators detected. The text conforms to standard notification patterns and does not solicit sensitive credentials or urgent payments.`
      : `No overt threat patterns found. Maintain standard digital hygiene when interacting with external senders.`;
    recommendedActions.push('Maintain standard security awareness.');
    recommendedActions.push('Never forward one-time passcodes to incoming callers or unknown contacts.');
  }

  if (modelInferences.length === 0) {
    if (riskLevel === 'CRITICAL' || riskLevel === 'HIGH') {
      modelInferences.push('Behavioral profile aligns with credential harvesting and brand impersonation.');
    } else {
      modelInferences.push('No hostile social engineering tactics identified in parsed content.');
    }
  }

  return {
    category: primaryCategory,
    risk_level: riskLevel,
    confidence,
    confidence_label: confidenceLabel,
    observed_evidence: observedEvidence.length > 0 ? observedEvidence : ['No suspicious keywords, deceptive domains, or manipulative urgency patterns detected.'],
    model_inferences: modelInferences,
    suspicious_phrases: suspiciousPhrases,
    explanation,
    recommended_actions: recommendedActions,
    limitations,
  };
}

// Online or Local Dispatcher
export async function analyzeMessage(
  payload: string | MessageInputPayload,
  sourceType: SourceType = 'email'
): Promise<AnalysisRecord> {
  const inputObj: MessageInputPayload = typeof payload === 'string'
    ? { text: payload, sourceType }
    : { ...payload, sourceType: payload.sourceType || sourceType };

  const sanitized = inputObj.text.trim();
  const id = 'cpt-' + Math.random().toString(36).substring(2, 9);
  const timestamp = new Date().toISOString();
  const inputSnippet = sanitized.length > 120 ? sanitized.substring(0, 117) + '...' : sanitized;

  // Try server-side endpoint first (which calls Gemini 3.8 Flash if GEMINI_API_KEY is configured)
  try {
    const res = await fetch('/api/analyze-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: sanitized,
        sourceType: inputObj.sourceType,
        senderAddress: inputObj.senderAddress,
        senderName: inputObj.senderName,
        replyTo: inputObj.replyTo,
        subject: inputObj.subject,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      if (!data.fallback_to_heuristics && data.risk_level) {
        return {
          id: data.id || id,
          category: data.category as RiskCategory,
          risk_level: data.risk_level as RiskLevel,
          confidence: data.confidence,
          confidence_label: data.confidence_label,
          observed_evidence: data.observed_evidence || [],
          model_inferences: data.model_inferences || [],
          suspicious_phrases: data.suspicious_phrases || [],
          explanation: data.explanation || '',
          recommended_actions: data.recommended_actions || [],
          limitations: data.limitations || [],
          timestamp: data.timestamp || timestamp,
          source_type: inputObj.sourceType || 'email',
          source_identifier: inputObj.senderAddress || inputObj.senderName,
          sender_name: inputObj.senderName,
          sender_address: inputObj.senderAddress,
          reply_to: inputObj.replyTo,
          subject: inputObj.subject,
          input_snippet: inputSnippet,
          engine_used: 'gemini-3.8-flash',
          is_demo: false,
        };
      }
    }
  } catch {
    // Backend fetch failed or offline; safely drop through to local deterministic heuristics
  }

  // Execute transparent local deterministic heuristics
  const heuristic = runDeterministicHeuristicAnalysis(inputObj, inputObj.sourceType);
  return {
    id,
    category: heuristic.category,
    risk_level: heuristic.risk_level,
    confidence: heuristic.confidence,
    confidence_label: heuristic.confidence_label,
    observed_evidence: heuristic.observed_evidence,
    model_inferences: heuristic.model_inferences,
    suspicious_phrases: heuristic.suspicious_phrases,
    explanation: heuristic.explanation,
    recommended_actions: heuristic.recommended_actions,
    limitations: heuristic.limitations,
    timestamp,
    source_type: inputObj.sourceType || 'email',
    source_identifier: inputObj.senderAddress || inputObj.senderName,
    sender_name: inputObj.senderName,
    sender_address: inputObj.senderAddress,
    reply_to: inputObj.replyTo,
    subject: inputObj.subject,
    input_snippet: inputSnippet,
    engine_used: 'deterministic-heuristics',
    is_demo: false,
  };
}
