import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { analyzeUrlStructure, SAMPLE_TEST_URLS } from '../services/linkChecker';
import { LinkAnalysisResult, AnalysisRecord } from '../types';
import { 
  Globe, 
  ShieldAlert, 
  CheckCircle, 
  AlertTriangle, 
  ArrowRight, 
  Save, 
  ExternalLink, 
  Copy, 
  Info,
  Layers,
  Lock,
  Unlock,
  Check
} from 'lucide-react';

export const LinkCheckerView: React.FC = () => {
  const { addRecord, showToast } = useApp();

  const [inputUrl, setInputUrl] = useState(SAMPLE_TEST_URLS[0].url);
  const [result, setResult] = useState<LinkAnalysisResult | null>(() => analyzeUrlStructure(SAMPLE_TEST_URLS[0].url));
  const [copied, setCopied] = useState(false);

  const handleAnalyze = () => {
    if (!inputUrl.trim()) {
      showToast('Please enter a URL or web address to examine', 'warning');
      return;
    }
    const res = analyzeUrlStructure(inputUrl);
    setResult(res);
  };

  const handleSaveToHistory = () => {
    if (!result) return;
    const record: AnalysisRecord = {
      id: result.id,
      category: result.category,
      risk_level: result.risk_level,
      confidence: result.confidence,
      confidence_label: result.confidence_label,
      observed_evidence: result.observed_evidence,
      model_inferences: [
        `URL structural audit performed on domain ${result.parsed_url.domain || result.parsed_url.hostname}`,
        result.threat_intel_simulation.virustotal_positives > 0 
          ? `Correlated with ${result.threat_intel_simulation.virustotal_positives} external threat intelligence flags`
          : 'No active threat intelligence blacklist records detected',
      ],
      suspicious_phrases: [result.url],
      explanation: result.explanation,
      recommended_actions: result.recommended_actions,
      limitations: result.limitations,
      timestamp: result.timestamp,
      source_type: 'url',
      source_identifier: result.parsed_url.domain || result.parsed_url.hostname,
      input_snippet: result.url,
      engine_used: 'deterministic-heuristics',
      is_demo: false,
    };
    addRecord(record);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(inputUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showToast('URL copied to clipboard', 'info');
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
          <Globe className="w-4 h-4" />
          <span>Structural Link Safety Inspector</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
          Link & Domain Safety Checker
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Safely examine URL syntax, deceptive subdomains, punycode/IDN homographs, raw IP hosts, and disguised URL shorteners without executing browser payloads or pinging malicious servers.
        </p>
      </div>

      {/* Safety Notice Warning Banner */}
      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-cyan-300">Passive Zero-Execution Architecture:</span>{' '}
          CAPTAIN AI parses and analyzes link attributes in isolated memory. We do not automatically visit unknown URLs or download untrusted JavaScript to protect your IP address and device from drive-by exploits.
        </div>
      </div>

      {/* Pre-calibrated Test URLs */}
      <div className="space-y-2">
        <span className="text-xs font-semibold text-slate-300 block">
          Select Sample Link for Safety Inspection:
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {SAMPLE_TEST_URLS.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputUrl(sample.url);
                setResult(analyzeUrlStructure(sample.url));
              }}
              className="p-2.5 rounded-xl border border-slate-800 bg-[#0a0f1d] hover:border-cyan-500/50 text-left transition-all"
            >
              <div className="font-semibold text-white text-xs truncate">{sample.label}</div>
              <div className="text-[10px] text-slate-400 truncate mt-0.5">{sample.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="p-5 rounded-2xl border border-slate-800 bg-[#0a0f1d] space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Destination URL to Inspect
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={inputUrl}
              onChange={(e) => setInputUrl(e.target.value)}
              placeholder="https://example-domain.com/path"
              className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
            />
            <button
              onClick={handleAnalyze}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md hover:from-cyan-400 hover:to-blue-500 transition-all flex items-center gap-1.5 shrink-0"
            >
              <span>Inspect Link</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Analysis Report */}
      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Verdict & Heuristic Checklist */}
          <div className="lg:col-span-7 space-y-4">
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
                  <span className="text-xs text-slate-400 uppercase font-mono">
                    Category: {result.category}
                  </span>
                </div>
                <div className="text-xs font-mono text-cyan-400 font-bold">
                  {Math.round(result.confidence * 100)}% Confidence
                </div>
              </div>

              {/* URL Breakdown Anatomy */}
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  URL Structural Decomposition:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono">
                  <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block uppercase">Protocol</span>
                    <span className="text-cyan-300">{result.parsed_url.protocol}</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block uppercase">Hostname</span>
                    <span className="text-white truncate block">{result.parsed_url.hostname}</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block uppercase">Registered Domain</span>
                    <span className="text-slate-300 truncate block">{result.parsed_url.domain || 'N/A'}</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800/80">
                    <span className="text-[10px] text-slate-500 block uppercase">Top-Level Domain (TLD)</span>
                    <span className="text-amber-400">.{result.parsed_url.tld || 'none'}</span>
                  </div>
                  <div className="p-2 rounded bg-slate-900 border border-slate-800/80 sm:col-span-2">
                    <span className="text-[10px] text-slate-500 block uppercase">Path / Resource</span>
                    <span className="text-slate-400 truncate block">{result.parsed_url.path || '/'}</span>
                  </div>
                </div>
              </div>

              {/* Heuristic Checks Grid */}
              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Heuristic Indicator Audit:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className={`p-2.5 rounded-lg border flex items-center justify-between ${
                    result.heuristic_checks.has_subdomain_deception
                      ? 'bg-red-950/40 border-red-800/50 text-red-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}>
                    <span>Subdomain Brand Mimicry</span>
                    <span className="font-bold">{result.heuristic_checks.has_subdomain_deception ? 'FLAGGED' : 'CLEAR'}</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center justify-between ${
                    result.heuristic_checks.is_punycode_or_homograph
                      ? 'bg-red-950/40 border-red-800/50 text-red-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}>
                    <span>Punycode / IDN Homograph</span>
                    <span className="font-bold">{result.heuristic_checks.is_punycode_or_homograph ? 'FLAGGED' : 'CLEAR'}</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center justify-between ${
                    result.heuristic_checks.is_ip_address_host
                      ? 'bg-amber-950/40 border-amber-800/50 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}>
                    <span>Raw Numerical IP Host</span>
                    <span className="font-bold">{result.heuristic_checks.is_ip_address_host ? 'FLAGGED' : 'CLEAR'}</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center justify-between ${
                    result.heuristic_checks.is_shortened_url
                      ? 'bg-amber-950/40 border-amber-800/50 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}>
                    <span>URL Shortener Mask</span>
                    <span className="font-bold">{result.heuristic_checks.is_shortened_url ? 'DETECTED' : 'CLEAR'}</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center justify-between ${
                    result.heuristic_checks.has_risky_tld
                      ? 'bg-amber-950/40 border-amber-800/50 text-amber-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}>
                    <span>Disproportionate Risk TLD</span>
                    <span className="font-bold">{result.heuristic_checks.has_risky_tld ? 'ELEVATED' : 'STANDARD'}</span>
                  </div>

                  <div className={`p-2.5 rounded-lg border flex items-center justify-between ${
                    !result.heuristic_checks.is_https
                      ? 'bg-red-950/40 border-red-800/50 text-red-200'
                      : 'bg-slate-950 border-slate-800 text-slate-300'
                  }`}>
                    <span>HTTPS Transmission</span>
                    <span className="font-bold">{result.heuristic_checks.is_https ? 'SECURE' : 'INSECURE HTTP'}</span>
                  </div>
                </div>
              </div>

              {/* Observed Evidence */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Observed Structural Evidence ({result.observed_evidence.length}):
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
            </div>
          </div>

          {/* Right Column: Threat Intel, Explanation & Protective Actions */}
          <div className="lg:col-span-5 space-y-4">
            {/* Simulated Threat Intelligence Telemetry */}
            <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-3">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Threat Intelligence Correlation (Simulated Feed)</span>
              </span>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">VirusTotal Detections</span>
                  <span className={`font-mono font-bold text-sm ${
                    result.threat_intel_simulation.virustotal_positives > 0 ? 'text-red-400' : 'text-emerald-400'
                  }`}>
                    {result.threat_intel_simulation.virustotal_positives} / {result.threat_intel_simulation.virustotal_total} engines
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Google Safe Browsing</span>
                  <span className={`font-bold text-xs ${
                    result.threat_intel_simulation.google_safe_browsing_match ? 'text-red-400' : 'text-emerald-400'
                  }`}>
                    {result.threat_intel_simulation.google_safe_browsing_match ? 'BLACKLIST MATCH' : 'CLEAN'}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Estimated Domain Age</span>
                  <span className="font-mono text-slate-200">
                    {result.threat_intel_simulation.domain_age_days !== null
                      ? `${result.threat_intel_simulation.domain_age_days} Days`
                      : 'Unknown'}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-500 block uppercase">Domain Registrar</span>
                  <span className="text-slate-300 truncate block">
                    {result.threat_intel_simulation.registrar}
                  </span>
                </div>
              </div>
            </div>

            {/* Explanation & Recommended Actions */}
            <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] p-5 space-y-4">
              <div>
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Plain-Language Summary:
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {result.explanation}
                </p>
              </div>

              <div className="space-y-2">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                  Protective Next Steps:
                </span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {result.recommended_actions.map((act, i) => (
                    <li key={i} className="flex items-start gap-2 p-2 rounded bg-slate-950 border border-slate-800/80">
                      <span className="text-cyan-400 font-bold">{i + 1}.</span>
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-between">
                <button
                  onClick={handleCopyUrl}
                  className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Clean Link'}</span>
                </button>
                <button
                  onClick={handleSaveToHistory}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 transition-all"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save to Audit Log</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
