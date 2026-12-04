import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ConnectedEmailProvider } from '../types';
import { 
  Mail, 
  ShieldCheck, 
  Lock, 
  ExternalLink, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
  Play, 
  Trash2, 
  Info,
  Clock,
  Layers,
  Check
} from 'lucide-react';

export const EmailIntegrationView: React.FC = () => {
  const { emailProviders, connectEmailProvider, disconnectEmailProvider, scanConnectedEmail, showToast } = useApp();
  const [connectingProvider, setConnectingProvider] = useState<'gmail' | 'microsoft' | null>(null);
  const [oauthEmail, setOauthEmail] = useState('');

  const handleStartConnect = (provider: 'gmail' | 'microsoft') => {
    setConnectingProvider(provider);
    setOauthEmail(provider === 'gmail' ? 'user@gmail.com' : 'user@outlook.com');
  };

  const handleConfirmOauth = () => {
    if (!connectingProvider) return;
    connectEmailProvider(connectingProvider, oauthEmail);
    setConnectingProvider(null);
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
          <Mail className="w-4 h-4" />
          <span>Authorized Gateway Connectors</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
          Secure Email Integration Center
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Connect your Gmail or Microsoft 365 accounts via official least-privilege OAuth authorization. Enables automated scanning of inbound email headers and links without storing passwords.
        </p>
      </div>

      {/* Security Principles Banner */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-2">
        <div className="flex items-center gap-2 text-cyan-400 font-bold">
          <Lock className="w-4 h-4" />
          <span>OAuth Authorization & Least-Privilege Architecture</span>
        </div>
        <p className="text-slate-400 leading-relaxed text-[11px]">
          We <strong>never ask for or store your email password</strong>. Connections use provider-supported OAuth 2.0 authorization requesting read-only metadata scopes (<code className="text-cyan-300 font-mono">gmail.readonly</code> or <code className="text-cyan-300 font-mono">Mail.Read</code>). You can revoke access at any time directly through Google or Microsoft account settings.
        </p>
      </div>

      {/* Provider Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {emailProviders.map((prov) => {
          const isGmail = prov.provider === 'gmail';
          const isConnected = prov.status === 'Connected';

          return (
            <div
              key={prov.provider}
              className={`p-6 rounded-2xl border transition-all ${
                isConnected
                  ? 'bg-[#0a1224] border-cyan-500/50 shadow-lg shadow-cyan-950/20'
                  : 'bg-[#0a0f1d] border-slate-800'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    isGmail ? 'bg-red-950/40 border border-red-800/40 text-red-400' : 'bg-blue-950/40 border border-blue-800/40 text-blue-400'
                  }`}>
                    <Mail className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {isGmail ? 'Google Workspace / Gmail' : 'Microsoft 365 / Outlook'}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {isGmail ? 'Official Gmail REST API Integration' : 'Microsoft Graph REST API Integration'}
                    </p>
                  </div>
                </div>

                <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                  isConnected ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/40' :
                  prov.status === 'Permission Required' ? 'bg-amber-950 text-amber-300 border border-amber-800/40' :
                  'bg-slate-900 text-slate-400 border border-slate-800'
                }`}>
                  {prov.status}
                </span>
              </div>

              {isConnected ? (
                <div className="space-y-4">
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1 text-xs">
                    <div className="flex items-center justify-between text-slate-400 text-[11px]">
                      <span>Authorized Mailbox:</span>
                      <span className="font-mono text-cyan-300">{prov.account_email}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400 text-[11px]">
                      <span>Last Inbound Scan:</span>
                      <span>{prov.last_scanned_at ? new Date(prov.last_scanned_at).toLocaleTimeString() : 'Pending'}</span>
                    </div>
                    <div className="flex items-center justify-between text-slate-400 text-[11px]">
                      <span>Flagged Inbound Threats:</span>
                      <span className="text-red-400 font-bold">{prov.recent_threats_flagged} items</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 space-y-1">
                    <span className="font-semibold text-slate-300 block">Granted Scope:</span>
                    <div className="font-mono text-[10px] text-cyan-400 bg-slate-900 p-1.5 rounded border border-slate-800 truncate">
                      {prov.scopes[0]}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => scanConnectedEmail(prov.provider)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 transition-all"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Trigger Inbound Scan</span>
                    </button>

                    <button
                      onClick={() => disconnectEmailProvider(prov.provider)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-red-400 hover:bg-red-950/40 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Revoke OAuth</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Authorize read-only access to inspect inbound messages for sender spoofing, high-risk shorteners, and fake banking alerts.
                  </p>

                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                    <span className="font-semibold text-slate-300 block">Requested Permissions:</span>
                    <ul className="list-disc list-inside space-y-0.5 text-slate-400">
                      <li>Read email headers and message body (<code className="text-cyan-300 font-mono">{prov.scopes[0]}</code>)</li>
                      <li>Zero write privileges (cannot send or delete emails)</li>
                      <li>Token stored with AES-256 backend encryption</li>
                    </ul>
                  </div>

                  <button
                    onClick={() => handleStartConnect(prov.provider)}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Authorize with {isGmail ? 'Google' : 'Microsoft'}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* OAuth Simulator Modal */}
      {connectingProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-[#0b101e] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Lock className="w-4 h-4 text-cyan-400" />
                <span>OAuth 2.0 Consent Simulator</span>
              </h3>
              <button
                onClick={() => setConnectingProvider(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 space-y-2">
              <div className="font-semibold text-cyan-300">
                Authorizing {connectingProvider === 'gmail' ? 'Google Workspace' : 'Microsoft 365'}
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                In production, this initiates a secure popup redirect to accounts.google.com or login.microsoftonline.com.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Account Email to Authorize
              </label>
              <input
                type="email"
                value={oauthEmail}
                onChange={(e) => setOauthEmail(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 font-mono"
              />
            </div>

            <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
              <span className="font-semibold text-white block">Permissions requested:</span>
              <div className="flex items-center gap-1.5 text-cyan-300 font-mono text-[10px]">
                <Check className="w-3 h-3 text-emerald-400" />
                <span>Read-only message headers & links</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[10px]">
                <span className="text-slate-600">✕</span>
                <span>NO access to send, modify, or delete emails</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConnectingProvider(null)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmOauth}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-400 hover:to-blue-500 transition-all"
              >
                Grant Read-Only Consent
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
