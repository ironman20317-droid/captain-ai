import React from 'react';
import { AnalysisRecord } from '../types';
import { 
  X, 
  ShieldCheck, 
  CheckCircle, 
  Sparkles, 
  Trash2, 
  Clock, 
  Copy, 
  Check, 
  AlertTriangle 
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface RecordDetailModalProps {
  record: AnalysisRecord | null;
  onClose: () => void;
}

export const RecordDetailModal: React.FC<RecordDetailModalProps> = ({ 
  record, 
  onClose 
}) => {
  const { deleteRecord, showToast } = useApp();
  const [copied, setCopied] = React.useState(false);

  if (!record) return null;

  const handleCopyInput = () => {
    navigator.clipboard.writeText(record.input_snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showToast('Input text copied to clipboard', 'info');
  };

  const handleDelete = () => {
    deleteRecord(record.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div 
        className="relative w-full max-w-2xl rounded-2xl border border-slate-800 bg-[#0b101e] shadow-2xl p-6 max-h-[90vh] overflow-y-auto space-y-4"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-3 border-b border-slate-800 gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-xs font-extrabold tracking-wider ${
                record.risk_level === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-700/60' :
                record.risk_level === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-700/60' :
                record.risk_level === 'MEDIUM' ? 'bg-yellow-950 text-yellow-300 border border-yellow-700/60' :
                'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
              }`}>
                {record.risk_level} RISK
              </span>
              <span className="text-xs text-slate-400 uppercase font-mono">
                {record.source_type} · Category: {record.category}
              </span>
              {record.is_demo && (
                <span className="text-[10px] text-cyan-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 font-mono">
                  [DEMO RECORD]
                </span>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 font-mono">
              <span>ID: {record.id}</span>
              <span>·</span>
              <span>{new Date(record.timestamp).toLocaleString()}</span>
              <span>·</span>
              <span>Engine: {record.engine_used}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confidence Calibration */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-400">Calibrated Confidence Level</span>
            <span className="font-mono text-cyan-300 font-bold">
              {Math.round(record.confidence * 100)}% ({record.confidence_label})
            </span>
          </div>
          <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
            <div
              style={{ width: `${Math.round(record.confidence * 100)}%` }}
              className={`h-full ${
                record.risk_level === 'CRITICAL' ? 'bg-red-500' :
                record.risk_level === 'HIGH' ? 'bg-amber-500' :
                record.risk_level === 'MEDIUM' ? 'bg-yellow-500' : 'bg-emerald-500'
              }`}
            />
          </div>
        </div>

        {/* Input Text Snippet */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-semibold uppercase tracking-wider">Payload Content / Snippet:</span>
            <button
              onClick={handleCopyInput}
              className="text-cyan-400 hover:underline flex items-center gap-1"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy Payload'}</span>
            </button>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 font-mono leading-relaxed whitespace-pre-wrap">
            {record.input_snippet}
          </div>
        </div>

        {/* Plain Language Explanation */}
        <div className="space-y-1">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
            Plain-Language Assessment:
          </span>
          <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/50 p-3 rounded-xl border border-slate-800">
            {record.explanation}
          </p>
        </div>

        {/* Flagged Suspicious Phrases */}
        {record.suspicious_phrases.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold text-red-400 uppercase tracking-wider block">
              Flagged Suspicious Phrases:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {record.suspicious_phrases.map((phrase, i) => (
                <span key={i} className="text-xs font-mono bg-red-950/60 border border-red-800/50 text-red-200 px-2 py-0.5 rounded">
                  "{phrase}"
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Facts vs Inferences Split */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <span className="font-bold text-cyan-300 flex items-center gap-1 text-[11px] uppercase">
              <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />
              Observed Facts ({record.observed_evidence.length})
            </span>
            <ul className="space-y-1 text-slate-300 text-[11px]">
              {record.observed_evidence.map((ev, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-cyan-400">·</span>
                  <span>{ev}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1">
            <span className="font-bold text-indigo-300 flex items-center gap-1 text-[11px] uppercase">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Model Inferences ({record.model_inferences.length})
            </span>
            <ul className="space-y-1 text-slate-300 text-[11px]">
              {record.model_inferences.map((inf, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span className="text-indigo-400">·</span>
                  <span>{inf}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recommended Actions */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
            Protective Recommendations:
          </span>
          <div className="space-y-1 text-xs text-slate-200">
            {record.recommended_actions.map((act, i) => (
              <div key={i} className="p-2 rounded-lg bg-slate-950 border border-slate-800 flex items-start gap-2">
                <span className="text-cyan-400 font-bold">{i + 1}.</span>
                <span>{act}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Limitations */}
        <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/60 text-[10px] text-slate-500 space-y-0.5">
          <span className="font-semibold text-slate-400 block uppercase">
            Platform Disclaimers:
          </span>
          <ul className="space-y-0.5 list-disc list-inside">
            {record.limitations.map((lim, i) => (
              <li key={i}>{lim}</li>
            ))}
          </ul>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <button
            onClick={handleDelete}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:bg-red-950/40 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Record</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition-all"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
};
