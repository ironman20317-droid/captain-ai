import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { analyzeCallRisk, SAMPLE_CALL_RECORDS, CallInputParams } from '../services/callAnalyzer';
import { CallAnalysisResult, AnalysisRecord } from '../types';
import { 
  PhoneCall, 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle, 
  ArrowRight, 
  Save, 
  Info, 
  Clock, 
  Radio, 
  PhoneOff, 
  HelpCircle,
  Copy,
  Check
} from 'lucide-react';

export const CallAnalyzerView: React.FC = () => {
  const { addRecord, showToast } = useApp();

  const [phoneNumber, setPhoneNumber] = useState(SAMPLE_CALL_RECORDS[0].phoneNumber);
  const [claimedEntity, setClaimedEntity] = useState(SAMPLE_CALL_RECORDS[0].claimedEntity || '');
  const [frequency, setFrequency] = useState<CallInputParams['callFrequency']>(SAMPLE_CALL_RECORDS[0].callFrequency);
  const [transcript, setTranscript] = useState(SAMPLE_CALL_RECORDS[0].notesOrTranscript || '');
  const [isInternational, setIsInternational] = useState(false);

  const [result, setResult] = useState<CallAnalysisResult | null>(() => 
    analyzeCallRisk(SAMPLE_CALL_RECORDS[0])
  );

  const handleAnalyze = () => {
    if (!phoneNumber.trim()) {
      showToast('Please enter a phone number to analyze', 'warning');
      return;
    }

    const res = analyzeCallRisk({
      phoneNumber,
      claimedEntity: claimedEntity.trim() || undefined,
      callFrequency: frequency,
      notesOrTranscript: transcript.trim() || undefined,
      isInternational,
    });
    setResult(res);
  };

  const handleLoadPreset = (preset: typeof SAMPLE_CALL_RECORDS[0]) => {
    setPhoneNumber(preset.phoneNumber);
    setClaimedEntity(preset.claimedEntity || '');
    setFrequency(preset.callFrequency);
    setTranscript(preset.notesOrTranscript || '');
    setIsInternational(preset.isInternational || false);
    setResult(analyzeCallRisk(preset));
  };

  const handleSaveToHistory = () => {
    if (!result) return;
    const record: AnalysisRecord = {
      id: result.id,
      category: result.risk_level === 'LOW' ? 'legitimate' : result.reported_impersonation_target ? 'impersonation' : 'nuisance',
      risk_level: result.risk_level,
      confidence: result.confidence,
      confidence_label: result.confidence_label,
      observed_evidence: result.observed_evidence,
      model_inferences: result.model_inferences,
      suspicious_phrases: result.audio_or_transcript_snippet ? [result.audio_or_transcript_snippet] : [],
      explanation: `Telephony analysis for ${result.formatted_number}. Spoofing risk: ${result.spoofing_probability}. Carrier category: ${result.carrier_type}.`,
      recommended_actions: result.recommended_actions,
      limitations: result.limitations,
      timestamp: result.timestamp,
      source_type: 'call',
      source_identifier: result.formatted_number,
      input_snippet: `Call from ${result.formatted_number} claiming "${result.reported_impersonation_target || 'Unknown'}". Transcript: ${result.audio_or_transcript_snippet || 'N/A'}`,
      engine_used: 'deterministic-heuristics',
      is_demo: false,
    };
    addRecord(record);
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
          <PhoneCall className="w-4 h-4" />
          <span>Telecommunication Threat Engine</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
          Call Risk & Caller-ID Spoofing Analysis
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Evaluate incoming calls, robocall patterns, and audio notes. Understand carrier types, community spam frequency, and why displayed caller IDs can never be taken at face value.
        </p>
      </div>

      {/* Explicit Legal & Spoofing Disclaimer */}
      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-cyan-300">Telephony Reality Disclosure:</span>{' '}
          Modern VoIP protocols allow callers to display virtually any phone number on your screen (caller ID spoofing).{' '}
          <span className="text-slate-300">Never infer that a person is a criminal from a phone number alone. All sample records below are explicitly fictional.</span>
        </div>
      </div>

      {/* Preset Call Scenarios */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-300 block">
          Select Simulated Call Scenario:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {SAMPLE_CALL_RECORDS.map((rec, idx) => (
            <button
              key={idx}
              onClick={() => handleLoadPreset(rec)}
              className="p-3 rounded-xl border border-slate-800 bg-[#0a0f1d] hover:border-cyan-500/50 text-left transition-all"
            >
              <div className="font-semibold text-white text-xs truncate">{rec.label}</div>
              <div className="text-[10px] text-cyan-400 font-mono mt-0.5">{rec.phoneNumber}</div>
              <div className="text-[10px] text-slate-400 truncate mt-1">{rec.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Input Parameters Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Incoming Phone Number
                </label>
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+1 (800) 555-0199"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Claimed Entity / Authority
                </label>
                <input
                  type="text"
                  value={claimedEntity}
                  onChange={(e) => setClaimedEntity(e.target.value)}
                  placeholder="e.g. IRS, Chase Bank, Power Utility"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Calling Pattern & Frequency
                </label>
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="once">Called once</option>
                  <option value="2-5 times">Called 2-5 times</option>
                  <option value="repeated (>10)">Repeated robo-dialer (&gt;10 times)</option>
                  <option value="midnight / odd hours">Midnight / Odd hours (Wangiri probe)</option>
                </select>
              </div>

              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isInternational}
                    onChange={(e) => setIsInternational(e.target.checked)}
                    className="rounded bg-slate-900 border-slate-700 text-cyan-500"
                  />
                  <span>Unsolicited International Call</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Audio Notes or Voicemail Transcript
              </label>
              <textarea
                rows={4}
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Describe what the caller or automated voice stated (e.g. arrest warrant, gift card demand, urgent cutoff)..."
                className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              onClick={handleAnalyze}
              className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-white shadow-lg hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center justify-center gap-2"
            >
              <span>Analyze Telephony Risk</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Structured Call Report Display */}
        <div className="lg:col-span-6">
          {result && (
            <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-4">
              {/* Verdict Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-800 gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`px-2.5 py-1 rounded-md text-xs font-extrabold tracking-wider ${
                    result.risk_level === 'CRITICAL' ? 'bg-red-950 text-red-300 border border-red-700/60' :
                    result.risk_level === 'HIGH' ? 'bg-amber-950 text-amber-300 border border-amber-700/60' :
                    result.risk_level === 'MEDIUM' ? 'bg-yellow-950 text-yellow-300 border border-yellow-700/60' :
                    'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                  }`}>
                    {result.risk_level} RISK
                  </span>
                  <span className="text-xs font-mono text-white font-bold">
                    {result.phone_number}
                  </span>
                </div>
                <div className="text-xs font-mono text-cyan-400 font-bold">
                  {Math.round(result.confidence * 100)}% Confidence
                </div>
              </div>

              {/* Spoofing Probability & Carrier Anatomy */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Spoofing Vulnerability</span>
                  <span className={`font-bold ${
                    result.spoofing_probability === 'Severe' ? 'text-red-400' :
                    result.spoofing_probability === 'High' ? 'text-amber-400' : 'text-slate-300'
                  }`}>
                    {result.spoofing_probability}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Carrier Classification</span>
                  <span className="text-slate-200 font-semibold">{result.carrier_type}</span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Community Reports</span>
                  <span className="text-cyan-300 font-mono font-bold">
                    {result.spam_complaint_count} reports
                  </span>
                </div>
              </div>

              {/* Observed Telephony Evidence */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Observed Signals & Red Flags ({result.observed_evidence.length}):
                </span>
                <ul className="space-y-1 text-xs text-slate-300">
                  {result.observed_evidence.map((ev, i) => (
                    <li key={i} className="flex items-start gap-1.5 p-2 rounded bg-slate-950 border border-slate-800/80">
                      <span className="text-cyan-400 shrink-0">·</span>
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Defensive Recommended Protocol */}
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Defensive Action Protocol:
                </span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {result.recommended_actions.map((act, i) => (
                    <li key={i} className="flex items-start gap-2 p-2.5 rounded bg-slate-950 border border-slate-800/80">
                      <span className="text-cyan-400 font-bold">{i + 1}.</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Technical Limitations Box */}
              <div className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/60 text-[10px] text-slate-500 space-y-1">
                <span className="font-semibold text-slate-400 block uppercase">
                  Telephony Disclaimers:
                </span>
                <ul className="space-y-0.5 list-disc list-inside">
                  {result.limitations.map((lim, i) => (
                    <li key={i}>{lim}</li>
                  ))}
                </ul>
              </div>

              {/* Save Button */}
              <div className="pt-2 flex items-center justify-end">
                <button
                  onClick={handleSaveToHistory}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Call to Audit Log</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
