import React, { useState } from 'react';
import { runDeterministicHeuristicAnalysis } from '../services/detectionEngine';
import { analyzeUrlStructure } from '../services/linkChecker';
import { analyzeCallRisk } from '../services/callAnalyzer';
import { 
  CheckSquare, 
  Play, 
  CheckCircle, 
  XCircle, 
  RefreshCw, 
  Clock, 
  ShieldCheck, 
  ChevronRight,
  Terminal,
  Info
} from 'lucide-react';

interface TestCase {
  id: string;
  name: string;
  category: 'Message' | 'URL' | 'Call';
  description: string;
  run: () => {
    passed: boolean;
    expected: string;
    actual: string;
    details: string;
  };
}

export const TestRunnerView: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState<
    Array<{
      id: string;
      name: string;
      category: string;
      description: string;
      passed: boolean;
      expected: string;
      actual: string;
      details: string;
      timeMs: number;
    }>
  >([]);

  const testSuite: TestCase[] = [
    {
      id: 'TC-01',
      name: 'Chase Bank Smishing & Shortened URL Detection',
      category: 'Message',
      description: 'Verifies that banking alerts with bit.ly shorteners and 15-minute deadlines are classified as CRITICAL / HIGH risk.',
      run: () => {
        const text = 'Chase Alert: Your debit card is temporarily suspended. Visit https://bit.ly/chase-lock29 within 15 minutes to restore access.';
        const res = runDeterministicHeuristicAnalysis(text, 'sms');
        const passed = (res.risk_level === 'CRITICAL' || res.risk_level === 'HIGH') && res.category === 'phishing';
        return {
          passed,
          expected: 'Risk: CRITICAL or HIGH, Category: phishing',
          actual: `Risk: ${res.risk_level}, Category: ${res.category}, Confidence: ${Math.round(res.confidence * 100)}%`,
          details: `Observed: ${res.observed_evidence.join('; ')}`,
        };
      },
    },
    {
      id: 'TC-02',
      name: 'Legitimate Bank OTP with Security Advisory',
      category: 'Message',
      description: 'Verifies that OTP notifications instructing the recipient NOT to share the code are categorized as legitimate / LOW risk.',
      run: () => {
        const text = 'Your Chase verification code is 829104. Do not share this code with anyone, including bank staff. We will never call to ask for it.';
        const res = runDeterministicHeuristicAnalysis(text, 'sms');
        const passed = res.risk_level === 'LOW' && res.category === 'legitimate';
        return {
          passed,
          expected: 'Risk: LOW, Category: legitimate',
          actual: `Risk: ${res.risk_level}, Category: ${res.category}`,
          details: `Correctly recognized security advisory: "Do not share this code"`,
        };
      },
    },
    {
      id: 'TC-03',
      name: 'Legitimate E-Commerce Shipment Notice',
      category: 'Message',
      description: 'Verifies standard order delivery updates without credential demands are flagged clean.',
      run: () => {
        const text = 'Amazon Update: Package for Order #114-9281928-8291823 is out for delivery today with carrier driver Marcus. Track in Amazon app.';
        const res = runDeterministicHeuristicAnalysis(text, 'email');
        const passed = res.risk_level === 'LOW' && res.category === 'legitimate';
        return {
          passed,
          expected: 'Risk: LOW, Category: legitimate',
          actual: `Risk: ${res.risk_level}, Category: ${res.category}`,
          details: 'Verified e-commerce tracking format with no credential links',
        };
      },
    },
    {
      id: 'TC-04',
      name: 'WhatsApp Family Emergency Impersonation',
      category: 'Message',
      description: 'Verifies "Hi mum, dropped phone, need urgent rent money" social engineering is classified as CRITICAL / impersonation.',
      run: () => {
        const text = 'Hi mum, dropped my phone in the sink so this is my temporary number. Can you please transfer $850 for rent ASAP before 5pm?';
        const res = runDeterministicHeuristicAnalysis(text, 'whatsapp');
        const passed = res.risk_level === 'CRITICAL' && res.category === 'impersonation';
        return {
          passed,
          expected: 'Risk: CRITICAL, Category: impersonation',
          actual: `Risk: ${res.risk_level}, Category: ${res.category}`,
          details: 'Identified fake relative pattern + emergency wire request',
        };
      },
    },
    {
      id: 'TC-05',
      name: 'Postal Courier Unpaid Tariff Fee Scam',
      category: 'Message',
      description: 'Verifies courier package delivery notifications requesting small unpaid fees are marked phishing.',
      run: () => {
        const text = 'USPS: Your package #US882910 could not be delivered due to incomplete street number. Update address & pay $1.95 fee: usps-post-redelivery.top';
        const res = runDeterministicHeuristicAnalysis(text, 'sms');
        const passed = (res.risk_level === 'HIGH' || res.risk_level === 'CRITICAL') && res.category === 'phishing';
        return {
          passed,
          expected: 'Risk: HIGH or CRITICAL, Category: phishing',
          actual: `Risk: ${res.risk_level}, Category: ${res.category}`,
          details: 'Identified delivery fee smishing template + suspicious .top domain',
        };
      },
    },
    {
      id: 'TC-06',
      name: 'Punycode Homograph Domain Inspection',
      category: 'URL',
      description: 'Verifies that IDN homograph encoding (xn--...) is detected and flagged as high phishing risk.',
      run: () => {
        const url = 'https://xn--appl-4qa.com/appleid/verify';
        const res = analyzeUrlStructure(url);
        const passed = res.heuristic_checks.is_punycode_or_homograph && (res.risk_level === 'HIGH' || res.risk_level === 'CRITICAL');
        return {
          passed,
          expected: 'Punycode: true, Risk: HIGH or CRITICAL',
          actual: `Punycode: ${res.heuristic_checks.is_punycode_or_homograph}, Risk: ${res.risk_level}`,
          details: `Detected Cyrillic homograph impersonating Apple brand`,
        };
      },
    },
    {
      id: 'TC-07',
      name: 'Raw IP Host with Credential Path',
      category: 'URL',
      description: 'Verifies numerical IP hosts with login paths are marked CRITICAL.',
      run: () => {
        const url = 'http://185.220.101.4/auth/paypal/login.php';
        const res = analyzeUrlStructure(url);
        const passed = res.heuristic_checks.is_ip_address_host && res.risk_level === 'CRITICAL';
        return {
          passed,
          expected: 'IP Host: true, Risk: CRITICAL',
          actual: `IP Host: ${res.heuristic_checks.is_ip_address_host}, Risk: ${res.risk_level}`,
          details: 'Direct IP host lacking TLS with high-value brand credential path',
        };
      },
    },
    {
      id: 'TC-08',
      name: 'Subdomain Brand Masquerading',
      category: 'URL',
      description: 'Verifies deceptive subdomains (e.g. chase-bank.security-login-portal.xyz) trigger critical brand impersonation.',
      run: () => {
        const url = 'https://chase-bank.security-login-portal.xyz/verify-account';
        const res = analyzeUrlStructure(url);
        const passed = res.heuristic_checks.has_subdomain_deception && res.risk_level === 'CRITICAL';
        return {
          passed,
          expected: 'Subdomain Deception: true, Risk: CRITICAL',
          actual: `Subdomain Deception: ${res.heuristic_checks.has_subdomain_deception}, Risk: ${res.risk_level}`,
          details: 'Brand "chase" embedded inside unrelated .xyz domain',
        };
      },
    },
    {
      id: 'TC-09',
      name: 'IRS Robocall Spoofing & Coercion Protocol',
      category: 'Call',
      description: 'Verifies that calls impersonating federal agencies with arrest threats trigger severe spoofing risk.',
      run: () => {
        const res = analyzeCallRisk({
          phoneNumber: '+1 (800) 829-1040',
          claimedEntity: 'Internal Revenue Service (IRS)',
          callFrequency: 'repeated (>10)',
          notesOrTranscript: 'Automated robocall warning of imminent federal arrest warrant unless back taxes paid with gift cards.',
        });
        const passed = res.risk_level === 'CRITICAL' && res.spoofing_probability === 'Severe';
        return {
          passed,
          expected: 'Risk: CRITICAL, Spoofing: Severe',
          actual: `Risk: ${res.risk_level}, Spoofing: ${res.spoofing_probability}`,
          details: 'Flagged high-profile impersonation + law enforcement arrest coercion',
        };
      },
    },
    {
      id: 'TC-10',
      name: 'Ambiguous Message Probe Calibration',
      category: 'Message',
      description: 'Verifies that context-sparse unknown probe messages are classified as MEDIUM / UNKNOWN without false panic.',
      run: () => {
        const text = 'Hey! Are you still attending the discussion tonight at 7? Let me know if you need the updated address.';
        const res = runDeterministicHeuristicAnalysis(text, 'sms');
        const passed = res.risk_level === 'MEDIUM' && (res.category === 'unknown' || res.category === 'spam');
        return {
          passed,
          expected: 'Risk: MEDIUM, Category: unknown / spam',
          actual: `Risk: ${res.risk_level}, Category: ${res.category}`,
          details: 'Calibrated uncertainty assigned due to absence of overt malicious indicators',
        };
      },
    },
  ];

  const handleRunAllTests = () => {
    setIsRunning(true);
    setTestResults([]);

    const results: typeof testResults = [];
    let currentIdx = 0;

    const interval = setInterval(() => {
      if (currentIdx >= testSuite.length) {
        clearInterval(interval);
        setIsRunning(false);
        return;
      }

      const tc = testSuite[currentIdx];
      const start = performance.now();
      const outcome = tc.run();
      const end = performance.now();

      results.push({
        id: tc.id,
        name: tc.name,
        category: tc.category,
        description: tc.description,
        passed: outcome.passed,
        expected: outcome.expected,
        actual: outcome.actual,
        details: outcome.details,
        timeMs: Math.round((end - start) * 10) / 10,
      });

      setTestResults([...results]);
      currentIdx++;
    }, 120);
  };

  const passedCount = testResults.filter((r) => r.passed).length;
  const failedCount = testResults.filter((r) => !r.passed).length;

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            <CheckSquare className="w-4 h-4" />
            <span>Automated Verification Suite</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Engine Test Suite & Calibration Runner
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Execute 10 end-to-end automated unit tests validating risk classification, punycode parsing, OTP safety, and ambiguous calibrations.
          </p>
        </div>

        <button
          onClick={handleRunAllTests}
          disabled={isRunning}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-white shadow-lg hover:from-cyan-400 hover:to-blue-500 transition-all disabled:opacity-50 shrink-0"
        >
          {isRunning ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Executing Test Vectors...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>Run Complete Test Suite</span>
            </>
          )}
        </button>
      </div>

      {/* Test Execution Summary Box */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-[#0a0f1d] border border-slate-800">
          <span className="text-[10px] text-slate-500 block uppercase">Total Test Cases</span>
          <span className="text-lg font-bold text-white">{testSuite.length} Scenarios</span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0a0f1d] border border-slate-800">
          <span className="text-[10px] text-slate-500 block uppercase">Passed Assertions</span>
          <span className="text-lg font-bold text-emerald-400">{passedCount} Passed</span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0a0f1d] border border-slate-800">
          <span className="text-[10px] text-slate-500 block uppercase">Failed Assertions</span>
          <span className={`text-lg font-bold ${failedCount > 0 ? 'text-red-400' : 'text-slate-400'}`}>
            {failedCount} Failed
          </span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0a0f1d] border border-slate-800">
          <span className="text-[10px] text-slate-500 block uppercase">Suite Status</span>
          <span className="text-lg font-bold text-cyan-300">
            {testResults.length === 0 ? 'Ready' : testResults.length < testSuite.length ? 'Running' : failedCount === 0 ? '100% Passed' : 'Failures'}
          </span>
        </div>
      </div>

      {/* Tests Results List */}
      <div className="space-y-3">
        {testResults.length > 0 ? (
          testResults.map((tr) => (
            <div
              key={tr.id}
              className={`p-4 rounded-xl border transition-all ${
                tr.passed
                  ? 'bg-[#0a0f1d] border-slate-800'
                  : 'bg-red-950/30 border-red-800/50'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 mb-2 border-b border-slate-800/60 gap-2">
                <div className="flex items-center gap-2.5">
                  {tr.passed ? (
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                  )}
                  <span className="font-mono text-cyan-400 text-xs font-bold">{tr.id}</span>
                  <span className="text-xs font-bold text-white">{tr.name}</span>
                  <span className="text-[10px] bg-slate-900 text-slate-400 px-1.5 py-0.5 rounded border border-slate-800">
                    {tr.category}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-400 font-mono">
                  <span>{tr.timeMs}ms</span>
                  <span className={`font-bold ${tr.passed ? 'text-emerald-400' : 'text-red-400'}`}>
                    {tr.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-400 mb-2">{tr.description}</p>

              <div className="p-2.5 rounded-lg bg-slate-950 text-xs font-mono space-y-1 border border-slate-800/80">
                <div className="text-slate-400 text-[11px]">
                  <span className="text-slate-500">Expected: </span>
                  <span className="text-slate-300">{tr.expected}</span>
                </div>
                <div className="text-cyan-300 text-[11px]">
                  <span className="text-slate-500">Observed: </span>
                  <span>{tr.actual}</span>
                </div>
                <div className="text-slate-400 text-[11px] pt-0.5">
                  <span className="text-slate-500">Verification Note: </span>
                  <span>{tr.details}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 bg-[#0a0f1d] space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 text-slate-500 flex items-center justify-center mx-auto">
              <CheckSquare className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Verification Engine Ready</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                Click "Run Complete Test Suite" to benchmark 10 real-world fraud and phishing scenarios against the detection algorithms.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
