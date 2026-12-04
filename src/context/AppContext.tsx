import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { 
  AnalysisRecord, 
  AlertEvent, 
  RiskLevel, 
  ProtectedAccount, 
  ConnectedEmailProvider,
  NotificationSettings,
  NotificationDispatchLog,
  NotificationChannel
} from '../types';
import { 
  INITIAL_SAMPLE_RECORDS, 
  INITIAL_SAMPLE_ALERTS, 
  INITIAL_PROTECTED_ACCOUNTS, 
  INITIAL_CONNECTED_EMAIL_PROVIDERS 
} from '../services/sampleData';
import { executeRealNotificationDispatch } from '../services/notificationService';

export type AppTab = 
  | 'dashboard' 
  | 'message-analyzer' 
  | 'link-checker' 
  | 'call-risk' 
  | 'alerts' 
  | 'email-integration' 
  | 'protected-accounts' 
  | 'history' 
  | 'integrations' 
  | 'backend-contract' 
  | 'test-runner' 
  | 'settings';

interface ToastState {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

interface AppContextType {
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  records: AnalysisRecord[];
  alerts: AlertEvent[];
  protectedAccounts: ProtectedAccount[];
  emailProviders: ConnectedEmailProvider[];
  muteNonCritical: boolean;
  setMuteNonCritical: (mute: boolean) => void;
  toasts: ToastState[];
  showToast: (message: string, type?: ToastState['type']) => void;
  removeToast: (id: string) => void;
  addRecord: (record: AnalysisRecord) => void;
  deleteRecord: (id: string) => void;
  clearAllRecords: () => void;
  resetToDemoData: () => void;
  markAlertRead: (id: string) => void;
  dismissAlert: (id: string) => void;
  markAllAlertsRead: () => void;
  addProtectedAccount: (account: Omit<ProtectedAccount, 'id' | 'added_at'>) => void;
  deleteProtectedAccount: (id: string) => void;
  connectEmailProvider: (provider: 'gmail' | 'microsoft', email: string) => void;
  disconnectEmailProvider: (provider: 'gmail' | 'microsoft') => void;
  scanConnectedEmail: (provider: 'gmail' | 'microsoft') => void;
  exportCsv: () => void;
  notificationSettings: NotificationSettings;
  updateNotificationSettings: (updates: Partial<NotificationSettings>) => void;
  notificationLogs: NotificationDispatchLog[];
  clearNotificationLogs: () => void;
  dispatchAlertNotification: (
    alert: AlertEvent,
    options?: {
      email?: string;
      phone?: string;
      channels?: NotificationChannel[];
      launchDirectClientActions?: boolean;
    }
  ) => Promise<NotificationDispatchLog>;
  metrics: {
    totalAnalyzed: number;
    suspiciousCount: number;
    criticalCount: number;
    needsReviewCount: number;
    connectedAccountsCount: number;
    riskDistribution: Record<RiskLevel, number>;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');

  const [records, setRecords] = useState<AnalysisRecord[]>(() => {
    try {
      const stored = localStorage.getItem('captain_ai_records');
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_SAMPLE_RECORDS;
  });

  const [alerts, setAlerts] = useState<AlertEvent[]>(() => {
    try {
      const stored = localStorage.getItem('captain_ai_alerts');
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_SAMPLE_ALERTS;
  });

  const [protectedAccounts, setProtectedAccounts] = useState<ProtectedAccount[]>(() => {
    try {
      const stored = localStorage.getItem('captain_ai_protected_accounts');
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_PROTECTED_ACCOUNTS;
  });

  const [emailProviders, setEmailProviders] = useState<ConnectedEmailProvider[]>(() => {
    try {
      const stored = localStorage.getItem('captain_ai_email_providers');
      if (stored) return JSON.parse(stored);
    } catch {}
    return INITIAL_CONNECTED_EMAIL_PROVIDERS;
  });

  const [muteNonCritical, setMuteNonCritical] = useState<boolean>(() => {
    return localStorage.getItem('captain_ai_mute_alerts') === 'true';
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(() => {
    try {
      const stored = localStorage.getItem('captain_ai_notification_settings');
      if (stored) return JSON.parse(stored);
    } catch {}
    return {
      recipient_email: 'ironman20317@gmail.com',
      recipient_phone: '+1 (555) 014-9921',
      auto_dispatch_on_high_threat: true,
      channels: {
        email: true,
        sms: true,
        whatsapp: false,
        push: true,
        audio: true,
      },
      custom_webhook_url: '',
    };
  });

  const [notificationLogs, setNotificationLogs] = useState<NotificationDispatchLog[]>(() => {
    try {
      const stored = localStorage.getItem('captain_ai_notification_logs');
      if (stored) return JSON.parse(stored);
    } catch {}
    return [];
  });

  const [toasts, setToasts] = useState<ToastState[]>([]);

  useEffect(() => {
    localStorage.setItem('captain_ai_records', JSON.stringify(records));
  }, [records]);

  useEffect(() => {
    localStorage.setItem('captain_ai_alerts', JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem('captain_ai_protected_accounts', JSON.stringify(protectedAccounts));
  }, [protectedAccounts]);

  useEffect(() => {
    localStorage.setItem('captain_ai_email_providers', JSON.stringify(emailProviders));
  }, [emailProviders]);

  useEffect(() => {
    localStorage.setItem('captain_ai_mute_alerts', String(muteNonCritical));
  }, [muteNonCritical]);

  useEffect(() => {
    localStorage.setItem('captain_ai_notification_settings', JSON.stringify(notificationSettings));
  }, [notificationSettings]);

  useEffect(() => {
    localStorage.setItem('captain_ai_notification_logs', JSON.stringify(notificationLogs));
  }, [notificationLogs]);

  const updateNotificationSettings = (updates: Partial<NotificationSettings>) => {
    setNotificationSettings((prev) => ({
      ...prev,
      ...updates,
      channels: {
        ...prev.channels,
        ...(updates.channels || {}),
      },
    }));
    showToast('Notification preferences updated', 'success');
  };

  const clearNotificationLogs = () => {
    setNotificationLogs([]);
    showToast('Notification dispatch logs cleared', 'info');
  };

  const dispatchAlertNotification = async (
    alert: AlertEvent,
    options?: {
      email?: string;
      phone?: string;
      channels?: NotificationChannel[];
      launchDirectClientActions?: boolean;
    }
  ): Promise<NotificationDispatchLog> => {
    const targetEmail = options?.email !== undefined ? options.email : notificationSettings.recipient_email;
    const targetPhone = options?.phone !== undefined ? options.phone : notificationSettings.recipient_phone;

    let selectedChannels: NotificationChannel[] = options?.channels || [];
    if (!options?.channels) {
      const active: NotificationChannel[] = [];
      if (notificationSettings.channels.email) active.push('email');
      if (notificationSettings.channels.sms) active.push('sms');
      if (notificationSettings.channels.whatsapp) active.push('whatsapp');
      if (notificationSettings.channels.push) active.push('push');
      selectedChannels = active;
    }

    try {
      const log = await executeRealNotificationDispatch({
        alert,
        recipientEmail: targetEmail,
        recipientPhone: targetPhone,
        channels: selectedChannels,
        customWebhookUrl: notificationSettings.custom_webhook_url,
        launchDirectClientActions: options?.launchDirectClientActions ?? true,
      });

      setNotificationLogs((prev) => [log, ...prev]);

      showToast(
        `Dispatched real alert to ${targetEmail || targetPhone}`,
        'success'
      );

      return log;
    } catch (err: any) {
      showToast('Notification dispatch error: ' + (err?.message || 'Failed'), 'error');
      throw err;
    }
  };

  const showToast = (message: string, type: ToastState['type'] = 'info') => {
    const id = 'toast-' + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addRecord = (record: AnalysisRecord) => {
    setRecords((prev) => [record, ...prev]);

    // Create an alert event if risk is elevated
    if (record.risk_level === 'CRITICAL' || record.risk_level === 'HIGH') {
      const alert: AlertEvent = {
        id: 'alt-' + Math.random().toString(36).substring(2, 9),
        title: `${record.risk_level} Risk ${record.source_type.toUpperCase()} Intercepted`,
        threat_severity: record.risk_level,
        category: record.category,
        source_provider: record.source_identifier || 'Direct Input',
        timestamp: record.timestamp,
        short_explanation: record.explanation,
        evidence_summary: record.observed_evidence.slice(0, 3),
        recommended_action: record.recommended_actions[0] || 'Review details',
        recommended_actions_list: record.recommended_actions,
        read: false,
        dismissed: false,
        is_demo: record.is_demo,
        associated_record_id: record.id,
      };
      setAlerts((prev) => [alert, ...prev]);

      if (!muteNonCritical || record.risk_level === 'CRITICAL') {
        showToast(
          `Alert: ${record.risk_level} risk identified in ${record.source_type.toUpperCase()}`,
          record.risk_level === 'CRITICAL' ? 'error' : 'warning'
        );
      }

      // Automatically dispatch real notification if configured
      if (notificationSettings.auto_dispatch_on_high_threat) {
        dispatchAlertNotification(alert, { launchDirectClientActions: false }).catch(() => {});
      }
    } else {
      showToast('Analysis completed successfully', 'success');
    }
  };

  const deleteRecord = (id: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== id));
    showToast('Record removed from audit trail', 'info');
  };

  const clearAllRecords = () => {
    setRecords([]);
    setAlerts([]);
    showToast('All scan history and alerts cleared', 'info');
  };

  const resetToDemoData = () => {
    setRecords(INITIAL_SAMPLE_RECORDS);
    setAlerts(INITIAL_SAMPLE_ALERTS);
    setProtectedAccounts(INITIAL_PROTECTED_ACCOUNTS);
    setEmailProviders(INITIAL_CONNECTED_EMAIL_PROVIDERS);
    showToast('Loaded calibrated sample threat records and accounts', 'success');
  };

  const markAlertRead = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  };

  const dismissAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, dismissed: true } : a)));
    showToast('Alert dismissed', 'info');
  };

