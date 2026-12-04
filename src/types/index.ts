export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'UNKNOWN';

export type RiskCategory = 
  | 'phishing' 
  | 'spam' 
  | 'impersonation' 
  | 'fraud' 
  | 'nuisance' 
  | 'legitimate' 
  | 'unknown';

export type SourceType = 'email' | 'sms' | 'whatsapp' | 'instagram' | 'call' | 'url';

export interface AnalysisRecord {
  id: string;
  category: RiskCategory;
  risk_level: RiskLevel;
  confidence: number; // 0.0 - 1.0 calibrated confidence
  confidence_label: string; // e.g. "High confidence (calibrated)"
  observed_evidence: string[]; // Factual, verifiable observations in the input
  model_inferences: string[]; // Analytical deductions and predicted intent
  suspicious_phrases: string[]; // Verbatim phrases flagged
  explanation: string; // Plain-language explanation for non-technical users
  recommended_actions: string[]; // Context-aware defensive steps
  limitations: string[]; // Explicit disclosures about automated analysis limits
  timestamp: string;
  source_type: SourceType;
  source_identifier?: string; // Sender email, phone number, or URL domain
  sender_name?: string;
  sender_address?: string;
  reply_to?: string;
  subject?: string;
  input_snippet: string;
  engine_used: 'gemini-3.8-flash' | 'deterministic-heuristics';
  is_demo: boolean;
  notes?: string;
}

export interface LinkAnalysisResult {
  id: string;
  url: string;
  parsed_url: {
    protocol: string;
    hostname: string;
    domain: string;
    tld: string;
    path: string;
    query: string;
    port: string;
  };
  risk_level: RiskLevel;
  category: RiskCategory;
  confidence: number;
  confidence_label: string;
  heuristic_checks: {
    is_punycode_or_homograph: boolean;
    is_ip_address_host: boolean;
    is_shortened_url: boolean;
    has_subdomain_deception: boolean;
    has_risky_tld: boolean;
    has_suspicious_keywords: boolean;
    has_embedded_credentials: boolean;
    is_https: boolean;
  };
  observed_evidence: string[];
  threat_intel_simulation: {
    google_safe_browsing_match: boolean;
    virustotal_positives: number;
    virustotal_total: number;
    phishtank_verified: boolean;
    domain_age_days: number | null;
    registrar: string;
  };
  explanation: string;
  recommended_actions: string[];
  limitations: string[];
  timestamp: string;
  is_demo: boolean;
}

export interface CallAnalysisResult {
  id: string;
  phone_number: string;
  formatted_number: string;
  country_code: string;
  carrier_type: 'Mobile' | 'Landline' | 'VoIP / Virtual' | 'Toll-Free' | 'Unknown';
  risk_level: RiskLevel;
  confidence: number;
  confidence_label: string;
  spoofing_probability: 'Low' | 'Moderate' | 'High' | 'Severe';
  spam_complaint_count: number;
  last_reported_activity: string;
  reported_impersonation_target?: string;
  audio_or_transcript_snippet?: string;
  observed_evidence: string[];
  model_inferences: string[];
  recommended_actions: string[];
  limitations: string[];
  timestamp: string;
  is_demo: boolean;
}

// Protected Account Register Item (Emails, Phones, Safe Financial References only)
export interface ProtectedAccount {
  id: string;
  type: 'email' | 'phone' | 'financial_label';
  label: string; // e.g., "Primary Personal Email", "Chase Checking Nickname"
  value: string; // e.g., "sarah.chen@consumer.org" or masked format "•••• 4821"
  institution_name?: string; // e.g., "Chase Bank", "Wells Fargo"
  account_nickname?: string;
  account_type?: 'Checking' | 'Savings' | 'Credit Card' | 'Brokerage' | 'Other';
  masked_identifier?: string; // Safe reference only: e.g., "•••• 4821"
  is_verified: boolean;
  added_at: string;
  status: 'active' | 'pending_verification' | 'alert_flagged';
}

// Connected Email OAuth Provider State
export interface ConnectedEmailProvider {
  provider: 'gmail' | 'microsoft';
  account_email: string;
  status: 'Not Connected' | 'Connecting' | 'Connected' | 'Permission Required' | 'Error';
  scopes: string[];
  connected_at?: string;
  last_scanned_at?: string;
  recent_threats_flagged: number;
  error_message?: string;
}

// User Profile with Security & Consent Preferences
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'Analyst' | 'Consumer' | 'Guardian';
  avatar_seed: string;
  phone_number?: string;
  phone_verified?: boolean;
  preferred_alert_channels: ('in_app' | 'email' | 'sms' | 'whatsapp' | 'push')[];
  preferred_language: 'en' | 'es' | 'fr' | 'de' | 'hi' | 'ja';
  analysis_sensitivity: 'conservative' | 'balanced' | 'strict';
  local_only_processing: boolean;
  anonymize_identifiers: boolean;
  save_history: boolean;
  data_retention_days: number; // 7, 30, 90, 0 = session only
  onboarding_completed: boolean;
  consent: {
    external_ai_processing: boolean;
    email_metadata_scanning: boolean;
    alert_notifications: boolean;
    telephony_screening: boolean;
    last_updated: string;
  };
}

export interface PlatformIntegration {
  id: string;
  name: string;
  description: string;
  channel: 'call' | 'sms' | 'whatsapp' | 'instagram' | 'email' | 'browser';
  status: 'Connected' | 'Requires Setup' | 'Unavailable' | 'Demo Only';
  technical_mechanism: string;
  os_requirement: string;
  privacy_scope: string;
  icon_name: string;
}

// Real-Time Security Alert Event
export interface AlertEvent {
  id: string;
  title: string;
  threat_severity: RiskLevel;
  category: RiskCategory;
  source_provider: string; // e.g., "Gmail (sarah@work.com)", "SMS Intercept", "URL Scanner"
  timestamp: string;
  short_explanation: string;
  evidence_summary: string[];
  recommended_action: string;
  recommended_actions_list: string[];
  read: boolean;
  dismissed: boolean;
  is_demo: boolean;
  associated_record_id?: string;
}

export type NotificationChannel = 'email' | 'sms' | 'whatsapp' | 'push' | 'webhook';

export interface NotificationSettings {
  recipient_email: string;
  recipient_phone: string;
  auto_dispatch_on_high_threat: boolean;
  channels: {
    email: boolean;
    sms: boolean;
    whatsapp: boolean;
    push: boolean;
    audio: boolean;
  };
  custom_webhook_url?: string;
}

export interface NotificationDispatchLog {
  id: string;
  alert_id?: string;
  alert_title: string;
  threat_severity: RiskLevel;
  recipient_email: string;
  recipient_phone: string;
  channels_sent: NotificationChannel[];
  dispatched_at: string;
  status: 'DELIVERED' | 'DISPATCHED' | 'FAILED' | 'PARTIAL';
  details: {
    email_status?: string;
    sms_status?: string;
    whatsapp_status?: string;
    push_status?: string;
    webhook_status?: string;
  };
  formatted_payloads?: {
    email_subject?: string;
    email_body?: string;
    sms_text?: string;
    mailto_url?: string;
    sms_url?: string;
    whatsapp_url?: string;
  };
}
