import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldLogo } from './ShieldLogo';
import { 
  X, 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  User, 
  CheckCircle, 
  AlertTriangle, 
  ShieldCheck, 
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  initialMode = 'login' 
}) => {
  const { login, register, demoSignIn } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Analyst' | 'Consumer' | 'Guardian'>('Consumer');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  if (!isOpen) return null;

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'Empty', color: 'bg-slate-700' };
    let score = 0;
    if (pass.length >= 8) score++;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++;
    if (/\d/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    if (score === 1) return { score: 1, label: 'Weak', color: 'bg-red-500' };
    if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
    if (score === 3) return { score: 3, label: 'Good', color: 'bg-blue-500' };
    return { score: 4, label: 'Strong', color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await login(email, password);
        if (res.success) {
          onClose();
        } else {
          setError(res.error || 'Login failed');
        }
      } else if (mode === 'register') {
        const res = await register(name, email, password, role);
        if (res.success) {
          onClose();
        } else {
          setError(res.error || 'Registration failed');
        }
      } else if (mode === 'forgot') {
        if (!email || !email.includes('@')) {
          setError('Please provide a valid registered email address');
          setLoading(false);
          return;
        }
        setForgotSubmitted(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (preset: 'analyst' | 'consumer' | 'guardian') => {
    demoSignIn(preset);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
      <div 
        className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-[#0b101e] shadow-2xl overflow-hidden p-6 sm:p-8"
        role="dialog"
        aria-modal="true"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <ShieldLogo size={44} withGlow={true} />
          <h2 className="mt-3 text-xl font-bold tracking-tight text-white">
            {mode === 'login' && 'Sign In to CAPTAIN AI'}
            {mode === 'register' && 'Create Your Guardian Account'}
            {mode === 'forgot' && 'Reset Account Credentials'}
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {mode === 'login' && 'Access AI-assisted risk insights across calls, SMS, and links'}
            {mode === 'register' && 'Configure custom threat protection preferences'}
            {mode === 'forgot' && 'Simulate recovery dispatch to your registered address'}
          </p>
        </div>

        {/* Demo Mode Notice */}
        <div className="mb-5 p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-800/40 text-[11px] text-cyan-200/90 flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-cyan-300">Development / Demo Environment:</span>{' '}
            Authentication operates in secure client session mode. Passwords are never stored in plaintext.
          </div>
        </div>

        {/* Forgot Password Confirmation Screen */}
        {mode === 'forgot' && forgotSubmitted ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Password Recovery Dispatched</h3>
              <p className="text-xs text-slate-400 mt-1">
                A password reset simulation token was sent to <span className="text-cyan-300 font-mono">{email}</span>.
              </p>
            </div>
            <button
              onClick={() => { setMode('login'); setForgotSubmitted(false); }}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white transition-all"
            >
              Return to Sign In
            </button>
          </div>
        ) : (
          <>
            {/* Quick Demo Sign-In Presets */}
            <div className="mb-5">
              <div className="text-[11px] text-slate-400 font-medium mb-2 flex items-center justify-between">
                <span>Or Explore Instantly (Preset Demo Roles):</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickDemo('consumer')}
                  className="p-2 rounded-lg border border-slate-800 bg-slate-900/60 hover:border-cyan-500/40 hover:bg-slate-800/80 text-[11px] text-slate-300 transition-all text-center group"
                >
                  <div className="font-semibold text-white group-hover:text-cyan-300">Consumer</div>
                  <div className="text-[9px] text-slate-500">Everyday user</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('analyst')}
                  className="p-2 rounded-lg border border-slate-800 bg-slate-900/60 hover:border-cyan-500/40 hover:bg-slate-800/80 text-[11px] text-slate-300 transition-all text-center group"
                >
                  <div className="font-semibold text-white group-hover:text-cyan-300">Analyst</div>
                  <div className="text-[9px] text-slate-500">SecOps admin</div>
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDemo('guardian')}
                  className="p-2 rounded-lg border border-slate-800 bg-slate-900/60 hover:border-cyan-500/40 hover:bg-slate-800/80 text-[11px] text-slate-300 transition-all text-center group"
                >
                  <div className="font-semibold text-white group-hover:text-cyan-300">Guardian</div>
                  <div className="text-[9px] text-slate-500">Senior care</div>
                </button>
              </div>
            </div>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800"></div>
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-[#0b101e] px-2 text-slate-500 font-semibold tracking-wider">
                  Custom Credentials
                </span>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <div className="p-2.5 rounded-lg bg-red-950/50 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1" htmlFor="auth-name">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                      <input
                        id="auth-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Alex Mercer"
                        className="w-full pl-9 pr-3 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1" htmlFor="auth-role">
                      User Profile Role
                    </label>
                    <select
                      id="auth-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value as any)}
                      className="w-full px-3 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-cyan-500 transition-colors"
                    >
                      <option value="Consumer">Everyday Consumer (Balanced Protection)</option>
                      <option value="Analyst">Security Analyst (Deep Inspection & Indicators)</option>
                      <option value="Guardian">Family Guardian (Strict Caution & Alerts)</option>
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1" htmlFor="auth-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full pl-9 pr-3 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
              </div>

              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium text-slate-300" htmlFor="auth-password">
                      Password
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setMode('forgot')}
                        className="text-[11px] text-cyan-400 hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full pl-9 pr-10 py-2 bg-slate-900/90 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password strength meter for registration */}
                  {mode === 'register' && password.length > 0 && (
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-slate-400">Password strength:</span>
                        <span className={`font-semibold ${strength.score >= 3 ? 'text-emerald-400' : strength.score === 2 ? 'text-amber-400' : 'text-red-400'}`}>
                          {strength.label}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                        {[1, 2, 3, 4].map((step) => (
                          <div
                            key={step}
                            className={`h-full ${step <= strength.score ? strength.color : 'bg-transparent'}`}
                          />
                        ))}
                      </div>
                      <p className="text-[10px] text-slate-500">
                        Use 8+ characters with mixed case, numbers, and symbols.
                      </p>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 mt-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg hover:from-cyan-400 hover:to-blue-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>
                      {mode === 'login' && 'Sign In to Dashboard'}
                      {mode === 'register' && 'Create Account'}
                      {mode === 'forgot' && 'Send Reset Instructions'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </form>

            {/* Bottom Toggle */}
            <div className="mt-5 text-center text-xs text-slate-400 border-t border-slate-800/80 pt-4">
              {mode === 'login' ? (
                <div>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setMode('register'); setError(null); }}
                    className="text-cyan-400 hover:underline font-semibold"
                  >
                    Register now
                  </button>
                </div>
              ) : (
                <div>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => { setMode('login'); setError(null); }}
                    className="text-cyan-400 hover:underline font-semibold"
                  >
                    Sign in here
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
