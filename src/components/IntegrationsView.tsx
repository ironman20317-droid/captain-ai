import React, { useState } from 'react';
import { PlatformIntegration } from '../types';
import { 
  Smartphone, 
  PhoneCall, 
  MessageSquare, 
  Mail, 
  Chrome, 
  ShieldCheck, 
  AlertTriangle, 
  ExternalLink, 
  CheckCircle, 
  HelpCircle,
  FileCode,
  Lock,
  Layers,
  Info
} from 'lucide-react';

const INTEGRATIONS_LIST: PlatformIntegration[] = [
  {
    id: 'int-call',
    name: 'Android Live Call Screening',
    description: 'Inspects caller identity and robocall likelihood before your telephone rings.',
    channel: 'call',
    status: 'Requires Setup',
    technical_mechanism: 'CallScreeningService (Telecom Framework) + STIR/SHAKEN Verification',
    os_requirement: 'Android 10+ (API Level 29+)',
    privacy_scope: 'Number inspection only; audio streams are NOT recorded or transmitted.',
    icon_name: 'phone',
  },
  {
    id: 'int-sms',
    name: 'Android Real-Time SMS Guard',
    description: 'Scans incoming text messages for malicious shortlinks, spoofed bank alerts, and credential harvesting.',
    channel: 'sms',
    status: 'Requires Setup',
    technical_mechanism: 'SMS BroadcastReceiver / RoleManager.ROLE_SMS / NotificationListener',
    os_requirement: 'Android 9+ (API Level 28+)',
    privacy_scope: 'Local sandboxed heuristic analysis. Discards message body after parsing.',
    icon_name: 'sms',
  },
  {
    id: 'int-whatsapp',
    name: 'WhatsApp Notification Interceptor',
    description: 'Intercepts incoming message notifications from WhatsApp to detect impersonation and urgency coercion.',
    channel: 'whatsapp',
    status: 'Demo Only',
    technical_mechanism: 'NotificationListenerService (BIND_NOTIFICATION_LISTENER_SERVICE)',
    os_requirement: 'Android 8+ (API Level 26+)',
    privacy_scope: 'Evaluates notification preview text only; does NOT access WhatsApp encrypted local database.',
    icon_name: 'whatsapp',
  },
  {
    id: 'int-instagram',
    name: 'Instagram Direct Notification Guard',
    description: 'Monitors direct message notification previews for crypto scams, prize lures, and account takeovers.',
    channel: 'instagram',
    status: 'Demo Only',
    technical_mechanism: 'NotificationListenerService (BIND_NOTIFICATION_LISTENER_SERVICE)',
    os_requirement: 'Android 8+ (API Level 26+)',
    privacy_scope: 'Monitors notification payload; does NOT have Instagram internal app privileges.',
    icon_name: 'instagram',
  },
  {
    id: 'int-email',
    name: 'Email Gateway Webhook Protection',
    description: 'Ingests inbound email metadata and headers to flag spear-phishing and domain spoofing.',
    channel: 'email',
    status: 'Requires Setup',
    technical_mechanism: 'RFC 8617 DMARC / DKIM / SPF verification + Webhook Proxy',
    os_requirement: 'Server-side / Cloud Gateway',
    privacy_scope: 'Analyzes headers and suspicious links; personal email bodies never stored.',
    icon_name: 'email',
  },
  {
    id: 'int-browser',
    name: 'Desktop Browser Shield Extension',
    description: 'Warns when browsing deceptive lookalike domains or punycode homograph phishing sites in Chrome.',
    channel: 'browser',
    status: 'Demo Only',
    technical_mechanism: 'Manifest V3 WebRequest / DeclarativeNetRequest API',
    os_requirement: 'Chrome / Chromium 112+',
    privacy_scope: 'Zero browsing history tracking. Evaluates hostname strings locally.',
    icon_name: 'browser',
  },
];

