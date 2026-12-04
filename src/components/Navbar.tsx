import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useApp, AppTab } from '../context/AppContext';
import { ShieldLogo } from './ShieldLogo';
import { 
  Bell, 
  Menu, 
  X, 
  ShieldCheck, 
  MessageSquare, 
  Globe, 
  PhoneCall, 
  History, 
  Sliders, 
  Smartphone, 
  Database, 
  CheckSquare, 
  LogOut, 
  RefreshCw, 
  User, 
  AlertCircle,
  ExternalLink,
  ChevronDown,
  Mail,
  Shield
} from 'lucide-react';

interface NavbarProps {
  onOpenAuth: () => void;
  showLandingPage: boolean;
  setShowLandingPage: (show: boolean) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onOpenAuth, 
  showLandingPage, 
  setShowLandingPage 
}) => {
  const { user, isAuthenticated, logout, demoSignIn } = useAuth();
  const { 
    activeTab, 
    setActiveTab, 
    alerts, 
    markAlertRead, 
    resetToDemoData, 
    metrics 
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const alertsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadAlerts = alerts.filter(a => !a.read);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (alertsRef.current && !alertsRef.current.contains(event.target as Node)) {
        setAlertsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: AppTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: ShieldCheck },
    { id: 'message-analyzer', label: 'Phishing Analyzer', icon: MessageSquare },
    { id: 'email-integration', label: 'Email Gateway', icon: Mail },
    { id: 'protected-accounts', label: 'Protected Accounts', icon: Shield },
    { id: 'link-checker', label: 'Link Checker', icon: Globe },
    { id: 'call-risk', label: 'Call Risk', icon: PhoneCall },
    { id: 'alerts', label: 'Live Alerts', icon: Bell },
    { id: 'history', label: 'History & Reports', icon: History },
    { id: 'integrations', label: 'Integrations', icon: Smartphone },
    { id: 'backend-contract', label: 'Spring Boot API', icon: Database },
    { id: 'test-runner', label: 'Test Suite', icon: CheckSquare },
    { id: 'settings', label: 'Settings', icon: Sliders },
  ];

  const handleTabClick = (tab: AppTab) => {
    setShowLandingPage(false);
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-md">
      {/* Top Banner: Transparency & Status */}
      <div className="bg-gradient-to-r from-sky-950/60 via-cyan-950/40 to-slate-950/60 border-b border-cyan-950/50 px-4 py-1.5 text-xs text-slate-400 flex items-center justify-between">
        <div className="flex items-center gap-2 overflow-hidden text-ellipsis whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5 text-cyan-400 font-medium shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
            CAPTAIN Core Engine Active
          </span>
          <span className="hidden sm:inline text-slate-500">·</span>
          <span className="hidden sm:inline text-slate-400">
            Deterministic Heuristics + Gemini 3.8 Server-Proxy Ready
          </span>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <span className="text-[11px] bg-slate-800 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800/40">
            DEMO MODE · SIMULATED THREAT DATA
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setShowLandingPage(true)}>
            <ShieldLogo size={36} withGlow={true} />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-lg font-extrabold tracking-wider bg-gradient-to-r from-white via-cyan-100 to-sky-300 bg-clip-text text-transparent">
                  CAPTAIN AI
                </span>
                <span className="text-[10px] font-semibold text-cyan-400 border border-cyan-500/30 rounded px-1.5 py-0.2 bg-cyan-950/40">
                  GUARDIAN
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block tracking-tight">
                Your Digital Guardian. Every Email. Every Alert. Every Account.
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          {!showLandingPage && isAuthenticated ? (
            <nav className="hidden lg:flex items-center gap-1 overflow-x-auto py-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const isAlerts = item.id === 'alerts';
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabClick(item.id)}
                    className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                    {isAlerts && unreadAlerts.length > 0 && (
                      <span className="ml-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                        {unreadAlerts.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          ) : (
            <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
              <a 
                href="#features" 
                className="hover:text-cyan-400 transition-colors"
                onClick={(e) => { e.preventDefault(); setShowLandingPage(true); document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }); }}
              >
                Capabilities
              </a>
              <a 
                href="#how-it-works" 
                className="hover:text-cyan-400 transition-colors"
                onClick={(e) => { e.preventDefault(); setShowLandingPage(true); document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' }); }}
              >
                How It Works
              </a>
              <a 
                href="#detection-engine" 
                className="hover:text-cyan-400 transition-colors"
                onClick={(e) => { e.preventDefault(); setShowLandingPage(true); document.getElementById('detection-engine')?.scrollIntoView({ behavior: 'smooth' }); }}
              >
                Detection Engine
              </a>
              <a 
                href="#privacy" 
                className="hover:text-cyan-400 transition-colors"
                onClick={(e) => { e.preventDefault(); setShowLandingPage(true); document.getElementById('privacy')?.scrollIntoView({ behavior: 'smooth' }); }}
              >
                Platform Privacy
              </a>
              <a 
                href="#faq" 
                className="hover:text-cyan-400 transition-colors"
                onClick={(e) => { e.preventDefault(); setShowLandingPage(true); document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }); }}
              >
                FAQ
              </a>
            </nav>
          )}

          {/* Right Header Controls */}
          <div className="flex items-center gap-2.5">
            {/* Quick Demo Data Reset */}
            <button
              onClick={resetToDemoData}
              title="Reset Sample Threat Records"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:text-white transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
              <span>Load Threat Data</span>
            </button>

            {/* Alerts Dropdown Bell */}
            <div className="relative" ref={alertsRef}>
              <button
                onClick={() => setAlertsOpen(!alertsOpen)}
                className="relative p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                aria-label="View security alerts"
              >
                <Bell className="w-4 h-4" />
                {unreadAlerts.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 animate-ping" />
                )}
                {unreadAlerts.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
                )}
              </button>

              {/* Alerts Dropdown Panel */}
              {alertsOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-800 bg-[#0c1222] shadow-2xl z-50 p-3">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-200">Security Alerts</span>
                      <span className="text-[10px] bg-red-950 text-red-300 px-1.5 py-0.5 rounded border border-red-800/50">
                        {unreadAlerts.length} Unread
                      </span>
                    </div>
                    <button
                      onClick={() => handleTabClick('alerts')}
                      className="text-xs text-cyan-400 hover:underline flex items-center gap-1"
                    >
                      View All Feed
                    </button>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {alerts.slice(0, 4).map((alert) => (
                      <div
                        key={alert.id}
                        onClick={() => { markAlertRead(alert.id); handleTabClick('alerts'); }}
                        className={`p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                          alert.read
                            ? 'bg-slate-900/40 border-slate-800/80 text-slate-400'
                            : 'bg-slate-900 border-red-500/30 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className={`font-semibold ${alert.threat_severity === 'CRITICAL' ? 'text-red-400' : 'text-amber-400'}`}>
                            {alert.threat_severity} · {alert.source_provider}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="line-clamp-2 text-slate-300 mb-1">{alert.short_explanation}</p>
                        <span className="text-[10px] text-cyan-400 flex items-center gap-1">
                          Action: {alert.recommended_action}
                        </span>
                      </div>
                    ))}
                    {alerts.length === 0 && (
                      <div className="p-4 text-center text-xs text-slate-500">
                        No alerts recorded. System is clear.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Landing page vs Console Toggle */}
            {showLandingPage ? (
              <button
                onClick={() => {
                  setShowLandingPage(false);
                  setActiveTab('dashboard');
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md hover:from-cyan-400 hover:to-blue-500 transition-all"
              >
                <span>Launch Console</span>
              </button>
            ) : (
              <button
                onClick={() => setShowLandingPage(true)}
                className="hidden sm:flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
                title="View Product Landing Page"
              >
                <span>Product Home</span>
              </button>
            )}

            {/* Profile Dropdown or Sign In */}
            {isAuthenticated && user ? (
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-lg border border-slate-800 bg-slate-900/80 hover:border-slate-700 transition-all text-left"
                >
                  <div className="w-6 h-6 rounded-full bg-cyan-600 flex items-center justify-center text-[11px] font-bold text-white">
                    {user.avatar_seed}
                  </div>
                  <div className="hidden sm:block text-left">
                    <div className="text-xs font-medium text-slate-200 leading-none">{user.name}</div>
                    <div className="text-[10px] text-cyan-400 leading-tight">{user.role}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-0.5" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-800 bg-[#0c1222] shadow-2xl z-50 p-2">
                    <div className="px-3 py-2 border-b border-slate-800">
                      <div className="text-xs font-semibold text-slate-200">{user.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                      <div className="mt-1 text-[10px] text-cyan-400 font-mono">Role: {user.role}</div>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => { handleTabClick('settings'); setProfileOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-slate-800 hover:text-white"
                      >
                        <Sliders className="w-3.5 h-3.5 text-slate-400" />
                        <span>Security Settings</span>
                      </button>

                      {/* Quick demo profile switchers */}
                      <div className="px-3 py-1 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                        Switch Demo Role
                      </div>
                      <button
                        onClick={() => { demoSignIn('analyst'); setProfileOpen(false); }}
                        className="w-full flex items-center justify-between px-3 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white rounded"
                      >
                        <span>SecOps Analyst</span>
                        {user.role === 'Analyst' && <span className="text-cyan-400 text-[10px]">✓</span>}
                      </button>
                      <button
                        onClick={() => { demoSignIn('consumer'); setProfileOpen(false); }}
                        className="w-full flex items-center justify-between px-3 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white rounded"
                      >
                        <span>Everyday Consumer</span>
                        {user.role === 'Consumer' && <span className="text-cyan-400 text-[10px]">✓</span>}
                      </button>
                      <button
                        onClick={() => { demoSignIn('guardian'); setProfileOpen(false); }}
                        className="w-full flex items-center justify-between px-3 py-1 text-xs text-slate-400 hover:bg-slate-800 hover:text-white rounded"
                      >
                        <span>Family Guardian</span>
                        {user.role === 'Guardian' && <span className="text-cyan-400 text-[10px]">✓</span>}
                      </button>
                    </div>

                    <div className="pt-1 border-t border-slate-800">
                      <button
                        onClick={() => { logout(); setProfileOpen(false); setShowLandingPage(true); }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-red-400 hover:bg-red-950/40"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out Session</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onOpenAuth}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 border border-slate-700 bg-slate-800/80 hover:bg-slate-800 hover:border-slate-600 transition-all"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In / Demo</span>
              </button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
              aria-label="Open mobile menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-800 bg-[#0a0f1d] px-4 pt-2 pb-4 space-y-1">
          {!showLandingPage && isAuthenticated ? (
            <div className="grid grid-cols-2 gap-1 py-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabClick(item.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                      isActive
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-cyan-400" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-2 py-2 text-sm text-slate-300">
              <button
                onClick={() => { setShowLandingPage(false); setActiveTab('dashboard'); setMobileMenuOpen(false); }}
                className="w-full text-left px-3 py-2 rounded-lg bg-cyan-600/20 text-cyan-300 font-semibold border border-cyan-500/30"
              >
                Open Dashboard Console
              </button>
              <a 
                href="#features" 
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800"
              >
                Capabilities
              </a>
              <a 
                href="#how-it-works" 
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800"
              >
                How It Works
              </a>
              <a 
                href="#privacy" 
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded-lg hover:bg-slate-800"
              >
                Platform Privacy
              </a>
            </div>
          )}

          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <button
              onClick={() => { resetToDemoData(); setMobileMenuOpen(false); }}
              className="text-xs text-cyan-400 flex items-center gap-1.5 py-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Load Threat Data</span>
            </button>
            <button
              onClick={() => { setShowLandingPage(!showLandingPage); setMobileMenuOpen(false); }}
              className="text-xs text-slate-400 hover:text-white"
            >
              {showLandingPage ? 'Go to Console' : 'View Landing Page'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
