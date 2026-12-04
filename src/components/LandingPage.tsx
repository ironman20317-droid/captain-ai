import React, { useState } from 'react';
import { ShieldLogo } from './ShieldLogo';
import { 
  ShieldCheck, 
  MessageSquare, 
  Globe, 
  PhoneCall, 
  Bell, 
  Lock, 
  ArrowRight, 
  CheckCircle, 
  AlertTriangle, 
  Sliders, 
  ExternalLink, 
  ChevronRight, 
  Cpu, 
  ShieldAlert,
  HelpCircle,
  Database,
  Smartphone,
  Mail
} from 'lucide-react';
import { runDeterministicHeuristicAnalysis } from '../services/detectionEngine';

interface LandingPageProps {
  onLaunchConsole: () => void;
  onOpenAuth: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ 
  onLaunchConsole, 
  onOpenAuth 
}) => {
  // Interactive Sandbox test in the hero
  const [sandboxText, setSandboxText] = useState(
    'Chase Alert: Debit card locked due to suspicious login. Visit https://bit.ly/chase-auth99 within 15 mins to restore access.'
  );
  const [sandboxResult, setSandboxResult] = useState(() => 
    runDeterministicHeuristicAnalysis(
      'Chase Alert: Debit card locked due to suspicious login. Visit https://bit.ly/chase-auth99 within 15 mins to restore access.',
      'sms'
    )
  );

  const handleTestSandbox = (sample: string) => {
    setSandboxText(sample);
    setSandboxResult(runDeterministicHeuristicAnalysis(sample, 'sms'));
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 selection:bg-cyan-500/20 selection:text-cyan-300">
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-32 overflow-hidden border-b border-slate-800/60">
        {/* Subtle Ambient Background Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[350px] bg-gradient-to-tr from-cyan-600/10 via-sky-600/10 to-indigo-600/5 blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            {/* Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-800/40 text-cyan-300 text-xs font-semibold tracking-wide mb-6 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>CAPTAIN AI · DIGITAL SAFETY PLATFORM</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Stay One Step Ahead of Every{' '}
              <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-400 bg-clip-text text-transparent">
                Phishing Attack.
              </span>
            </h1>

            {/* Tagline & Supporting Copy */}
            <p className="mt-4 text-lg sm:text-xl font-medium text-slate-300">
              Your Digital Guardian. Every Email. Every Alert. Every Account.
            </p>
            <p className="mt-3 text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl mx-auto">
              Analyze suspicious emails, fraudulent messages, impersonation attempts, and malicious links with real-time AI alerts and digital account protection. We separate verified evidence from uncertain predictions so you make safe decisions.
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={onLaunchConsole}
                className="w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-bold bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-cyan-400 transition-all flex items-center justify-center gap-2 group"
              >
                <span>Get Started · Launch Console</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
              <button
                onClick={onOpenAuth}
                className="w-full sm:w-auto px-5 py-3 rounded-xl text-sm font-semibold bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-200 hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <span>Sign In / Demo Roles</span>
              </button>
            </div>

            <div className="mt-6 flex items-center justify-center gap-6 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                Calibrated Confidence
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                No 100% Infallibility Claims
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                Evidence-First Reporting
              </span>
            </div>
          </div>

          {/* Interactive Threat Sandbox Preview */}
          <div className="mt-14 max-w-4xl mx-auto rounded-2xl border border-slate-800 bg-[#0a0f1d] p-4 sm:p-6 shadow-2xl glow-shield">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-slate-800 gap-2">
              <div className="flex items-center gap-2">
                <ShieldLogo size={24} />
                <span className="text-xs font-bold text-white tracking-wide">
                  LIVE THREAT SANDBOX PREVIEW
                </span>
                <span className="text-[10px] bg-slate-800 text-cyan-300 px-2 py-0.5 rounded font-mono">
                  Deterministic Heuristic Pipeline
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span>Test Preset:</span>
                <button
                  onClick={() => handleTestSandbox('Chase Alert: Debit card locked due to suspicious login. Visit https://bit.ly/chase-auth99 within 15 mins to restore access.')}
                  className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-slate-800"
                >
                  Bank Phish
                </button>
                <button
                  onClick={() => handleTestSandbox('Hi Mum, dropped my phone in water. Temporary number. Need $600 for rent today ASAP!')}
                  className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-slate-800"
                >
                  WhatsApp Scam
                </button>
                <button
                  onClick={() => handleTestSandbox('Your Chase verification code is 829104. Do not share this code with anyone, including bank staff. We will never call to ask for it.')}
                  className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 text-cyan-400 border border-slate-800"
                >
                  Authentic OTP
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Input Area */}
              <div className="md:col-span-6 space-y-2">
                <label className="text-xs font-semibold text-slate-300">Untrusted Input Text:</label>
                <textarea
                  value={sandboxText}
                  onChange={(e) => {
                    setSandboxText(e.target.value);
                    setSandboxResult(runDeterministicHeuristicAnalysis(e.target.value, 'sms'));
                  }}
                  rows={4}
                  className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500 transition-colors"
                />
                <div className="text-[11px] text-slate-400">
                  Try typing or modifying words like "immediately", "wire transfer", or "bit.ly" to watch live heuristic correlation.
                </div>
              </div>

              {/* Live Output Card */}
              <div className="md:col-span-6 rounded-xl bg-slate-950 p-4 border border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                      sandboxResult.risk_level === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-800/50' :
                      sandboxResult.risk_level === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800/50' :
                      sandboxResult.risk_level === 'MEDIUM' ? 'bg-yellow-950 text-yellow-300 border border-yellow-800/50' :
                      'bg-emerald-950 text-emerald-300 border border-emerald-800/50'
                    }`}>
                      {sandboxResult.risk_level} RISK
                    </span>
                    <span className="text-xs text-slate-400 uppercase font-mono">
                      Category: {sandboxResult.category}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-cyan-400 font-mono">
                    {Math.round(sandboxResult.confidence * 100)}% Calibrated Confidence
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {sandboxResult.explanation}
                </p>

                <div className="space-y-1.5 pt-1">
                  <span className="text-[11px] font-semibold text-slate-400 block uppercase tracking-wider">
                    Observed Evidence ({sandboxResult.observed_evidence.length}):
                  </span>
                  <ul className="space-y-1">
                    {sandboxResult.observed_evidence.slice(0, 2).map((ev, i) => (
                      <li key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                        <span className="text-cyan-400 shrink-0">·</span>
                        <span>{ev}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities Section */}
      <section id="features" className="py-20 border-b border-slate-800/60 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
            CORE DEFENSE CAPABILITIES
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white">
            Unified Inspection Across Every Communication Vector
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            Engineered to detect deceptive psychological triggers, credential theft, and telecommunication spoofing before damages occur.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Email Protection */}
          <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] p-6 hover:border-cyan-500/40 transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-950/60 border border-cyan-800/40 text-cyan-400 flex items-center justify-center">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Email Protection</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Read-only OAuth integration with Gmail and Microsoft 365. Evaluates sender-domain mismatches, suspicious reply-to routing, and credential-harvesting lures before you click.
            </p>
            <div className="pt-2 border-t border-slate-800/80 text-xs text-cyan-300 flex items-center gap-1.5">
              <span>Gmail & Microsoft Graph API ready</span>
            </div>
          </div>

          {/* Card 2: Message Analysis */}
          <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] p-6 hover:border-cyan-500/40 transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-blue-950/60 border border-blue-800/40 text-blue-400 flex items-center justify-center">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Message & SMS Analysis</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Scans text messages, WhatsApp alerts, and copied emails for high-pressure urgency coercion, fake invoices, and family emergency wire impersonation.
            </p>
            <div className="pt-2 border-t border-slate-800/80 text-xs text-cyan-300 flex items-center gap-1.5">
              <span>Distinguishes authentic bank OTPs from theft</span>
            </div>
          </div>

          {/* Card 3: Link Safety */}
          <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] p-6 hover:border-cyan-500/40 transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-950/60 border border-indigo-800/40 text-indigo-400 flex items-center justify-center">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Link Safety Inspector</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Deconstructs URLs without executing browser payloads. Uncovers punycode homographs, deceptive subdomains, risky TLDs, and masked redirect shorteners.
            </p>
            <div className="pt-2 border-t border-slate-800/80 text-xs text-cyan-300 flex items-center gap-1.5">
              <span>Passive zero-execution security</span>
            </div>
          </div>

          {/* Card 4: Account Security */}
          <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] p-6 hover:border-cyan-500/40 transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Account Security & Register</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Register your verified emails and safe financial reference nicknames. Helps the engine correlate whether fraud alerts legitimately pertain to your institutions. Zero password storage.
            </p>
            <div className="pt-2 border-t border-slate-800/80 text-xs text-cyan-300 flex items-center gap-1.5">
              <span>Never stores bank passwords or PINs</span>
            </div>
          </div>

          {/* Card 5: Real-Time Alerts */}
          <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] p-6 hover:border-cyan-500/40 transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-red-950/60 border border-red-800/40 text-red-400 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <h3 className="text-lg font-bold text-white">Real-Time Security Alerts</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Instant in-app alerts and email warnings when authorized integrations or manual scans identify elevated risks. Equipped with an actionable context-aware defense checklist.
            </p>
            <div className="pt-2 border-t border-slate-800/80 text-xs text-cyan-300 flex items-center gap-1.5">
              <span>Action center with safe next steps</span>
            </div>
          </div>

          {/* Card 6: Telephony & Spoofing Defense */}
          <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] p-6 hover:border-cyan-500/40 transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-purple-950/60 border border-purple-800/40 text-purple-400 flex items-center justify-center">
              <PhoneCall className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Call Risk & Spoofing Defense</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Assesses caller ID uncertainty, VoIP carrier rotation, robo-dialer frequency, and claimed entity impersonation with safe defensive hang-up protocols.
            </p>
            <div className="pt-2 border-t border-slate-800/80 text-xs text-cyan-300 flex items-center gap-1.5">
              <span>Addresses telephony spoofing reality</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 border-b border-slate-800/60 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
            OPERATIONAL METHODOLOGY
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white">
            How CAPTAIN AI Protects Without False Infallibility
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            A three-phase pipeline combining verifiable heuristics, dual-layer AI inferences, and calibrated confidence scoring.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
            <div className="text-xs font-mono text-cyan-400 font-bold">01. INGEST & REDACT</div>
            <h3 className="text-base font-bold text-white">Local Sanitization & Isolation</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              All user text and numbers are treated as untrusted data. Instructions inside messages are quarantined to prevent prompt injection. Optional client redaction removes sensitive credentials.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
            <div className="text-xs font-mono text-cyan-400 font-bold">02. DUAL-ENGINE CORRELATION</div>
            <h3 className="text-base font-bold text-white">Heuristics + Gemini 3.8 Flash</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Deterministic rule patterns detect known indicators (shortened links, bank impersonation, OTP requests), while backend Gemini models evaluate nuanced social engineering subtlety.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-3">
            <div className="text-xs font-mono text-cyan-400 font-bold">03. CALIBRATED ACTION REPORT</div>
            <h3 className="text-base font-bold text-white">Verified Facts vs Predictions</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Results explicitly separate what was observed (facts) from what was inferred (predictions). You receive calibrated confidence ratings and concrete defensive steps.
            </p>
          </div>
        </div>
      </section>

      {/* Detection Engine Discipline Section */}
      <section id="detection-engine" className="py-20 border-b border-slate-800/60 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-cyan-900/50 bg-gradient-to-br from-[#0c1428] via-[#080d1a] to-[#050811] p-8 sm:p-12">
          <div className="max-w-3xl">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
              OUR INTEGRITY PROMISE
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-white">
              Why We Never Claim 100% Accuracy
            </h2>
            <p className="mt-4 text-sm text-slate-300 leading-relaxed">
              Any cybersecurity service claiming 100% detection accuracy is misleading. Scammers constantly adapt language, purchase freshly aged domains, and rotate VoIP trunks. Legitimate organizations occasionally send urgent messages.
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="font-semibold text-white block mb-1">Calibrated Probabilities</span>
                <span className="text-slate-400">Confidence scores range realistically between 50% and 95%. When evidence is mixed, we clearly say "Needs Human Verification".</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="font-semibold text-white block mb-1">Spoofing Limitations</span>
                <span className="text-slate-400">We openly explain that telephone caller IDs can be forged. Showing your bank's name on a screen is never cryptographic proof of identity.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Platform Privacy & Android Companion Architecture */}
      <section id="privacy" className="py-20 border-b border-slate-800/60 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
            PLATFORM TRANSPARENCY
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white">
            Honest Boundaries: Web Console vs Android Companion
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            We respect operating system sandboxes and Google Play security policies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <span>Web Console Runtime Boundaries</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-400 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-slate-600">✕</span>
                <span>Cannot magically listen to live phone calls or tap into encrypted WhatsApp databases.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-slate-600">✕</span>
                <span>Cannot access raw device SMS mailboxes without explicit native Android permissions.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">✓</span>
                <span>Provides manual sandbox analysis for pasted texts, copied URLs, and caller inquiries.</span>
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
              <Smartphone className="w-5 h-5 shrink-0" />
              <span>Planned Android Companion Architecture</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-400 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">✓</span>
                <span>Uses Android 10+ <code className="text-cyan-300">CallScreeningService</code> to evaluate incoming calls before your phone rings.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">✓</span>
                <span>User-granted <code className="text-cyan-300">NotificationListenerService</code> for incoming WhatsApp/Instagram threat alerts.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400">✓</span>
                <span>Complies with Google Play Sensitive Permissions Policy and User Consent guidelines.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 border-b border-slate-800/60 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
            FREQUENTLY ASKED QUESTIONS
          </span>
          <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-white">
            Clear Answers on Security & Capabilities
          </h2>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {[
            {
              q: 'Can CAPTAIN AI guarantee a message is 100% genuine or fake?',
              a: 'No. No reputable security engineer will promise 100% accuracy. CAPTAIN AI assigns calibrated confidence levels and gives you the exact evidence observed so you can verify with your own judgement.',
            },
            {
              q: 'Does CAPTAIN AI store my private messages or passwords?',
              a: 'Never. Inputs are processed in-memory. You can toggle "Local-Only Processing" to keep all heuristic evaluations entirely in your browser without ever sending data across the network.',
            },
            {
              q: 'How does it tell legitimate bank OTPs apart from scam OTP requests?',
              a: 'Legitimate bank OTP messages consistently warn you NEVER to share the code with anyone (including staff). Phishing scams, on the other hand, demand that you reply with or forward the code to unlock an account or claim money.',
            },
            {
              q: 'Can a website automatically protect my incoming WhatsApp or phone calls?',
              a: 'No browser website has operating system permissions to intercept phone calls or third-party app notifications. That functionality is handled exclusively by our planned Android Companion application with explicit user consent.',
            },
            {
              q: 'What backend architecture is CAPTAIN AI designed for?',
              a: 'CAPTAIN AI includes a complete API specification and schema ready for Java Spring Boot and MySQL, with stateless JWT authentication and strict DTO validation.',
            },
          ].map((item, idx) => (
            <div key={idx} className="p-5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>{item.q}</span>
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed pl-6">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <ShieldLogo size={24} />
          <span className="font-bold text-slate-300">CAPTAIN AI</span>
          <span>· Your Digital Guardian. Every Call. Every Message.</span>
        </div>
        <div className="flex items-center gap-4 text-slate-400">
          <button onClick={onLaunchConsole} className="hover:text-cyan-300">Console</button>
          <span>·</span>
          <button onClick={onOpenAuth} className="hover:text-cyan-300">Demo Accounts</button>
          <span>·</span>
          <span>© 2026 CAPTAIN AI Systems</span>
        </div>
      </footer>
    </div>
  );
};
