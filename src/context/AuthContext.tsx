import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isDemoSession: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string, role?: UserProfile['role']) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  demoSignIn: (preset: 'analyst' | 'consumer' | 'guardian') => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updateConsent: (updates: Partial<UserProfile['consent']>) => void;
  completeOnboarding: () => void;
  deleteAccount: () => void;
}

const DEFAULT_USERS: Record<'analyst' | 'consumer' | 'guardian', UserProfile> = {
  analyst: {
    id: 'usr-analyst-01',
    name: 'Alex Vance',
    email: 'alex.vance@security.guard',
    role: 'Analyst',
    avatar_seed: 'AV',
    phone_number: '+1 (555) 912-3840',
    phone_verified: true,
    preferred_alert_channels: ['in_app', 'email', 'push'],
    preferred_language: 'en',
    analysis_sensitivity: 'strict',
    local_only_processing: false,
    anonymize_identifiers: true,
    save_history: true,
    data_retention_days: 30,
    onboarding_completed: true,
    consent: {
      external_ai_processing: true,
      email_metadata_scanning: true,
      alert_notifications: true,
      telephony_screening: true,
      last_updated: new Date().toISOString(),
    },
  },
  consumer: {
    id: 'usr-consumer-02',
    name: 'Sarah Chen',
    email: 'sarah.chen@consumer.org',
    role: 'Consumer',
    avatar_seed: 'SC',
    phone_number: '+1 (555) 014-9921',
    phone_verified: true,
    preferred_alert_channels: ['in_app', 'email'],
    preferred_language: 'en',
    analysis_sensitivity: 'balanced',
    local_only_processing: false,
    anonymize_identifiers: true,
    save_history: true,
    data_retention_days: 30,
    onboarding_completed: true,
    consent: {
      external_ai_processing: true,
      email_metadata_scanning: true,
      alert_notifications: true,
      telephony_screening: false,
      last_updated: new Date().toISOString(),
    },
  },
  guardian: {
    id: 'usr-guardian-03',
    name: 'David Miller',
    email: 'david.miller@family.net',
    role: 'Guardian',
    avatar_seed: 'DM',
    phone_number: '+1 (555) 302-8819',
    phone_verified: false,
    preferred_alert_channels: ['in_app', 'email'],
    preferred_language: 'en',
    analysis_sensitivity: 'conservative',
    local_only_processing: true,
    anonymize_identifiers: true,
    save_history: true,
    data_retention_days: 7,
    onboarding_completed: true,
    consent: {
      external_ai_processing: false,
      email_metadata_scanning: false,
      alert_notifications: true,
      telephony_screening: true,
      last_updated: new Date().toISOString(),
    },
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const stored = localStorage.getItem('captain_ai_user');
      if (stored) return JSON.parse(stored);
    } catch {
      // fallback
    }
    return DEFAULT_USERS.consumer;
  });

  const [isDemoSession, setIsDemoSession] = useState(true);

  useEffect(() => {
    if (user) {
      localStorage.setItem('captain_ai_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('captain_ai_user');
    }
  }, [user]);

  const login = async (email: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    if (!email || !email.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!pass || pass.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters long.' };
    }

    const newUser: UserProfile = {
      id: 'usr-' + Math.random().toString(36).substring(2, 9),
      name: email.split('@')[0].replace(/[._]/g, ' '),
      email,
      role: 'Consumer',
      avatar_seed: email.slice(0, 2).toUpperCase(),
      preferred_alert_channels: ['in_app', 'email'],
      preferred_language: 'en',
      analysis_sensitivity: 'balanced',
      local_only_processing: false,
      anonymize_identifiers: true,
      save_history: true,
      data_retention_days: 30,
      onboarding_completed: false,
      consent: {
        external_ai_processing: true,
        email_metadata_scanning: true,
        alert_notifications: true,
        telephony_screening: false,
        last_updated: new Date().toISOString(),
      },
    };

    setUser(newUser);
    setIsDemoSession(true);
    return { success: true };
  };

  const register = async (name: string, email: string, pass: string, role: UserProfile['role'] = 'Consumer'): Promise<{ success: boolean; error?: string }> => {
    if (!name.trim()) {
      return { success: false, error: 'Please enter your full name.' };
    }
    if (!email || !email.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' };
    }
    if (!pass || pass.length < 8) {
      return { success: false, error: 'Password must be at least 8 characters long.' };
    }

    const newUser: UserProfile = {
      id: 'usr-' + Math.random().toString(36).substring(2, 9),
      name: name.trim(),
      email,
      role,
      avatar_seed: name.slice(0, 2).toUpperCase(),
      preferred_alert_channels: ['in_app', 'email'],
      preferred_language: 'en',
      analysis_sensitivity: 'balanced',
      local_only_processing: false,
      anonymize_identifiers: true,
      save_history: true,
      data_retention_days: 30,
      onboarding_completed: false,
      consent: {
        external_ai_processing: true,
        email_metadata_scanning: true,
        alert_notifications: true,
        telephony_screening: false,
        last_updated: new Date().toISOString(),
      },
    };

    setUser(newUser);
    setIsDemoSession(true);
    return { success: true };
  };

  const demoSignIn = (preset: 'analyst' | 'consumer' | 'guardian') => {
    setUser(DEFAULT_USERS[preset]);
    setIsDemoSession(true);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('captain_ai_user');
  };

  const deleteAccount = () => {
    setUser(null);
    localStorage.removeItem('captain_ai_user');
    localStorage.removeItem('captain_ai_records');
    localStorage.removeItem('captain_ai_alerts');
    localStorage.removeItem('captain_ai_protected_accounts');
    localStorage.removeItem('captain_ai_email_providers');
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!user) return;
    setUser({ ...user, ...updates });
  };

  const updateConsent = (updates: Partial<UserProfile['consent']>) => {
    if (!user) return;
    setUser({
      ...user,
      consent: {
        ...user.consent,
        ...updates,
        last_updated: new Date().toISOString(),
      },
    });
  };

  const completeOnboarding = () => {
    if (!user) return;
    setUser({ ...user, onboarding_completed: true });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isDemoSession,
        login,
        register,
        logout,
        demoSignIn,
        updateProfile,
        updateConsent,
        completeOnboarding,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