export const IntegrationsView: React.FC = () => {
  const [selectedIntegration, setSelectedIntegration] = useState<PlatformIntegration>(INTEGRATIONS_LIST[0]);

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
          <Smartphone className="w-4 h-4" />
          <span>Platform Protection Matrix</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
          Notification & Platform Integrations
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Real-world integration status and companion app blueprint. Clearly outlines which channels are active, which require native Android setup, and which are currently simulated in demo mode.
        </p>
      </div>

      {/* Honest Boundary Banner */}
      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-cyan-300">Web Sandbox Disclosure:</span>{' '}
          A website running in a desktop or mobile browser cannot automatically listen to phone calls or read notifications from WhatsApp and Instagram. Background real-time protection is delivered via our planned native Android Companion App.
        </div>
      </div>

      {/* Status Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {INTEGRATIONS_LIST.map((int) => {
          const isSelected = selectedIntegration.id === int.id;
          const isDemo = int.status === 'Demo Only';
          const isSetup = int.status === 'Requires Setup';
          const isConnected = int.status === 'Connected';

          return (
            <div
              key={int.id}
              onClick={() => setSelectedIntegration(int)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#0e1628] border-cyan-500 shadow-md shadow-cyan-950/20'
                  : 'bg-[#0a0f1d] border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-white">{int.name}</span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  isConnected ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/40' :
                  isSetup ? 'bg-amber-950 text-amber-300 border border-amber-800/40' :
                  'bg-cyan-950 text-cyan-300 border border-cyan-800/40'
                }`}>
                  {int.status}
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed mb-3">
                {int.description}
              </p>

              <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono truncate">
                {int.technical_mechanism}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Integration Deep Dive */}
      <div className="p-6 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
          <div>
            <div className="text-xs text-cyan-400 font-mono font-bold uppercase">
              Technical Specification
            </div>
            <h3 className="text-lg font-bold text-white mt-0.5">
              {selectedIntegration.name}
            </h3>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-200">
            Status: {selectedIntegration.status}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">OS / Architecture API</span>
            <span className="text-cyan-300 font-semibold">{selectedIntegration.technical_mechanism}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">Required Platform Level</span>
            <span className="text-slate-200 font-semibold">{selectedIntegration.os_requirement}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
            <span className="text-[10px] text-slate-500 uppercase font-mono block">Privacy & Security Scope</span>
            <span className="text-slate-300">{selectedIntegration.privacy_scope}</span>
          </div>
        </div>
      </div>

      {/* Realistic Android Companion App Integration Plan */}
      <div className="p-6 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-6">
        <div>
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
            ENGINEERING BLUEPRINT
          </span>
          <h2 className="text-lg font-extrabold text-white mt-1">
            Realistic Android Companion App Implementation Plan
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Operating systems enforce strict security barriers to protect user privacy. Here is how CAPTAIN AI architecturally interfaces with supported Android APIs while adhering to Google Play Sensitive Permissions Policies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Service 1: CallScreeningService */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <PhoneCall className="w-4 h-4 text-cyan-400" />
              <span>1. CallScreeningService</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Implemented as an Android <code className="text-cyan-300 font-mono">CallScreeningService</code>. When an incoming call arrives, the OS passes the phone number to the service. The service executes heuristic scoring and can silently reject calls or flag them as spam before ringing the handset.
            </p>
            <div className="text-[10px] text-slate-500 font-mono">
              Requires user prompt to set CAPTAIN AI as Caller ID & Spam app.
            </div>
          </div>

          {/* Service 2: NotificationListenerService */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-blue-400" />
              <span>2. NotificationListenerService</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Subscribes to incoming message notifications from WhatsApp, Instagram, and Signal via Android's <code className="text-cyan-300 font-mono">BIND_NOTIFICATION_LISTENER_SERVICE</code>. Extracts text preview, scans for scam indicators, and triggers a high-priority warning banner.
            </p>
            <div className="text-[10px] text-slate-500 font-mono">
              Requires explicit user toggle in Android System Notification Settings.
            </div>
          </div>

          {/* Service 3: Google Play Policy Compliance */}
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-indigo-400" />
              <span>3. Google Play Compliance</span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Adheres to Google Play's <em>SMS and Call Log Permissions Policy</em>. Never requests default dialer roles unless actively needed. All risk evaluations happen locally on-device by default without transmitting private communication records.
            </p>
            <div className="text-[10px] text-slate-500 font-mono">
              Includes comprehensive in-app privacy disclosures prior to permission prompts.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
