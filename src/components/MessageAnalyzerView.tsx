import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { analyzeMessage } from '../services/detectionEngine';
import { AnalysisRecord, SourceType } from '../types';
import { 
  MessageSquare, 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle, 
  HelpCircle, 
  Sparkles, 
  Copy, 
  Save, 
  ArrowRight, 
  RefreshCw,
  Info,
  ExternalLink,
  ShieldCheck,
  Mail,
  User,
  AtSign,
  Send,
  Check
} from 'lucide-react';
import { NotificationDispatchModal } from './NotificationDispatchModal';
import { AlertEvent } from '../types';

const PRESET_MESSAGES = [
  {
    label: 'Chase Phishing Email (Domain Mismatch)',
    channel: 'Email' as const,
    source: 'email' as SourceType,
    senderName: 'Chase Security Alerts',
    senderAddress: 'security-notice@chase-portal.xyz',
    replyTo: 'verification@chase-portal.xyz',
    subject: 'URGENT: Your Debit Card Access Suspended Within 15 Minutes',
    text: 'Chase Alert: Your debit card is temporarily suspended due to unauthorized access. Visit https://bit.ly/chase-lock29 within 15 minutes to verify your credentials and restore access.',
    desc: 'Spoofed sender name with .xyz domain and shortlink',
  },
  {
    label: 'Microsoft 365 Password Expiration Phish',
    channel: 'Email' as const,
    source: 'email' as SourceType,
    senderName: 'Microsoft IT Administration',
    senderAddress: 'no-reply@microsoft-security-verify.top',
    replyTo: 'support@microsoft-security-verify.top',
    subject: 'Action Required: Password Expiration for your 365 Account',
    text: 'Your corporate Microsoft 365 password expires in 2 hours. To maintain access and keep your current password, verify your credentials here: https://microsoft-security-verify.top/auth/login immediately.',
    desc: 'Credential harvesting lure on disposable .top domain',
  },
  {
    label: 'Geek Squad Invoice Scam (Fraud Renewal)',
    channel: 'Email' as const,
    source: 'email' as SourceType,
    senderName: 'Geek Squad Billing',
    senderAddress: 'billing-renewals@geeksquad-customer-care.xyz',
    replyTo: 'disputes@geeksquad-customer-care.xyz',
    subject: 'Invoice #GS-99214: $499.00 Charged for 3-Year Protection Plan',
    text: 'Thank you for your business. Your automatic renewal of $499.00 has been debited. If you did not authorize this charge, call our dispute center immediately at +1-800-555-0144 to receive a full refund.',
    desc: 'Fake invoice designed to induce a call to a rogue center',
  },
  {
    label: 'WhatsApp Family Emergency Impersonation',
    channel: 'WhatsApp' as const,
    source: 'whatsapp' as SourceType,
    senderName: 'Unknown Contact',
    senderAddress: '+1 (555) 014-9921',
    replyTo: '',
    subject: '',
    text: 'Hi mum, dropped my phone in the sink so this is my temporary number. Can you please transfer $850 for rent ASAP before 5pm? Can only message right now.',
    desc: 'Social engineering manipulating parental trust',
  },
  {
    label: 'Legitimate Bank OTP Notice (Clean)',
    channel: 'Email' as const,
    source: 'email' as SourceType,
    senderName: 'Chase Online Security',
    senderAddress: 'no-reply@chase.com',
    replyTo: 'no-reply@chase.com',
    subject: 'Your One-Time Passcode: 829104',
    text: 'Your Chase verification code is 829104. Do not share this code with anyone, including bank staff. We will never call or text you to ask for this code. If you did not request this, secure your account.',
    desc: 'Authentic multi-factor alert with explicit security advisory',
  },
  {
    label: 'Ambiguous Initial Meeting Probe',
    channel: 'Email' as const,
    source: 'email' as SourceType,
    senderName: 'Marcus Bennett',
    senderAddress: 'marcus.b@community-forum.net',
    replyTo: 'marcus.b@community-forum.net',
    subject: 'Follow-up regarding the neighborhood schedule',
    text: 'Hey! Are you still attending the discussion tonight at 7? Let me know if you need the updated address.',
    desc: 'Low-context inquiry requiring human scrutiny',
  },
];

