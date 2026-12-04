import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { 
  Sliders, 
  User, 
  Lock, 
  Languages, 
  Bell, 
  ShieldCheck, 
  Trash2, 
  LogOut, 
  Save, 
  Check, 
  Info,
  Mail,
  Smartphone,
  Send,
  Volume2,
  AlertTriangle
} from 'lucide-react';
import { requestBrowserNotificationPermission, playAlertSiren } from '../services/notificationService';
import { AlertEvent } from '../types';

export const SettingsView: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const { 
    muteNonCritical, 
    setMuteNonCritical, 
    clearAllRecords, 
    showToast,
    notificationSettings,
    updateNotificationSettings,
    dispatchAlertNotification
  } = useApp();

  const [name, setName] = useState(user?.name || '');
  const [role, setRole] = useState(user?.role || 'Consumer');
  const [language, setLanguage] = useState(user?.preferred_language || 'en');
  const [sensitivity, setSensitivity] = useState(user?.analysis_sensitivity || 'balanced');
  const [localOnly, setLocalOnly] = useState(user?.local_only_processing || false);
  const [anonymize, setAnonymize] = useState(user?.anonymize_identifiers ?? true);
  const [retention, setRetention] = useState(user?.data_retention_days || 30);
  const [saved, setSaved] = useState(false);

  // Real Notification Dispatch state
  const [notifEmail, setNotifEmail] = useState(notificationSettings.recipient_email || 'ironman20317@gmail.com');
  const [notifPhone, setNotifPhone] = useState(notificationSettings.recipient_phone || '+1 (555) 014-9921');
  const [autoDispatch, setAutoDispatch] = useState(notificationSettings.auto_dispatch_on_high_threat);
  const [channelEmail, setChannelEmail] = useState(notificationSettings.channels.email);
  const [channelSms, setChannelSms] = useState(notificationSettings.channels.sms);
  const [channelWhatsapp, setChannelWhatsapp] = useState(notificationSettings.channels.whatsapp);
  const [channelPush, setChannelPush] = useState(notificationSettings.channels.push);
  const [channelAudio, setChannelAudio] = useState(notificationSettings.channels.audio);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      name,
      role,
      preferred_language: language,
      analysis_sensitivity: sensitivity,
      local_only_processing: localOnly,
      anonymize_identifiers: anonymize,
      data_retention_days: retention,
    });
    updateNotificationSettings({
      recipient_email: notifEmail,
      recipient_phone: notifPhone,
      auto_dispatch_on_high_threat: autoDispatch,
      channels: {
        email: channelEmail,
        sms: channelSms,
        whatsapp: channelWhatsapp,
        push: channelPush,
        audio: channelAudio,
      },
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    showToast('Security and notification preferences updated successfully', 'success');
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
          <Sliders className="w-4 h-4" />
          <span>Configuration & Privacy</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
          Settings & Privacy Controls
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Manage profile parameters, local-only processing preferences, sensitivity calibration, and automated data retention policies.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6">
        {/* Section 1: User Profile & Role */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <User className="w-4 h-4 text-cyan-400" />
            <span>Profile & Security Persona</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Display Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Email Address
              </label>
              <input
                type="text"
                disabled
                value={user?.email || ''}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Security Persona Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="Consumer">Everyday Consumer (Balanced)</option>
                <option value="Analyst">SecOps Analyst (Strict & Raw Indicators)</option>
                <option value="Guardian">Family Guardian (High Caution)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 2: Privacy & Data Retention Controls */}
        <div className="p-5 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-cyan-400" />
            <span>Zero-Trust Privacy & Processing Mode</span>
          </h3>

          <div className="space-y-3">
            <div className="flex items-start justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 gap-4">
              <div>
                <div className="text-xs font-bold text-white">Local-Only Processing Mode</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  When enabled, message and link analyses are evaluated entirely inside your browser using deterministic heuristics. No content is sent to external API endpoints.
                </div>
              </div>
              <input
                type="checkbox"
                checked={localOnly}
                onChange={(e) => setLocalOnly(e.target.checked)}
                className="mt-1 rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-cyan-500/20"
              />
            </div>

            <div className="flex items-start justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 gap-4">
              <div>
                <div className="text-xs font-bold text-white">Anonymize Personal Identifiers</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Automatically redact phone numbers, email addresses, and full names before parsing message text.
                </div>
              </div>
              <input
                type="checkbox"
                checked={anonymize}
                onChange={(e) => setAnonymize(e.target.checked)}
                className="mt-1 rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-cyan-500/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Threat Intelligence Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="en">English (US / Global)</option>
                  <option value="es">Español (Spanish)</option>
                  <option value="fr">Français (French)</option>
                  <option value="de">Deutsch (German)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="ja">日本語 (Japanese)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Local Audit Log Retention
                </label>
                <select
                  value={retention}
                  onChange={(e) => setRetention(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value={7}>Keep for 7 Days</option>
                  <option value={30}>Keep for 30 Days (Recommended)</option>
                  <option value={90}>Keep for 90 Days</option>
                  <option value={0}>Session Only (Delete on Logout)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Notification & Real Dispatch Targets */}
        <div className="p-5 rounded-2xl border border-cyan-500/30 bg-[#0a0f1d] space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-cyan-400" />
              <span>Real Security Notification Dispatch Targets (Email, Phone & SMS)</span>
            </h3>
            <span className="text-[10px] font-bold text-cyan-300 bg-cyan-950/60 border border-cyan-800/40 px-2 py-0.5 rounded-full">
              Live Router
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Specify the real email address and mobile phone number that will receive immediate alerts whenever critical phishing or scam activity is intercepted.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                Recipient Notification Email
              </label>
              <input
                type="email"
                value={notifEmail}
                onChange={(e) => setNotifEmail(e.target.value)}
                placeholder="ironman20317@gmail.com"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Receives full incident report dossier with evidence and defensive action steps.
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                Recipient Mobile Phone Number (SMS)
              </label>
              <input
                type="tel"
                value={notifPhone}
                onChange={(e) => setNotifPhone(e.target.value)}
                placeholder="+1 (555) 014-9921"
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
              />
              <span className="text-[10px] text-slate-500 mt-1 block">
                Receives high-urgency SMS alerts formatted with actionable advisory.
              </span>
            </div>
          </div>

          {/* Active Channels */}
          <div className="pt-2 border-t border-slate-800/80">
            <span className="text-xs font-semibold text-slate-300 block mb-2">
              Enabled Notification Channels:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={channelEmail}
                  onChange={(e) => setChannelEmail(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                />
                <span className="text-slate-300">Email Alerts</span>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={channelSms}
                  onChange={(e) => setChannelSms(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                />
                <span className="text-slate-300">Mobile SMS</span>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={channelWhatsapp}
                  onChange={(e) => setChannelWhatsapp(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                />
                <span className="text-slate-300">WhatsApp</span>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={channelPush}
                  onChange={(e) => setChannelPush(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                />
                <span className="text-slate-300">OS Push Banner</span>
              </label>

              <label className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={channelAudio}
                  onChange={(e) => setChannelAudio(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                />
                <span className="text-slate-300">Audio Siren</span>
              </label>
            </div>
          </div>

          {/* Automated Toggles and Test Trigger */}
          <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5">
              <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoDispatch}
                  onChange={(e) => setAutoDispatch(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                />
                <span>Automatically dispatch real notifications when High or Critical threats are detected</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={muteNonCritical}
                  onChange={(e) => setMuteNonCritical(e.target.checked)}
                  className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                />
                <span>Mute non-critical incident popup alerts</span>
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  const perm = await requestBrowserNotificationPermission();
                  if (perm === 'granted') {
                    showToast('Desktop push notifications enabled!', 'success');
                  } else {
                    showToast('Push permission not granted', 'warning');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-cyan-300 hover:text-white transition-colors"
              >
                Enable Push
              </button>

              <button
                type="button"
                onClick={() => {
                  playAlertSiren('CRITICAL');
                  const testAlert: AlertEvent = {
                    id: 'alt-test-' + Math.random().toString(36).substring(2, 7),
                    title: 'Test Digital Guardian Security Dispatch',
                    threat_severity: 'CRITICAL',
                    category: 'phishing',
                    source_provider: 'CAPTAIN AI Notification Test Engine',
                    timestamp: new Date().toISOString(),
                    short_explanation: 'This is a verified test dispatch to confirm real transmission to recipient email and mobile SMS.',
                    evidence_summary: [
                      'Automated test security broadcast',
                      'Multi-channel routing verification'
                    ],
                    recommended_action: 'No defensive action required. Dispatch test successful.',
                    recommended_actions_list: ['Verification complete.'],
                    read: false,
                    dismissed: false,
                    is_demo: false,
                  };
                  dispatchAlertNotification(testAlert, {
                    email: notifEmail,
                    phone: notifPhone,
                    launchDirectClientActions: true,
                  });
                }}
                className="px-3.5 py-1.5 rounded-lg bg-cyan-600/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-600/30 font-semibold text-xs flex items-center gap-1.5 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Test Real Dispatch Now</span>
              </button>
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-xs text-slate-500">
            Changes persist to local encrypted browser storage.
          </div>
          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md hover:from-cyan-400 hover:to-blue-500 transition-all"
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{saved ? 'Preferences Saved' : 'Save Security Settings'}</span>
          </button>
        </div>
      </form>

      {/* Danger Zone */}
      <div className="p-5 rounded-2xl border border-red-950/60 bg-red-950/15 space-y-3">
        <h3 className="text-sm font-bold text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <span>Data Purge & Account Actions</span>
        </h3>
        <p className="text-xs text-slate-400">
          Permanently delete local audit history or end your current session.
        </p>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Delete all scan logs and saved alerts?')) {
                clearAllRecords();
              }
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-950/60 text-red-300 border border-red-800/60 hover:bg-red-900/60 transition-all flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Purge All Audit History</span>
          </button>

          <button
            type="button"
            onClick={logout}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800 hover:text-white transition-all flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out Session</span>
          </button>
        </div>
      </div>
    </div>
  );
};
