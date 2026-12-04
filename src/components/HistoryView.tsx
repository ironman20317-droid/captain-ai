import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AnalysisRecord, RiskLevel, SourceType } from '../types';
import { 
  History, 
  Search, 
  Filter, 
  Trash2, 
  Download, 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle, 
  HelpCircle, 
  Clock, 
  ExternalLink,
  Info
} from 'lucide-react';

interface HistoryViewProps {
  onSelectRecord: (record: AnalysisRecord) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({ onSelectRecord }) => {
  const { records, deleteRecord, clearAllRecords, exportCsv, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [sourceFilter, setSourceFilter] = useState<'ALL' | SourceType>('ALL');

  const filtered = records.filter((r) => {
    const matchesSearch = 
      r.input_snippet.toLowerCase().includes(search.toLowerCase()) ||
      r.category.toLowerCase().includes(search.toLowerCase()) ||
      (r.source_identifier && r.source_identifier.toLowerCase().includes(search.toLowerCase())) ||
      r.explanation.toLowerCase().includes(search.toLowerCase());

    const matchesRisk = riskFilter === 'ALL' || r.risk_level === riskFilter;
    const matchesSource = sourceFilter === 'ALL' || r.source_type === sourceFilter;

    return matchesSearch && matchesRisk && matchesSource;
  });

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            <History className="w-4 h-4" />
            <span>Audit Trail & Records</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Analysis History & Audit Reports
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Search, filter, inspect, and export all recorded analyses for messages, links, and phone calls.
          </p>
        </div>

        {/* Global Export & Clear Buttons */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={exportCsv}
            disabled={records.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 transition-all disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download CSV Audit</span>
          </button>

          {records.length > 0 && (
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to delete all stored scan history? This action cannot be undone.')) {
                  clearAllRecords();
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-red-950/40 text-red-300 border border-red-900/50 hover:bg-red-950/70 transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl border border-slate-800 bg-[#0a0f1d] flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search keyword, sender, domain..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <div className="flex items-center gap-1 shrink-0">
            <span className="text-xs text-slate-400 font-medium mr-1">Risk:</span>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as any)}
              className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Levels</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <span className="text-xs text-slate-400 font-medium mr-1">Channel:</span>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as any)}
              className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Channels</option>
              <option value="sms">SMS</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">Email</option>
              <option value="url">Link / URL</option>
              <option value="call">Call</option>
            </select>
          </div>

          <span className="text-xs text-slate-500 font-mono ml-2 shrink-0">
            {filtered.length} of {records.length} records
          </span>
        </div>
      </div>

      {/* Records Table */}
      <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] overflow-hidden">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4">Source</th>
                  <th className="py-3 px-4">Identifier / Domain</th>
                  <th className="py-3 px-4">Content Snippet</th>
                  <th className="py-3 px-4">Confidence</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((item) => (
                  <tr 
                    key={item.id} 
                    className="hover:bg-slate-900/40 transition-colors cursor-pointer"
                    onClick={() => onSelectRecord(item)}
                  >
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                        item.risk_level === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-800/40' :
                        item.risk_level === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-800/40' :
                        item.risk_level === 'MEDIUM' ? 'bg-yellow-950 text-yellow-300 border border-yellow-800/40' :
                        'bg-emerald-950 text-emerald-300 border border-emerald-800/40'
                      }`}>
                        {item.risk_level}
                      </span>
                    </td>
                    <td className="py-3 px-4 uppercase font-bold text-slate-300 text-[11px]">
                      {item.source_type}
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-mono text-[11px] truncate max-w-[130px]">
                      {item.source_identifier || 'Direct Input'}
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-slate-300 line-clamp-1 max-w-sm font-mono text-[11px]">
                        {item.input_snippet}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-mono text-cyan-300">
                      {Math.round(item.confidence * 100)}%
                    </td>
                    <td className="py-3 px-4 text-slate-500 text-[11px] whitespace-nowrap">
                      {new Date(item.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}{' '}
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectRecord(item);
                          }}
                          className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold"
                        >
                          View Details
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteRecord(item.id);
                          }}
                          className="text-slate-500 hover:text-red-400 p-1"
                          title="Delete from audit"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 text-slate-500 flex items-center justify-center mx-auto">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white">No Matching History Records</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                No items matched the active search filters. Clear filters or perform new scans.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