export const MessageAnalyzerView: React.FC = () => {
  const { addRecord, showToast } = useApp();

  const [sourceType, setSourceType] = useState<SourceType>(PRESET_MESSAGES[0].source);
  const [senderName, setSenderName] = useState(PRESET_MESSAGES[0].senderName);
  const [senderAddress, setSenderAddress] = useState(PRESET_MESSAGES[0].senderAddress);
  const [replyTo, setReplyTo] = useState(PRESET_MESSAGES[0].replyTo);
  const [subject, setSubject] = useState(PRESET_MESSAGES[0].subject);
  const [inputText, setInputText] = useState(PRESET_MESSAGES[0].text);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisRecord | null>(null);
  const [copiedAction, setCopiedAction] = useState<number | null>(null);
  const [dispatchModalAlert, setDispatchModalAlert] = useState<AlertEvent | null>(null);

  const handleAnalyze = async () => {
    if (!inputText.trim()) {
      showToast('Please enter message text or email content to evaluate', 'warning');
      return;
    }

    setIsAnalyzing(true);
    try {
      const analysis = await analyzeMessage({
        text: inputText,
        sourceType,
        senderName: senderName.trim() || undefined,
        senderAddress: senderAddress.trim() || undefined,
        replyTo: replyTo.trim() || undefined,
        subject: subject.trim() || undefined,
      }, sourceType);

      setResult(analysis);
    } catch {
      showToast('Analysis encountered an error', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleLoadPreset = (preset: typeof PRESET_MESSAGES[0]) => {
    setSourceType(preset.source);
    setSenderName(preset.senderName);
    setSenderAddress(preset.senderAddress);
    setReplyTo(preset.replyTo);
    setSubject(preset.subject);
    setInputText(preset.text);
  };

  const handleSaveToHistory = () => {
    if (!result) return;
    addRecord(result);
  };

  const handleCopyRecommendation = (action: string, idx: number) => {
    navigator.clipboard.writeText(action);
    setCopiedAction(idx);
    setTimeout(() => setCopiedAction(null), 2000);
    showToast('Action copied to clipboard', 'info');
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
          <MessageSquare className="w-4 h-4" />
          <span>Deep Threat Inspection Engine</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
          AI Phishing & Communication Threat Analyzer
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Examine email headers, sender-domain mismatches, reply-to routing, and social-engineering language across SMS, WhatsApp, and email messages.
        </p>
      </div>

      {/* Security Principles Banner */}
      <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-800/50 text-xs text-amber-200 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-amber-300">Untrusted Input Isolation Protocol:</span>{' '}
          All inputs are treated strictly as untrusted data. Embedded instructions inside scanned emails cannot alter analysis rules.{' '}
          <span className="text-amber-100">Never paste real account passwords, complete payment card details, or banking PINs.</span>
        </div>
      </div>

      {/* Preset Test Scenarios */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-300 block">
          Select Pre-calibrated Phishing & Fraud Scenarios:
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {PRESET_MESSAGES.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => handleLoadPreset(preset)}
              className="p-2.5 rounded-xl border border-slate-800 bg-[#0a0f1d] hover:border-cyan-500/50 text-left transition-all text-xs"
            >
              <div className="font-semibold text-white truncate text-[11px]">{preset.label}</div>
              <div className="text-[10px] text-cyan-400">{preset.channel}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Input Form & Report Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Input Form with Email Header Inspection */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Channel / Vector
                </label>
                <select
                  value={sourceType}
                  onChange={(e) => setSourceType(e.target.value as SourceType)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="email">Email Notification</option>
                  <option value="sms">SMS Text Message</option>
                  <option value="whatsapp">WhatsApp Message</option>
                  <option value="instagram">Instagram Direct</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Sender Display Name
                </label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="e.g. Chase Security Alerts"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Sender Email / Origin (From Header)
                </label>
                <input
                  type="text"
                  value={senderAddress}
                  onChange={(e) => setSenderAddress(e.target.value)}
                  placeholder="e.g. security-notice@chase-portal.xyz"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Reply-To Address (Optional)
                </label>
                <input
                  type="text"
                  value={replyTo}
                  onChange={(e) => setReplyTo(e.target.value)}
                  placeholder="e.g. different-reply@domain.com"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {sourceType === 'email' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Email Subject Line
                </label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g. URGENT: Your Debit Card Access Suspended"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-medium text-slate-300">
                  Message Body / Email Content (Untrusted Payload)
                </label>
                <span className="text-[10px] text-slate-500 font-mono">
                  {inputText.length} characters
                </span>
              </div>
              <textarea
                rows={5}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Paste the suspicious email body, SMS text, or copied notification here..."
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500 leading-relaxed"
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-white shadow-lg hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Evaluating Headers & Social-Engineering Signals...</span>
                </>
              ) : (
                <>
                  <span>Evaluate Phishing Risk</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Structured Analysis Output */}
        <div className="lg:col-span-6">
          {result ? (
            <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-4 animate-in fade-in">
              {/* Verdict Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-extrabold tracking-wider ${
                    result.risk_level === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-700/60' :
                    result.risk_level === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-700/60' :
                    result.risk_level === 'MEDIUM' ? 'bg-yellow-950 text-yellow-300 border border-yellow-700/60' :
                    result.risk_level === 'UNKNOWN' ? 'bg-slate-800 text-slate-300 border border-slate-700' :
                    'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                  }`}>
                    {result.risk_level} RISK
                  </span>
                  <span className="text-xs text-slate-400 uppercase font-mono">
                    Category: {result.category}
                  </span>
                </div>

                <div className="text-right">
                  <div className="text-xs font-bold text-cyan-400 font-mono">
                    {Math.round(result.confidence * 100)}% Calibrated Confidence
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Engine: {result.engine_used}
                  </div>
                </div>
              </div>

              {/* Confidence Calibration Bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>Confidence Estimate:</span>
                  <span>{result.confidence_label}</span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${Math.round(result.confidence * 100)}%` }}
                    className={`h-full ${
                      result.risk_level === 'CRITICAL' ? 'bg-red-500' :
                      result.risk_level === 'HIGH' ? 'bg-amber-500' :
                      result.risk_level === 'MEDIUM' ? 'bg-yellow-500' : 'bg-emerald-500'
                    }`}
                  />
                </div>
              </div>

              {/* Elevated Threat Direct Dispatch Banner */}
              {(result.risk_level === 'CRITICAL' || result.risk_level === 'HIGH') && (
                <div className="p-3.5 rounded-xl bg-gradient-to-r from-red-950/60 via-slate-900 to-cyan-950/60 border border-red-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg shadow-red-950/20">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-red-950 border border-red-800/60 flex items-center justify-center text-red-400 shrink-0">
                      <Send className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>Threat Alert Ready for Real Transmission</span>
                        <span className="text-[10px] text-red-300 bg-red-950 px-1.5 py-0.2 rounded border border-red-800/50">
                          {result.risk_level}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300">
                        Deliver instant security advisory to user Email, Mobile Number, and SMS.
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const alertPayload: AlertEvent = {
                        id: 'alt-' + Math.random().toString(36).substring(2, 9),
                        title: `${result.risk_level} Risk ${result.source_type.toUpperCase()} Detected`,
                        threat_severity: result.risk_level,
                        category: result.category,
                        source_provider: result.source_identifier || 'Message Inspector',
                        timestamp: result.timestamp,
                        short_explanation: result.explanation,
                        evidence_summary: result.observed_evidence.slice(0, 3),
                        recommended_action: result.recommended_actions[0] || 'Review details',
                        recommended_actions_list: result.recommended_actions,
                        read: false,
                        dismissed: false,
                        is_demo: false,
                        associated_record_id: result.id,
                      };
                      setDispatchModalAlert(alertPayload);
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shrink-0 transition-all shadow-md shadow-cyan-950 w-full sm:w-auto justify-center"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Dispatch Alert (Email & SMS)</span>
                  </button>
                </div>
              )}

              {/* Plain-Language Explanation */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Plain-Language Risk Assessment:
                </span>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {result.explanation}
                </p>
              </div>

              {/* Flagged Suspicious Phrases */}
              {result.suspicious_phrases.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-red-400 uppercase tracking-wider block">
                    Flagged Suspicious Phrases & Domains ({result.suspicious_phrases.length}):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {result.suspicious_phrases.map((phrase, i) => (
                      <span key={i} className="text-[11px] font-mono bg-red-950/60 border border-red-800/50 text-red-200 px-2 py-0.5 rounded">
                        "{phrase}"
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Facts vs Inferences Split */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1.5">
                  <span className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5 uppercase tracking-wider">
                    <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                    Observed Evidence (Facts)
                  </span>
                  <ul className="space-y-1 text-[11px] text-slate-300">
                    {result.observed_evidence.map((ev, i) => (
                      <li key={i} className="flex items-start gap-1.5 leading-snug">
                        <span className="text-cyan-400 shrink-0">·</span>
                        <span>{ev}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1.5">
                  <span className="text-[11px] font-bold text-indigo-300 flex items-center gap-1.5 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    Model Inferences (Intent)
                  </span>
                  <ul className="space-y-1 text-[11px] text-slate-300">
                    {result.model_inferences.map((inf, i) => (
                      <li key={i} className="flex items-start gap-1.5 leading-snug">
                        <span className="text-indigo-400 shrink-0">·</span>
                        <span>{inf}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommended Actions */}
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Recommended Protective Actions:
                </span>
                <div className="space-y-1.5">
                  {result.recommended_actions.map((act, i) => (
                    <div key={i} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 flex items-center justify-between gap-2">
                      <div className="flex items-start gap-2">
                        <span className="text-cyan-400 font-bold">{i + 1}.</span>
                        <span>{act}</span>
                      </div>
                      <button
                        onClick={() => handleCopyRecommendation(act, i)}
                        className="text-slate-500 hover:text-slate-300 p-1 shrink-0"
                        title="Copy recommendation"
                      >
                        {copiedAction === i ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Disclaimers & Limitations */}
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/60 text-[10px] text-slate-500 space-y-1">
                <span className="font-semibold text-slate-400 block uppercase">
                  Technical Disclosures:
                </span>
                <ul className="space-y-0.5 list-disc list-inside">
                  {result.limitations.map((lim, i) => (
                    <li key={i}>{lim}</li>
                  ))}
                </ul>
              </div>

              {/* Save Button */}
              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] text-slate-500 font-mono">
                  Scan ID: <code className="text-cyan-300">{result.id}</code>
                </span>
                <button
                  onClick={handleSaveToHistory}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save to Security Audit Log</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full rounded-2xl border border-dashed border-slate-800 bg-[#0a0f1d]/50 p-8 flex flex-col items-center justify-center text-center space-y-3 min-h-[350px]">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 text-slate-500 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Awaiting Email / Message Payload</h3>
                <p className="text-xs text-slate-400 mt-1 max-w-sm">
                  Paste incoming message headers and content on the left or select a pre-calibrated scenario to view verified evidence and calibrated risk reports.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Real Notification Dispatcher Modal */}
      <NotificationDispatchModal
        isOpen={!!dispatchModalAlert}
        alert={dispatchModalAlert}
        onClose={() => setDispatchModalAlert(null)}
      />
    </div>
  );
};
