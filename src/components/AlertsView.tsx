import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AlertEvent, RiskLevel } from '../types';
import { 
  Bell, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle, 
  Volume2, 
  VolumeX, 
  Play, 
  Check, 
  Trash2, 
  Info, 
  Clock, 
  Radio, 
  Eye, 
  X, 
  ExternalLink,
  ShieldCheck,
  Copy,
  Send,
  Mail,
  Smartphone,
  Sparkles,
  RefreshCw,
  List
} from 'lucide-react';
import { NotificationDispatchModal } from './NotificationDispatchModal';

export const AlertsView: React.FC = () => {
  const { 
    alerts, 
    markAlertRead, 
    dismissAlert, 
    markAllAlertsRead, 
    muteNonCritical, 
    setMuteNonCritical, 
    addRecord, 
    showToast,
    notificationSettings,
    updateNotificationSettings,
    notificationLogs,
    clearNotificationLogs,
    dispatchAlertNotification
  } = useApp();

  const [filterSeverity, setFilterSeverity] = useState<'ALL' | RiskLevel>('ALL');
  const [selectedAlertForAction, setSelectedAlertForAction] = useState<AlertEvent | null>(null);
  const [dispatchModalAlert, setDispatchModalAlert] = useState<AlertEvent | null>(null);
  const [showLogsDrawer, setShowLogsDrawer] = useState(false);

  const activeAlerts = alerts.filter(a => !a.dismissed);
  const filteredAlerts = activeAlerts.filter((a) => {
    if (filterSeverity === 'ALL') return true;
    return a.threat_severity === filterSeverity;
  });

  const handleSimulateIncomingThreat = () => {
    const demoPayloads = [
      {
        title: '[DEMO SIMULATION] High-Risk Banking Smishing Email',
        snippet: 'Email from security-notice@chase-portal.xyz: "Your debit card access has been suspended. Visit https://bit.ly/chase-lock29 immediately to restore access."',
        source: 'email' as const,
        sourceId: 'security-notice@chase-portal.xyz',
        level: 'CRITICAL' as RiskLevel,
        cat: 'phishing' as const,
        evidence: [
          'Sender domain mismatch (chase-portal.xyz vs chase.com)',
          'High-pressure 15-minute countdown threat',
          'Opaque bit.ly URL shortener mask'
        ],
        action: 'Do not click bit.ly link. Report phishing in email provider.',
        actionList: [
          'Review original message through authorized email provider.',
          'Avoid clicking suspicious shortened links.',
          'Report phishing to Google/Microsoft security team.',
          'Verify card status directly via the official bank mobile app.'
        ],
      },
      {
        title: '[DEMO SIMULATION] WhatsApp Impersonation Emergency',
        snippet: 'Message: "Hi dad, I lost my phone at the station. Using my friend’s phone. Please send $450 via CashApp to @travelhelp".',
        source: 'whatsapp' as const,
        sourceId: '+1 (555) 019-3829',
        level: 'CRITICAL' as RiskLevel,
        cat: 'impersonation' as const,
        evidence: [
          'Classic family emergency social engineering lure',
          'Urgent wire/CashApp financial demand',
          'Avoidance of voice verification'
        ],
        action: 'Do not transfer money. Call your child on their established original phone number.',
        actionList: [
          'Do NOT send money or crypto under emotional pressure.',
          'Call your family member on their established original phone number.',
          'Ask a personal verification security question only they know.'
        ],
      },
      {
        title: '[DEMO SIMULATION] Microsoft 365 Password Expiration Phish',
        snippet: 'Email: "Action Required: Password Expiration for your 365 Account. Keep current password: https://microsoft-security-verify.top/auth/login"',
        source: 'email' as const,
        sourceId: 'no-reply@microsoft-security-verify.top',
        level: 'HIGH' as RiskLevel,
        cat: 'phishing' as const,
        evidence: [
          'Deceptive domain on disposable .top TLD',
          'Artificial 2-hour expiration urgency',
          'External non-Microsoft credential harvester'
        ],
        action: 'Block sender domain and verify via login.microsoftonline.com.',
        actionList: [
          'Do NOT enter your Microsoft credentials on external portals.',
          'Report phishing to corporate IT administration.',
          'Navigate to login.microsoftonline.com directly.'
        ],
      },
    ];

    const pick = demoPayloads[Math.floor(Math.random() * demoPayloads.length)];

    addRecord({
      id: 'sim-' + Math.random().toString(36).substring(2, 9),
      category: pick.cat,
      risk_level: pick.level,
      confidence: 0.94,
      confidence_label: 'High confidence (simulated telemetry event)',
      observed_evidence: pick.evidence,
      model_inferences: [
        'Behavioral profile triggers automated incident alert',
      ],
      suspicious_phrases: [pick.snippet],
      explanation: `Simulated incoming detection event: ${pick.title}`,
      recommended_actions: pick.actionList,
      limitations: ['This is an explicitly simulated incoming event for demonstration purposes.'],
      timestamp: new Date().toISOString(),
      source_type: pick.source,
      source_identifier: pick.sourceId,
      input_snippet: pick.snippet,
      engine_used: 'deterministic-heuristics',
      is_demo: true,
      notes: '[DEMO RECORD] Live simulated telemetry event',
    });

    showToast(`Simulated live alert triggered: ${pick.title}`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            <Radio className="w-4 h-4 animate-pulse" />
            <span>Telemetry & Incident Feed</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Real-Time Security Alerts & Action Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Live stream of intercepted security events generated by authorized integrations and manual scans, equipped with defensive action protocols.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleSimulateIncomingThreat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 transition-all shadow-sm"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Simulate Inbound Threat</span>
          </button>

          <button
            onClick={() => setMuteNonCritical(!muteNonCritical)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
              muteNonCritical
                ? 'bg-amber-950/40 border-amber-800/50 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
            }`}
            title={muteNonCritical ? 'Non-critical alert popups are muted' : 'All alerts show popups'}
          >
            {muteNonCritical ? <VolumeX className="w-3.5 h-3.5 text-amber-400" /> : <Volume2 className="w-3.5 h-3.5 text-cyan-400" />}
            <span>{muteNonCritical ? 'Muted (Non-Critical)' : 'Alert Sounds On'}</span>
          </button>

          {activeAlerts.length > 0 && (
            <button
              onClick={markAllAlertsRead}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>
      </div>

      {/* Demo Notice */}
      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-cyan-300">Live Telemetry Architecture:</span>{' '}
          Alerts in this feed are triggered by authorized email integrations, active scans, and calibrated demo events. Events generated for demonstration are tagged <span className="font-mono text-cyan-200">[DEMO RECORD]</span>.
        </div>
      </div>

      {/* Real-Time Notification Dispatch Control Center */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#0b1329] via-[#091024] to-[#0c1630] border border-cyan-500/40 shadow-xl shadow-cyan-950/30 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-cyan-950/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-cyan-400 shadow-md shadow-cyan-950">
              <Send className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-wide">
                  Real Notification Dispatch System
                </h3>
                <span className="text-[10px] bg-cyan-950/80 text-cyan-300 border border-cyan-800/60 px-2 py-0.5 rounded-full font-semibold">
                  Active Dispatcher
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Transmits immediate security notifications to user Email, Mobile Number, and SMS upon critical threat detection.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const sampleAlert: AlertEvent = {
                  id: 'alt-test-' + Math.random().toString(36).substring(2, 7),
                  title: 'High-Risk Banking Credential Harvester Intercepted',
                  threat_severity: 'CRITICAL',
                  category: 'phishing',
                  source_provider: 'SMS Intercept (+1 555-019-4829)',
                  timestamp: new Date().toISOString(),
                  short_explanation: 'Phishing SMS detected attempting to steal online banking login credentials and 2FA passcode.',
                  evidence_summary: [
                    'Sender domain lookalike chase-security-unlock.xyz',
                    'Demand to disclose two-factor SMS OTP',
                    '10-minute urgency countdown threat'
                  ],
                  recommended_action: 'Do not click link. Never share banking OTP with any inbound caller or sender.',
                  recommended_actions_list: [
                    'Do not click the suspicious link.',
                    'Never share your one-time passwords.',
                    'Check your actual card status directly in your official banking mobile app.'
                  ],
                  read: false,
                  dismissed: false,
                  is_demo: false,
                };
                setDispatchModalAlert(sampleAlert);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 hover:bg-cyan-500/30 transition-all shadow-md shadow-cyan-950"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Test Emergency Alert</span>
            </button>

            <button
              onClick={() => setShowLogsDrawer(!showLogsDrawer)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-all"
            >
              <List className="w-3.5 h-3.5 text-cyan-400" />
              <span>Dispatch Logs ({notificationLogs.length})</span>
            </button>
          </div>
        </div>

        {/* Target inputs and channel statuses */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-cyan-400" />
              User Target Email:
            </span>
            <input
              type="email"
              value={notificationSettings.recipient_email}
              onChange={(e) => updateNotificationSettings({ recipient_email: e.target.value })}
              placeholder="user@example.com"
              className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
            />
            <span className="text-[10px] text-slate-500 block">Receives full formatted security dossier</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 flex items-center gap-1.5">
              <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
              User Mobile Number (SMS):
            </span>
            <input
              type="tel"
              value={notificationSettings.recipient_phone}
              onChange={(e) => updateNotificationSettings({ recipient_phone: e.target.value })}
              placeholder="+1 (555) 000-0000"
              className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
            />
            <span className="text-[10px] text-slate-500 block">Receives high-priority SMS alerts</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-400">Auto-Dispatch on Threats:</span>
              <button
                type="button"
                onClick={() => updateNotificationSettings({ auto_dispatch_on_high_threat: !notificationSettings.auto_dispatch_on_high_threat })}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${
                  notificationSettings.auto_dispatch_on_high_threat ? 'bg-cyan-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform mt-0.5 ml-0.5 ${
                    notificationSettings.auto_dispatch_on_high_threat ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            <div className="flex items-center gap-1.5 pt-2 text-[10px] text-cyan-300">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
              <span>Enabled: Email, SMS, OS Push & Audio Siren</span>
            </div>
          </div>
        </div>

        {/* Live Logs Drawer */}
        {showLogsDrawer && (
          <div className="pt-3 border-t border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <List className="w-3.5 h-3.5 text-cyan-400" />
                Live Notification Delivery Log:
              </span>
              {notificationLogs.length > 0 && (
                <button
                  onClick={clearNotificationLogs}
                  className="text-[10px] text-slate-400 hover:text-red-400 flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Clear Log
                </button>
              )}
            </div>

            {notificationLogs.length === 0 ? (
              <div className="p-3 rounded-lg bg-slate-950 text-center text-xs text-slate-500">
                No alerts have been dispatched yet in this session. Click "Send Test Emergency Alert" to trigger one.
              </div>
            ) : (
              <div className="max-h-48 overflow-y-auto space-y-1.5 text-xs">
                {notificationLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded border ${
                          log.threat_severity === 'CRITICAL' ? 'bg-red-950/60 text-red-300 border-red-800/50' : 'bg-amber-950/60 text-amber-300 border-amber-800/50'
                        }`}>
                          {log.threat_severity}
                        </span>
                        <span className="font-semibold text-slate-200">{log.alert_title}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        Sent to: <span className="font-mono text-cyan-300">{log.recipient_email}</span> · <span className="font-mono text-cyan-300">{log.recipient_phone}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded">
                        {log.status}
                      </span>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {new Date(log.dispatched_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-400 font-medium">Filter Severity:</span>
        {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const).map((lvl) => (
          <button
            key={lvl}
            onClick={() => setFilterSeverity(lvl)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              filterSeverity === lvl
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            {lvl}
          </button>
        ))}
        <span className="text-xs text-slate-500 font-mono ml-auto">
          {filteredAlerts.length} active alerts
        </span>
      </div>

      {/* Feed List */}
      <div className="space-y-3">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-2xl border transition-all ${
                alert.read
                  ? 'bg-[#0a0f1d] border-slate-800/80 text-slate-300'
                  : 'bg-[#0e1628] border-cyan-500/40 text-white shadow-lg shadow-cyan-950/20'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 mb-2 border-b border-slate-800/60 gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                    alert.threat_severity === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-800/50' :
                    alert.threat_severity === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800/50' :
                    'bg-yellow-950 text-yellow-300 border border-yellow-800/50'
                  }`}>
                    {alert.threat_severity}
                  </span>
                  <span className="text-xs font-bold text-slate-200">
                    {alert.title}
                  </span>
                  {!alert.read && (
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400">
                  <span className="font-mono text-cyan-300 truncate max-w-xs">{alert.source_provider}</span>
                  <span>·</span>
                  <span className="flex items-center gap-1 text-[11px] text-slate-500">
                    <Clock className="w-3 h-3" />
                    {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed mb-3">
                {alert.short_explanation}
              </p>

              {/* Evidence Bullets */}
              {alert.evidence_summary.length > 0 && (
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 mb-3 space-y-1">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                    Observed Threat Evidence:
                  </span>
                  <ul className="text-[11px] text-slate-300 space-y-0.5">
                    {alert.evidence_summary.map((ev, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span className="text-cyan-400 shrink-0">·</span>
                        <span>{ev}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Bottom Actions Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-3 pt-1">
                <div className="text-cyan-400 text-[11px] font-medium flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Action: {alert.recommended_action}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    onClick={() => setDispatchModalAlert(alert)}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 transition-all shadow-sm"
                    title="Send real alert to email, phone, and SMS"
                  >
                    <Send className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Dispatch Alert (Email & SMS)</span>
                  </button>

                  <button
                    onClick={() => setSelectedAlertForAction(alert)}
                    className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-slate-900 text-slate-300 border border-slate-800 hover:text-white hover:bg-slate-850 transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Defensive Actions</span>
                  </button>

                  {!alert.read && (
                    <button
                      onClick={() => markAlertRead(alert.id)}
                      className="px-2.5 py-1 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    >
                      Reviewed
                    </button>
                  )}

                  <button
                    onClick={() => dismissAlert(alert.id)}
                    className="p-1 rounded-lg text-slate-500 hover:text-slate-300 transition-colors"
                    title="Dismiss alert"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-[#0a0f1d] space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 text-slate-500 flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">No Active Alerts In Feed</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No security alerts match the active filter criteria. Click "Simulate Inbound Threat" above to test the real-time notification dispatch pipeline.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Alert Action Center Modal */}
      {selectedAlertForAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0b101e] shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between pb-3 border-b border-slate-800 gap-3">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-950 text-red-300 border border-red-800/40">
                  {selectedAlertForAction.threat_severity} SEVERITY
                </span>
                <h3 className="text-base font-bold text-white mt-1">
                  {selectedAlertForAction.title}
                </h3>
                <span className="text-[11px] text-slate-500 font-mono">
                  Origin: {selectedAlertForAction.source_provider}
                </span>
              </div>
              <button
                onClick={() => setSelectedAlertForAction(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Strict Defensive Protocols */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider block">
                Context-Aware Defensive Action Checklist:
              </span>
              <div className="space-y-2 text-xs">
                {(selectedAlertForAction.recommended_actions_list || [selectedAlertForAction.recommended_action]).map((act, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 flex items-start gap-2.5">
                    <span className="text-cyan-400 font-bold mt-0.5">{i + 1}.</span>
                    <span className="leading-relaxed">{act}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Non-Destructive Principles Notice */}
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <span className="font-semibold text-slate-300 block">Principle of Non-Destructive Action:</span>
              <p>
                CAPTAIN AI <strong>never automatically deletes messages, initiates bank transfers, or changes account passwords</strong> without explicit user consent. All protective steps must be confirmed through verified official channels.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={() => {
                  const target = selectedAlertForAction;
                  setSelectedAlertForAction(null);
                  setDispatchModalAlert(target);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-950 hover:brightness-110 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Dispatch Real Alert (Email & SMS)</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    markAlertRead(selectedAlertForAction.id);
                    setSelectedAlertForAction(null);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs text-slate-300 bg-slate-900 border border-slate-800 hover:text-white"
                >
                  Mark Reviewed
                </button>
                <button
                  onClick={() => setSelectedAlertForAction(null)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Real Notification Dispatcher Modal */}
      <NotificationDispatchModal
        isOpen={!!dispatchModalAlert}
        alert={dispatchModalAlert}
        onClose={() => setDispatchModalAlert(null)}
      />
    </div>
  );
};