  const markAllAlertsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })));
    showToast('All alerts marked as read', 'info');
  };

  const addProtectedAccount = (account: Omit<ProtectedAccount, 'id' | 'added_at'>) => {
    const newAcc: ProtectedAccount = {
      ...account,
      id: 'acc-' + Math.random().toString(36).substring(2, 9),
      added_at: new Date().toISOString(),
    };
    setProtectedAccounts((prev) => [...prev, newAcc]);
    showToast(`Protected account "${account.label}" registered`, 'success');
  };

  const deleteProtectedAccount = (id: string) => {
    setProtectedAccounts((prev) => prev.filter((a) => a.id !== id));
    showToast('Protected account reference removed', 'info');
  };

  const connectEmailProvider = (provider: 'gmail' | 'microsoft', email: string) => {
    setEmailProviders((prev) =>
      prev.map((p) =>
        p.provider === provider
          ? {
              ...p,
              account_email: email,
              status: 'Connected',
              connected_at: new Date().toISOString(),
              last_scanned_at: new Date().toISOString(),
              recent_threats_flagged: 1,
            }
          : p
      )
    );
    showToast(`${provider === 'gmail' ? 'Google Workspace / Gmail' : 'Microsoft Graph'} connected via read-only OAuth`, 'success');
  };

  const disconnectEmailProvider = (provider: 'gmail' | 'microsoft') => {
    setEmailProviders((prev) =>
      prev.map((p) =>
        p.provider === provider
          ? {
              ...p,
              status: 'Not Connected',
              connected_at: undefined,
              last_scanned_at: undefined,
              recent_threats_flagged: 0,
            }
          : p
      )
    );
    showToast(`OAuth authorization revoked for ${provider === 'gmail' ? 'Gmail' : 'Microsoft'}`, 'info');
  };

  const scanConnectedEmail = (provider: 'gmail' | 'microsoft') => {
    const prov = emailProviders.find((p) => p.provider === provider);
    if (!prov || prov.status !== 'Connected') {
      showToast('Provider not connected. Please authorize first.', 'warning');
      return;
    }

    setEmailProviders((prev) =>
      prev.map((p) =>
        p.provider === provider
          ? {
              ...p,
              last_scanned_at: new Date().toISOString(),
              recent_threats_flagged: p.recent_threats_flagged + 1,
            }
          : p
      )
    );

    // Simulate scanning and finding an email
    const simulatedRecord: AnalysisRecord = {
      id: 'scan-eml-' + Math.random().toString(36).substring(2, 9),
      category: 'phishing',
      risk_level: 'HIGH',
      confidence: 0.91,
      confidence_label: 'High confidence (authorized email scan)',
      sender_name: 'Geek Squad Billing Dept',
      sender_address: 'support@geek-squad-renewals.xyz',
      reply_to: 'refund-desk@geek-squad-renewals.xyz',
      subject: 'Invoice #INV-4921: $499.00 Auto-Debited from your account',
      observed_evidence: [
        'Sender domain is "geek-squad-renewals.xyz" (unauthorized third-party TLD).',
        'Simulated auto-renewal charge lure ($499.00) designed to prompt immediate panicked call.',
        'Directs user to call fake call center toll-free number.',
      ],
      model_inferences: [
        'Classic refund scam email seeking to install remote desktop trojans.',
      ],
      suspicious_phrases: [
        'support@geek-squad-renewals.xyz',
        'Auto-Debited $499.00',
        'Call +1-800-555-0144 to cancel'
      ],
      explanation: 'Authorized email scan identified a fake billing renewal phishing email attempting to elicit a call to a rogue call center.',
      recommended_actions: [
        'Do not call the phone number inside the email.',
        'Report this email as phishing directly in Gmail/Outlook.',
        'Verify your real bank statement to confirm no real charge occurred.',
      ],
      limitations: [
        'Analysis based on read-only email metadata inspected via authorized OAuth endpoint.',
      ],
      timestamp: new Date().toISOString(),
      source_type: 'email',
      source_identifier: prov.account_email,
      input_snippet: 'Subject: Invoice #INV-4921: $499.00 Auto-Debited. Call +1-800-555-0144 within 24 hours to cancel.',
      engine_used: 'deterministic-heuristics',
      is_demo: true,
      notes: '[DEMO RECORD] Scan result from authorized email integration',
    };

    addRecord(simulatedRecord);
    showToast(`Scan complete for ${prov.account_email}: 1 new high-risk item intercepted`, 'warning');
  };

  const exportCsv = () => {
    if (records.length === 0) {
      showToast('No records to export', 'warning');
      return;
    }

    const headers = [
      'ID',
      'Timestamp',
      'Source',
      'Identifier',
      'Subject/Name',
      'Risk Level',
      'Category',
      'Confidence',
      'Is Demo',
      'Snippet',
      'Observed Evidence',
      'Explanation'
    ];

    const escapeCsv = (str: string) => `"${str.replace(/"/g, '""')}"`;

    const rows = records.map((r) => [
      r.id,
      r.timestamp,
      r.source_type,
      r.source_identifier || 'N/A',
      escapeCsv(r.subject || r.sender_name || 'N/A'),
      r.risk_level,
      r.category,
      `${Math.round(r.confidence * 100)}%`,
      r.is_demo ? 'YES' : 'NO',
      escapeCsv(r.input_snippet),
      escapeCsv(r.observed_evidence.join('; ')),
      escapeCsv(r.explanation),
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `captain-ai-security-audit-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Security audit report downloaded as CSV', 'success');
  };

  const metrics = useMemo(() => {
    const total = records.length;
    let suspicious = 0;
    let critical = 0;
    let needsReview = 0;
    const distribution: Record<RiskLevel, number> = {
      CRITICAL: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
      UNKNOWN: 0,
    };

    for (const r of records) {
      distribution[r.risk_level] = (distribution[r.risk_level] || 0) + 1;
      if (r.risk_level === 'CRITICAL') {
        critical++;
        suspicious++;
      } else if (r.risk_level === 'HIGH') {
        suspicious++;
      } else if (r.risk_level === 'MEDIUM' || r.risk_level === 'UNKNOWN' || r.category === 'unknown') {
        needsReview++;
      }
    }

    const connectedCount = emailProviders.filter((p) => p.status === 'Connected').length;

    return {
      totalAnalyzed: total,
      suspiciousCount: suspicious,
      criticalCount: critical,
      needsReviewCount: needsReview,
      connectedAccountsCount: connectedCount,
      riskDistribution: distribution,
    };
  }, [records, emailProviders]);

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        records,
        alerts,
        protectedAccounts,
        emailProviders,
        muteNonCritical,
        setMuteNonCritical,
        toasts,
        showToast,
        removeToast,
        addRecord,
        deleteRecord,
        clearAllRecords,
        resetToDemoData,
        markAlertRead,
        dismissAlert,
        markAllAlertsRead,
        addProtectedAccount,
        deleteProtectedAccount,
        connectEmailProvider,
        disconnectEmailProvider,
        scanConnectedEmail,
        exportCsv,
        notificationSettings,
        updateNotificationSettings,
        notificationLogs,
        clearNotificationLogs,
        dispatchAlertNotification,
        metrics,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
