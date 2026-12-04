import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './components/LandingPage';
import { DashboardView } from './components/DashboardView';
import { MessageAnalyzerView } from './components/MessageAnalyzerView';
import { LinkCheckerView } from './components/LinkCheckerView';
import { CallAnalyzerView } from './components/CallAnalyzerView';
import { AlertsView } from './components/AlertsView';
import { HistoryView } from './components/HistoryView';
import { IntegrationsView } from './components/IntegrationsView';
import { EmailIntegrationView } from './components/EmailIntegrationView';
import { ProtectedAccountsView } from './components/ProtectedAccountsView';
import { BackendContractView } from './components/BackendContractView';
import { TestRunnerView } from './components/TestRunnerView';
import { SettingsView } from './components/SettingsView';
import { AuthModal } from './components/AuthModal';
import { OnboardingModal } from './components/OnboardingModal';
import { RecordDetailModal } from './components/RecordDetailModal';
import { ToastContainer } from './components/ToastContainer';
import { AnalysisRecord } from './types';

function MainApp() {
  const { user, isAuthenticated } = useAuth();
  const { activeTab, setActiveTab } = useApp();

  const [showLandingPage, setShowLandingPage] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [selectedRecord, setSelectedRecord] = useState<AnalysisRecord | null>(null);

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/20 selection:text-cyan-300">
      {/* Global Navigation Header */}
      <Navbar
        onOpenAuth={() => setAuthModalOpen(true)}
        showLandingPage={showLandingPage}
        setShowLandingPage={setShowLandingPage}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {showLandingPage ? (
          <LandingPage
            onLaunchConsole={() => {
              setShowLandingPage(false);
              setActiveTab('dashboard');
            }}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {activeTab === 'dashboard' && (
              <DashboardView
                onNavigate={(tab) => setActiveTab(tab)}
                onSelectRecordForDetail={(rec) => setSelectedRecord(rec)}
              />
            )}
            {activeTab === 'message-analyzer' && <MessageAnalyzerView />}
            {activeTab === 'email-integration' && <EmailIntegrationView />}
            {activeTab === 'protected-accounts' && <ProtectedAccountsView />}
            {activeTab === 'link-checker' && <LinkCheckerView />}
            {activeTab === 'call-risk' && <CallAnalyzerView />}
            {activeTab === 'alerts' && <AlertsView />}
            {activeTab === 'history' && (
              <HistoryView onSelectRecord={(rec) => setSelectedRecord(rec)} />
            )}
            {activeTab === 'integrations' && <IntegrationsView />}
            {activeTab === 'backend-contract' && <BackendContractView />}
            {activeTab === 'test-runner' && <TestRunnerView />}
            {activeTab === 'settings' && <SettingsView />}
          </div>
        )}
      </main>

      {/* Footer in console mode */}
      {!showLandingPage && (
        <footer className="border-t border-slate-900 bg-[#050811] py-4 px-4 sm:px-8 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-400">CAPTAIN AI</span>
            <span>· Your Digital Guardian. Every Call. Every Message.</span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-slate-400">
            <span>Deterministic Heuristic Engine Active</span>
            <span>·</span>
            <span>Calibrated Risk Scoring</span>
            <span>·</span>
            <button
              onClick={() => setShowLandingPage(true)}
              className="text-cyan-400 hover:underline"
            >
              Product Landing
            </button>
          </div>
        </footer>
      )}

      {/* Modals & Floating Notifications */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />

      <OnboardingModal />

      <RecordDetailModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <MainApp />
      </AppProvider>
    </AuthProvider>
  );
}
