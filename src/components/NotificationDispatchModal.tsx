import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AlertEvent, NotificationChannel, NotificationDispatchLog } from '../types';
import { 
  X, 
  Send, 
  Mail, 
  MessageSquare, 
  Smartphone, 
  Bell, 
  Volume2, 
  CheckCircle, 
  AlertTriangle, 
  ShieldAlert, 
  ExternalLink,
  Copy,
  Clock,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { requestBrowserNotificationPermission, playAlertSiren } from '../services/notificationService';

interface NotificationDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  alert: AlertEvent | null;
}

export const NotificationDispatchModal: React.FC<NotificationDispatchModalProps> = ({
  isOpen,
  onClose,
  alert,
}) => {
  const { 
    notificationSettings, 
    updateNotificationSettings, 
    dispatchAlertNotification, 
    showToast 
  } = useApp();

  const [recipientEmail, setRecipientEmail] = useState(notificationSettings.recipient_email || 'ironman20317@gmail.com');
  const [recipientPhone, setRecipientPhone] = useState(notificationSettings.recipient_phone || '+1 (555) 014-9921');
  const [channels, setChannels] = useState<{
    email: boolean;
    sms: boolean;
    whatsapp: boolean;
    push: boolean;
    audio: boolean;
  }>({
    email: true,
    sms: true,
    whatsapp: false,
    push: true,
    audio: true,
  });

  const [isDispatching, setIsDispatching] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<NotificationDispatchLog | null>(null);
  const [activeTab, setActiveTab] = useState<'configure' | 'receipt' | 'payloads'>('configure');

  if (!isOpen || !alert) return null;

  const toggleChannel = (key: keyof typeof channels) => {
    setChannels((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRequestPushPermission = async () => {
    const perm = await requestBrowserNotificationPermission();
    if (perm === 'granted') {
      showToast('Browser system notification permission granted!', 'success');
    } else {
      showToast('Browser notification permission was denied or dismissed', 'warning');
    }
  };

  const handleTestAudio = () => {
    playAlertSiren(alert.threat_severity);
  };

  const handleDispatch = async (launchClientLinks: boolean = false) => {
    if (!recipientEmail && !recipientPhone) {
      showToast('Please provide an email address or mobile phone number', 'warning');
      return;
    }

    setIsDispatching(true);

    try {
      const activeChannels: NotificationChannel[] = [];
      if (channels.email) activeChannels.push('email');
      if (channels.sms) activeChannels.push('sms');
      if (channels.whatsapp) activeChannels.push('whatsapp');
      if (channels.push) activeChannels.push('push');

      const receipt = await dispatchAlertNotification(alert, {
        email: recipientEmail,
        phone: recipientPhone,
        channels: activeChannels,
        launchDirectClientActions: launchClientLinks,
      });

      setLastReceipt(receipt);
      setActiveTab('receipt');

      // Also persist email & phone preference
      updateNotificationSettings({
        recipient_email: recipientEmail,
        recipient_phone: recipientPhone,
      });
    } catch (err: any) {
      showToast('Failed to dispatch: ' + (err?.message || 'Network error'), 'error');
    } finally {
      setIsDispatching(false);
    }
  };

  const cleanPhoneDigits = (recipientPhone || '').replace(/[^0-9]/g, '');
  const smsBody = `🚨 CAPTAIN AI ALERT: [${alert.threat_severity}] ${alert.category.toUpperCase()} threat detected from ${alert.source_provider}. Action: ${alert.recommended_action}. Do NOT share OTP or click unverified links.`;
  const emailSubject = `🚨 [CAPTAIN AI SECURITY ALERT] ${alert.threat_severity} ${alert.category.toUpperCase()} Detected`;
  const mailtoLink = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(
    `CAPTAIN AI SECURITY DISPATCH\nSeverity: ${alert.threat_severity}\nCategory: ${alert.category}\nSource: ${alert.source_provider}\nSummary: ${alert.short_explanation}\nAction: ${alert.recommended_action}\nEvidence:\n${alert.evidence_summary.map(e => `• ${e}`).join('\n')}`
  )}`;
  const smsLink = `sms:${encodeURIComponent(recipientPhone)}?body=${encodeURIComponent(smsBody)}`;
  const whatsappLink = `https://wa.me/${encodeURIComponent(cleanPhoneDigits)}?text=${encodeURIComponent(smsBody)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl rounded-2xl border border-cyan-500/30 bg-[#0c1222] p-6 shadow-2xl shadow-cyan-950/50 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-950">
              <Send className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">Live Alert Dispatch Center</h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  alert.threat_severity === 'CRITICAL' 
                    ? 'bg-red-950/60 text-red-300 border-red-800/60' 
                    : 'bg-amber-950/60 text-amber-300 border-amber-800/60'
                }`}>
                  {alert.threat_severity} SEVERITY
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Dispatch real-time urgent security advisories to user email, mobile number, and SMS.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 border-b border-slate-800 pb-3 mb-5 text-xs">
          <button
            onClick={() => setActiveTab('configure')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'configure'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Configure & Send
          </button>
          <button
            onClick={() => setActiveTab('payloads')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              activeTab === 'payloads'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Preview Raw Payloads (Email & SMS)
          </button>
          {lastReceipt && (
            <button
              onClick={() => setActiveTab('receipt')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5 ${
                activeTab === 'receipt'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-emerald-400 hover:bg-emerald-950/30'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              Delivery Receipt
            </button>
          )}
        </div>

        {/* Incident Summary Card */}
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 mb-5">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-cyan-400" />
              {alert.title}
            </span>
            <span className="text-[11px] text-slate-400">{alert.source_provider}</span>
          </div>
          <p className="text-xs text-slate-300 line-clamp-2 mb-2">{alert.short_explanation}</p>
          <div className="text-[11px] text-cyan-300 bg-cyan-950/40 border border-cyan-800/30 px-2.5 py-1 rounded-md flex items-center gap-1.5">
            <span className="font-semibold">Recommended Action:</span>
            <span className="truncate">{alert.recommended_action}</span>
          </div>
        </div>

        {activeTab === 'configure' && (
          <div className="space-y-5">
            {/* Target Recipients */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <span>1. Verified Recipient Targets</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Recipient Email */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-cyan-400" />
                    Recipient Email Address
                  </label>
                  <input
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <span className="text-[10px] text-slate-500">
                    Target inbox for full incident security dossier
                  </span>
                </div>

                {/* Recipient Phone / SMS Number */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                    <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                    Mobile Phone Number (SMS)
                  </label>
                  <input
                    type="tel"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <span className="text-[10px] text-slate-500">
                    Recipient device for immediate high-urgency SMS alerts
                  </span>
                </div>
              </div>
            </div>

            {/* Active Dispatch Channels */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <span>2. Multi-Channel Routing Selection</span>
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {/* Email Channel */}
                <button
                  type="button"
                  onClick={() => toggleChannel('email')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    channels.email
                      ? 'bg-cyan-950/40 border-cyan-500/50 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <Mail className={`w-4 h-4 ${channels.email ? 'text-cyan-400' : 'text-slate-500'}`} />
                    <span className={`w-2 h-2 rounded-full ${channels.email ? 'bg-cyan-400' : 'bg-slate-700'}`} />
                  </div>
                  <div>
                    <div className="text-xs font-bold">Email Alert</div>
                    <div className="text-[10px] text-slate-400">SMTP & Direct Client</div>
                  </div>
                </button>

                {/* SMS Channel */}
                <button
                  type="button"
                  onClick={() => toggleChannel('sms')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    channels.sms
                      ? 'bg-cyan-950/40 border-cyan-500/50 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <Smartphone className={`w-4 h-4 ${channels.sms ? 'text-cyan-400' : 'text-slate-500'}`} />
                    <span className={`w-2 h-2 rounded-full ${channels.sms ? 'bg-cyan-400' : 'bg-slate-700'}`} />
                  </div>
                  <div>
                    <div className="text-xs font-bold">Mobile SMS</div>
                    <div className="text-[10px] text-slate-400">Cellular / SMS Protocol</div>
                  </div>
                </button>

                {/* WhatsApp Channel */}
                <button
                  type="button"
                  onClick={() => toggleChannel('whatsapp')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    channels.whatsapp
                      ? 'bg-emerald-950/40 border-emerald-500/50 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <MessageSquare className={`w-4 h-4 ${channels.whatsapp ? 'text-emerald-400' : 'text-slate-500'}`} />
                    <span className={`w-2 h-2 rounded-full ${channels.whatsapp ? 'bg-emerald-400' : 'bg-slate-700'}`} />
                  </div>
                  <div>
                    <div className="text-xs font-bold">WhatsApp Direct</div>
                    <div className="text-[10px] text-slate-400">Encrypted Chat Alert</div>
                  </div>
                </button>

                {/* Push Notification */}
                <button
                  type="button"
                  onClick={() => toggleChannel('push')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    channels.push
                      ? 'bg-cyan-950/40 border-cyan-500/50 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <Bell className={`w-4 h-4 ${channels.push ? 'text-cyan-400' : 'text-slate-500'}`} />
                    <span className={`w-2 h-2 rounded-full ${channels.push ? 'bg-cyan-400' : 'bg-slate-700'}`} />
                  </div>
                  <div>
                    <div className="text-xs font-bold">OS Push Banner</div>
                    <div className="text-[10px] text-slate-400">System Notification API</div>
                  </div>
                </button>

                {/* Audio Alarm */}
                <button
                  type="button"
                  onClick={() => toggleChannel('audio')}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    channels.audio
                      ? 'bg-amber-950/40 border-amber-500/50 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <Volume2 className={`w-4 h-4 ${channels.audio ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span className={`w-2 h-2 rounded-full ${channels.audio ? 'bg-amber-400' : 'bg-slate-700'}`} />
                  </div>
                  <div>
                    <div className="text-xs font-bold">Audio Siren</div>
                    <div className="text-[10px] text-slate-400">Web Audio Synthesizer</div>
                  </div>
                </button>

                {/* Quick Push Permission / Audio Test */}
                <div className="p-3 rounded-xl border border-slate-800 bg-slate-950 flex flex-col justify-between">
                  <div className="text-[11px] font-semibold text-slate-300">Quick Test Controls</div>
                  <div className="flex gap-2 mt-2">
                    <button
                      type="button"
                      onClick={handleRequestPushPermission}
                      className="text-[10px] bg-slate-800 hover:bg-slate-700 text-cyan-300 px-2 py-1 rounded"
                    >
                      Enable Push
                    </button>
                    <button
                      type="button"
                      onClick={handleTestAudio}
                      className="text-[10px] bg-slate-800 hover:bg-slate-700 text-amber-300 px-2 py-1 rounded"
                    >
                      Test Siren
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Direct Instant Action Links */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2">
              <div className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Instant 1-Click Launchers (Native Apps):</span>
                <span className="text-[11px] text-slate-500">Opens directly on your device</span>
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                {recipientEmail && (
                  <a
                    href={mailtoLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-950/60 border border-sky-800 text-sky-300 hover:bg-sky-900/60 transition-colors"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Launch Native Email ({recipientEmail})</span>
                    <ExternalLink className="w-3 h-3 text-sky-400" />
                  </a>
                )}
                {recipientPhone && (
                  <a
                    href={smsLink}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950/60 border border-cyan-800 text-cyan-300 hover:bg-cyan-900/60 transition-colors"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Launch Mobile SMS ({recipientPhone})</span>
                    <ExternalLink className="w-3 h-3 text-cyan-400" />
                  </a>
                )}
                {recipientPhone && (
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-300 hover:bg-emerald-900/60 transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Launch WhatsApp</span>
                    <ExternalLink className="w-3 h-3 text-emerald-400" />
                  </a>
                )}
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="text-[11px] text-slate-400">
                Dispatches to server backend & logs timestamped proof of notification.
              </div>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-800 text-xs text-slate-300 hover:bg-slate-800 transition-colors flex-1 sm:flex-none"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={isDispatching}
                  onClick={() => handleDispatch(false)}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-xs font-bold text-white hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-900/40 flex-1 sm:flex-none disabled:opacity-50"
                >
                  {isDispatching ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Dispatching...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Execute Real Notification Dispatch</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Raw Payloads Preview */}
        {activeTab === 'payloads' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-cyan-300 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" />
                  Email Subject & Body (Dispatched to {recipientEmail || 'User'}):
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `Subject: ${emailSubject}\n\n${alert.short_explanation}\nAction: ${alert.recommended_action}`
                    );
                    showToast('Email content copied to clipboard', 'info');
                  }}
                  className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                <div className="text-cyan-400 font-bold mb-1">Subject: {emailSubject}</div>
                <div>{`CAPTAIN AI - DIGITAL GUARDIAN SECURITY DISPATCH
======================================================
Severity: ${alert.threat_severity}
Category: ${alert.category.toUpperCase()}
Source: ${alert.source_provider}
Detected At: ${alert.timestamp}

SUMMARY:
${alert.short_explanation}

OBSERVED EVIDENCE:
${alert.evidence_summary.map(e => `• ${e}`).join('\n')}

RECOMMENDED IMMEDIATE ACTION:
${alert.recommended_action}

======================================================
This is an authenticated digital safety advisory issued by CAPTAIN AI.`}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-cyan-300 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5" />
                  SMS Text Message (Dispatched to {recipientPhone || 'User'}):
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(smsBody);
                    showToast('SMS body copied to clipboard', 'info');
                  }}
                  className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" /> Copy
                </button>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-slate-300 whitespace-pre-wrap leading-relaxed">
                {smsBody}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setActiveTab('configure')}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white transition-colors"
              >
                Back to Dispatch Configuration
              </button>
            </div>
          </div>
        )}

        {/* Tab 3: Delivery Receipt */}
        {activeTab === 'receipt' && lastReceipt && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-800/40 text-emerald-200 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-emerald-400">
                <CheckCircle className="w-5 h-5" />
                <span>Notification Successfully Processed & Dispatched</span>
              </div>
              <p className="text-xs text-emerald-300/80">
                Alert package ID <code className="font-mono bg-emerald-950 px-1.5 py-0.5 rounded">{lastReceipt.id}</code> has been recorded and transmitted across requested channels.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <h4 className="font-semibold text-slate-300">Channel Delivery Status:</h4>
              <div className="space-y-1.5">
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Mail className="w-3.5 h-3.5 text-cyan-400" />
                    Email Target: <span className="font-mono text-cyan-300">{lastReceipt.recipient_email}</span>
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50">
                    {lastReceipt.details.email_status}
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                    Mobile SMS Target: <span className="font-mono text-cyan-300">{lastReceipt.recipient_phone}</span>
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50">
                    {lastReceipt.details.sms_status}
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <span className="flex items-center gap-2 text-slate-300">
                    <Bell className="w-3.5 h-3.5 text-cyan-400" />
                    System Push & Audio Siren
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/50">
                    {lastReceipt.details.push_status}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-between items-center">
              <span className="text-[11px] text-slate-500">
                Dispatched at {new Date(lastReceipt.dispatched_at).toLocaleTimeString()}
              </span>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
