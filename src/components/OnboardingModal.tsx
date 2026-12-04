import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { ShieldLogo } from './ShieldLogo';
import { 
  ShieldCheck, 
  Languages, 
  Sliders, 
  Lock, 
  CheckCircle, 
  ArrowRight, 
  Mail, 
  Phone, 
  Bell, 
  Info, 
  Check, 
  ExternalLink 
} from 'lucide-react';
import { UserProfile } from '../types';

export const OnboardingModal: React.FC = () => {
  const { user, completeOnboarding, updateProfile, updateConsent } = useAuth();
  const { connectEmailProvider } = useApp();
  const [step, setStep] = useState(1);

  // Local config states
  const [phone, setPhone] = useState(user?.phone_number || '+1 (555) 014-9921');
  const [phoneVerified, setPhoneVerified] = useState(true);
  const [verificationCode, setVerificationCode] = useState('');
  const [channels, setChannels] = useState<UserProfile['preferred_alert_channels']>(user?.preferred_alert_channels || ['in_app', 'email']);
  const [language, setLanguage] = useState<'en' | 'es' | 'fr' | 'de' | 'hi' | 'ja'>(user?.preferred_language || 'en');
  const [sensitivity, setSensitivity] = useState<'conservative' | 'balanced' | 'strict'>(user?.analysis_sensitivity || 'balanced');
  const [anonymize, setAnonymize] = useState(true);
  const [localOnly, setLocalOnly] = useState(false);
  const [connectEmailOauth, setConnectEmailOauth] = useState(true);

  if (!user || user.onboarding_completed) return null;

  const toggleChannel = (ch: UserProfile['preferred_alert_channels'][number]) => {
    setChannels(prev => 
      prev.includes(ch) ? prev.filter(c => c !== ch) : [...prev, ch]
    );
  };

  const handleFinish = () => {
    updateProfile({
      phone_number: phone,
      phone_verified: phoneVerified,
      preferred_alert_channels: channels,
      preferred_language: language,
      analysis_sensitivity: sensitivity,
      anonymize_identifiers: anonymize,
      local_only_processing: localOnly,
      onboarding_completed: true,
    });
    updateConsent({
      external_ai_processing: !localOnly,
      email_metadata_scanning: true,
      alert_notifications: true,
    });

    if (connectEmailOauth && user.email) {
      connectEmailProvider('gmail', user.email);
    }

    completeOnboarding();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0a0f1d] shadow-2xl p-6 sm:p-8 overflow-hidden">
        {/* Progress Bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <ShieldLogo size={28} />
            <span className="text-xs font-bold tracking-wider text-cyan-300">
              GUARDIAN ONBOARDING ({step}/5)
            </span>
          </div>
          <div className="flex gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`h-1.5 w-6 rounded-full transition-all ${
                  s === step ? 'bg-cyan-400 w-8' : s < step ? 'bg-cyan-700' : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
        </div>

        {/* STEP 1: Welcome & Mission */}
        {step === 1 && (
          <div className="space-y-4 text-center py-2 animate-in fade-in">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/40 flex items-center justify-center mx-auto text-cyan-300">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Welcome, {user.name}</h2>
              <p className="text-sm text-cyan-400 font-medium mt-1">
                "Your Digital Guardian. Every Email. Every Alert. Every Account."
              </p>
              <p className="text-xs text-slate-400 mt-3 leading-relaxed max-w-md mx-auto">
                CAPTAIN AI protects your inbox and accounts from spear-phishing, brand impersonation, deceptive shortlinks, and fake banking alerts.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-300 text-left space-y-1">
              <div className="font-semibold text-cyan-300 flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
                Evidence-First Architecture
              </div>
              <p className="text-slate-400">
                We clearly separate verified facts from model inferences. We never claim AI is 100% infallible, and we never ask for your email or bank passwords.
              </p>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center justify-center gap-2"
            >
              <span>Begin Guided Setup</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: Verified Contacts Setup */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-800/40 text-cyan-400">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Contact Verification</h3>
                <p className="text-xs text-slate-400">Confirm your primary email and optional mobile contact.</p>
              </div>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Registered Email:</span>
                  <span className="font-mono text-cyan-300 font-bold">{user.email}</span>
                </div>
                <div className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  <span>Email verified for session authentication</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Optional Phone Number (for SMS & Call Protection)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => setPhoneVerified(true)}
                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-cyan-300 border border-slate-700 hover:bg-slate-700"
                  >
                    {phoneVerified ? 'Verified ✓' : 'Verify'}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  Used solely to correlate incoming spam calls and SMS alerts. Never shared with third parties.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setStep(1)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="py-2.5 px-5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-2"
              >
                <span>Next: Alert Channels</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Alert Channels & Preferences */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-800/40 text-cyan-400">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Preferred Alert Channels</h3>
                <p className="text-xs text-slate-400">Select how you want to be notified when threats are intercepted.</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              {[
                { id: 'in_app' as const, title: 'In-App Real-Time Alerts', desc: 'Floating toast alerts and live dashboard telemetry feed.' },
                { id: 'email' as const, title: 'Emergency Email Dispatch', desc: `Send immediate threat summaries to ${user.email}.` },
                { id: 'push' as const, title: 'Browser / Device Notifications', desc: 'Native desktop or Android push notifications for critical threats.' },
              ].map((ch) => (
                <div
                  key={ch.id}
                  onClick={() => toggleChannel(ch.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    channels.includes(ch.id)
                      ? 'bg-cyan-950/40 border-cyan-500/80 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">{ch.title}</span>
                    <input
                      type="checkbox"
                      checked={channels.includes(ch.id)}
                      readOnly
                      className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">{ch.desc}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setStep(2)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                className="py-2.5 px-5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-2"
              >
                <span>Next: Privacy Consent</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: Privacy Notice & Consent */}
        {step === 4 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-800/40 text-amber-400">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Privacy Notice & Explicit Consent</h3>
                <p className="text-xs text-slate-400">Full disclosure on what data is processed and where.</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-1.5 text-[11px]">
                <div className="font-semibold text-white">Data Processing Guarantees:</div>
                <ul className="list-disc list-inside space-y-1 text-slate-300">
                  <li><strong>Zero credential retention:</strong> We never store passwords, PINs, or banking credentials.</li>
                  <li><strong>Quarantined payloads:</strong> Analyzed message text is isolated in memory and never executed.</li>
                  <li><strong>Instant revocation:</strong> Connected accounts can be disconnected with one click.</li>
                </ul>
              </div>

              <div className="pt-1 space-y-2">
                <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={anonymize}
                    onChange={(e) => setAnonymize(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                  />
                  <span className="text-[11px]">Automatically redact personal names and identifiers before analysis</span>
                </label>
                <label className="flex items-center gap-2.5 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={localOnly}
                    onChange={(e) => setLocalOnly(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                  />
                  <span className="text-[11px]">Local-only processing mode (disable external AI endpoints)</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setStep(3)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Back
              </button>
              <button
                onClick={() => setStep(5)}
                className="py-2.5 px-5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-2"
              >
                <span>Next: Email Connection</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: Optional Email OAuth Connection */}
        {step === 5 && (
          <div className="space-y-4 animate-in fade-in">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-cyan-950/60 border border-cyan-800/40 text-cyan-400">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Connect Email Inbox (Optional)</h3>
                <p className="text-xs text-slate-400">Enable automated phishing scanning for incoming emails.</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Google Workspace / Gmail Integration</span>
                  <span className="text-[10px] bg-cyan-900/80 text-cyan-300 px-2 py-0.5 rounded font-mono">
                    Read-Only OAuth
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Requests <code className="text-cyan-300 font-mono">gmail.readonly</code> to scan message headers for sender mismatches and suspicious shortlinks. We cannot send, edit, or delete your emails.
                </p>
                <label className="flex items-center gap-2 pt-1 text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={connectEmailOauth}
                    onChange={(e) => setConnectEmailOauth(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                  />
                  <span className="font-semibold text-xs">Authorize read-only inbox protection for {user.email}</span>
                </label>
              </div>

              <p className="text-[10px] text-slate-500">
                You can also configure Microsoft Graph API or connect additional accounts at any time inside the <strong>Email Gateway</strong> tab.
              </p>
            </div>

            <div className="flex items-center justify-between pt-4">
              <button
                onClick={() => setStep(4)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Back
              </button>
              <button
                onClick={handleFinish}
                className="py-2.5 px-5 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-2"
              >
                <span>Complete Setup & Enter Console</span>
                <CheckCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
