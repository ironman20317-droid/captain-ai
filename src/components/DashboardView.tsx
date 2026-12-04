import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { AnalysisRecord, RiskLevel } from '../types';
import { 
  ShieldCheck, 
  AlertTriangle, 
  ShieldAlert, 
  HelpCircle, 
  MessageSquare, 
  Globe, 
  PhoneCall, 
  FileText, 
  Search, 
  ArrowUpRight, 
  Clock, 
  RefreshCw, 
  Info,
  ChevronRight,
  Filter,
  Trash2,
  Download,
  Mail,
  Lock,
  CheckCircle,
  ExternalLink,
  Shield
} from 'lucide-react';

interface DashboardViewProps {
  onNavigate: (tab: any) => void;
  onSelectRecordForDetail: (record: AnalysisRecord) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ 
  onNavigate, 
  onSelectRecordForDetail 
}) => {
  const { user } = useAuth();
  const { 
    records, 
    alerts, 
    protectedAccounts, 
    emailProviders, 
    metrics, 
    resetToDemoData, 
    exportCsv 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | RiskLevel>('ALL');

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const filteredRecords = records.filter((r) => {
    const matchesSearch = 
      r.input_snippet.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (r.source_identifier && r.source_identifier.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (r.subject && r.subject.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesSeverity = severityFilter === 'ALL' || r.risk_level === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  const total = metrics.totalAnalyzed || 1;
  const criticalPct = Math.round((metrics.riskDistribution.CRITICAL / total) * 100);
  const highPct = Math.round((metrics.riskDistribution.HIGH / total) * 100);
  const medPct = Math.round((metrics.riskDistribution.MEDIUM / total) * 100);
  const lowPct = Math.round((metrics.riskDistribution.LOW / total) * 100);

  const connectedGmail = emailProviders.find(p => p.provider === 'gmail' && p.status === 'Connected');

  return (
    <div className="space-y-6">
      {/* Top Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="text-xs font-mono text-cyan-400 font-medium">{currentDate}</div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-0.5">
            Security Operations Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Protected session for <span className="text-slate-200 font-semibold">{user?.name}</span> ({user?.role} Profile)
          </p>
        </div>

        {/* Global Action Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={resetToDemoData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-slate-900 border border-slate-700 hover:border-cyan-500/50 text-slate-200 hover:text-white transition-all shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Load Demo Threats</span>
          </button>
          <button
            onClick={exportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Demo Data Notice Banner */}
      <div className="p-3 rounded-xl bg-slate-900/80 border border-cyan-900/40 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Info className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>
            <strong className="text-cyan-300">Deterministic Engine Active:</strong> Metrics are calculated from real stored records and authorized integration telemetry.
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0 text-[11px] text-slate-400">
          <span>{records.length} items logged</span>
          <span>·</span>
          <span>Retention: {user?.data_retention_days || 30} Days</span>
        </div>
      </div>

      {/* 4 Primary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#0a0f1d] space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Total Analyzed Messages</span>
            <MessageSquare className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{metrics.totalAnalyzed}</div>
          <div className="text-[11px] text-slate-500">
            Across email, SMS, WhatsApp, and URLs
          </div>
        </div>

        {/* Metric 2 */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#0a0f1d] space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>High & Critical Risk Alerts</span>
            <ShieldAlert className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-extrabold text-red-400">{metrics.criticalCount + metrics.suspiciousCount - metrics.criticalCount}</div>
          <div className="text-[11px] text-red-400/80">
            {metrics.criticalCount} critical, {metrics.suspiciousCount - metrics.criticalCount} high risk
          </div>
        </div>

        {/* Metric 3 */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#0a0f1d] space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Requires Human Review</span>
            <HelpCircle className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-extrabold text-sky-300">{metrics.needsReviewCount}</div>
          <div className="text-[11px] text-slate-500">
            Ambiguous signals / Low certainty
          </div>
        </div>

        {/* Metric 4 */}
        <div className="p-4 rounded-xl border border-slate-800 bg-[#0a0f1d] space-y-1">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Connected Email Inboxes</span>
            <Mail className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-300">{metrics.connectedAccountsCount} Active</div>
          <div className="text-[11px] text-slate-500">
            {connectedGmail ? 'Gmail connected via OAuth' : 'No email accounts connected'}
          </div>
        </div>
      </div>

      {/* Account Protection Status & Email Gateway Status Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Account Protection Status */}
        <div className="lg:col-span-6 p-5 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Account Protection Register Status
              </h3>
            </div>
            <button
              onClick={() => onNavigate('protected-accounts')}
              className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
            >
              <span>Manage Register</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            {protectedAccounts.length} identity references registered (emails, phones, and safe financial nicknames).
          </p>

          <div className="space-y-1.5 pt-1">
            {protectedAccounts.slice(0, 3).map((acc) => (
              <div key={acc.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-200">{acc.label}</span>
                  <span className="text-[10px] text-slate-500 font-mono">({acc.type})</span>
                </div>
                <span className="text-cyan-300 font-mono text-[11px]">{acc.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Security Recommendations & Real-Time Alert Timeline */}
        <div className="lg:col-span-6 p-5 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Recent Threat Alerts Timeline
              </h3>
            </div>
            <button
              onClick={() => onNavigate('alerts')}
              className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
            >
              <span>View All Alerts</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {alerts.slice(0, 3).map((alt) => (
              <div
                key={alt.id}
                onClick={() => onNavigate('alerts')}
                className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs cursor-pointer hover:border-slate-700"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                      alt.threat_severity === 'CRITICAL' ? 'bg-red-950 text-red-300' : 'bg-amber-950 text-amber-300'
                    }`}>
                      {alt.threat_severity}
                    </span>
                    <span className="font-semibold text-slate-200">{alt.title}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5 truncate max-w-xs">
                    {alt.source_provider}
                  </div>
                </div>

                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date(alt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Action Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => onNavigate('message-analyzer')}
          className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:border-cyan-500/40 hover:bg-slate-900 transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-950/60 text-cyan-400 border border-cyan-800/40">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white group-hover:text-cyan-300">Analyze Phishing Message</div>
              <div className="text-[10px] text-slate-400">Headers, domain mimicry</div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400" />
        </button>

        <button
          onClick={() => onNavigate('email-integration')}
          className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:border-emerald-500/40 hover:bg-slate-900 transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white group-hover:text-emerald-300">Email Gateway Integration</div>
              <div className="text-[10px] text-slate-400">Gmail & Microsoft Graph</div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400" />
        </button>

        <button
          onClick={() => onNavigate('link-checker')}
          className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:border-blue-500/40 hover:bg-slate-900 transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-950/60 text-blue-400 border border-blue-800/40">
              <Globe className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white group-hover:text-blue-300">Check Malicious Link</div>
              <div className="text-[10px] text-slate-400">Punycode & subdomains</div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-blue-400" />
        </button>

        <button
          onClick={() => onNavigate('history')}
          className="p-3.5 rounded-xl border border-slate-800 bg-slate-900/50 hover:border-cyan-500/40 hover:bg-slate-900 transition-all text-left flex items-center justify-between group"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-white group-hover:text-cyan-300">View Audit Reports</div>
              <div className="text-[10px] text-slate-400">Download CSV report</div>
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400" />
        </button>
      </div>

      {/* Risk Distribution Breakdown */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-white">Risk Severity Distribution</span>
          <span className="text-slate-400 font-mono">{metrics.totalAnalyzed} Scans Logged</span>
        </div>

        {/* Visual Progress Bar */}
        <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden flex">
          <div style={{ width: `${criticalPct}%` }} className="bg-red-500 h-full" title={`Critical: ${criticalPct}%`} />
          <div style={{ width: `${highPct}%` }} className="bg-amber-500 h-full" title={`High: ${highPct}%`} />
          <div style={{ width: `${medPct}%` }} className="bg-yellow-500 h-full" title={`Medium: ${medPct}%`} />
          <div style={{ width: `${lowPct}%` }} className="bg-emerald-500 h-full" title={`Low / Clean: ${lowPct}%`} />
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
            <span className="text-slate-400">Critical ({metrics.riskDistribution.CRITICAL})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <span className="text-slate-400">High ({metrics.riskDistribution.HIGH})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
            <span className="text-slate-400">Medium ({metrics.riskDistribution.MEDIUM})</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            <span className="text-slate-400">Low / Clean ({metrics.riskDistribution.LOW})</span>
          </div>
        </div>
      </div>

      {/* Recent Analysis History Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white">Recent Phishing & Message Analysis Activity</h3>
            <p className="text-xs text-slate-400">Detailed inspection records with verified observations</p>
          </div>

          {/* Search & Filter Bar */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search history..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 w-40 sm:w-52"
              />
            </div>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as any)}
              className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>
        </div>

        {/* Table Content */}
        {filteredRecords.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4">Source & Sender</th>
                  <th className="py-3 px-4">Content / Subject Snippet</th>
                  <th className="py-3 px-4">Observed Evidence</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredRecords.slice(0, 6).map((item) => (
                  <tr 
                    key={item.id} 
                    className="hover:bg-slate-900/40 transition-colors cursor-pointer"
                    onClick={() => onSelectRecordForDetail(item)}
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                        item.risk_level === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-800/40' :
                        item.risk_level === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800/40' :
                        item.risk_level === 'MEDIUM' ? 'bg-yellow-950 text-yellow-300 border border-yellow-800/40' :
                        'bg-emerald-950 text-emerald-300 border border-emerald-800/40'
                      }`}>
                        {item.risk_level}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">
                        {item.source_type}
                      </div>
                      <div className="text-slate-500 text-[10px] truncate max-w-[130px]">
                        {item.source_identifier || 'Direct Input'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      {item.subject && (
                        <div className="font-semibold text-slate-200 line-clamp-1 text-[11px] mb-0.5">
                          {item.subject}
                        </div>
                      )}
                      <p className="text-slate-300 line-clamp-1 max-w-xs font-mono text-[11px]">
                        {item.input_snippet}
                      </p>
                      <span className="text-[10px] text-slate-500">
                        {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="text-slate-400 line-clamp-1 max-w-xs text-[11px]">
                        {item.observed_evidence[0] || 'None'}
                      </div>
                      {item.observed_evidence.length > 1 && (
                        <span className="text-[10px] text-cyan-400">
                          +{item.observed_evidence.length - 1} more indicators
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap font-mono text-[11px] text-cyan-300">
                      {Math.round(item.confidence * 100)}%
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectRecordForDetail(item);
                        }}
                        className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                      >
                        Inspect →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-900 text-slate-500 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">No Analysis Records Found</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No records matched your search query or severity filter.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
