import React, { useState } from 'react';
import { 
  Database, 
  FileCode, 
  Download, 
  Copy, 
  Check, 
  Server, 
  ShieldCheck, 
  ExternalLink,
  Code2,
  Terminal,
  CheckCircle,
  Info
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const MYSQL_SCHEMA_SQL = `-- ============================================================================
-- CAPTAIN AI - Enterprise Digital Safety Platform
-- Target RDBMS: MySQL 8.0+ / Amazon Aurora MySQL
-- Character Set: utf8mb4 / Collation: utf8mb4_unicode_ci
-- ============================================================================

CREATE DATABASE IF NOT EXISTS captain_ai_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE captain_ai_db;

-- 1. USERS & ROLES
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    role ENUM('ROLE_ANALYST', 'ROLE_CONSUMER', 'ROLE_GUARDIAN') NOT NULL DEFAULT 'ROLE_CONSUMER',
    preferred_language VARCHAR(8) NOT NULL DEFAULT 'en',
    analysis_sensitivity ENUM('CONSERVATIVE', 'BALANCED', 'STRICT') NOT NULL DEFAULT 'BALANCED',
    local_only_processing BOOLEAN NOT NULL DEFAULT FALSE,
    anonymize_identifiers BOOLEAN NOT NULL DEFAULT TRUE,
    data_retention_days INT NOT NULL DEFAULT 30,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_user_email (email)
) ENGINE=InnoDB;

-- 2. ANALYSIS AUDIT HISTORY
CREATE TABLE IF NOT EXISTS analysis_history (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    category ENUM('PHISHING', 'SPAM', 'IMPERSONATION', 'FRAUD', 'NUISANCE', 'LEGITIMATE', 'UNKNOWN') NOT NULL,
    risk_level ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL,
    confidence DECIMAL(4, 3) NOT NULL, -- e.g. 0.942
    confidence_label VARCHAR(128) NOT NULL,
    source_type ENUM('SMS', 'WHATSAPP', 'EMAIL', 'INSTAGRAM', 'CALL', 'URL') NOT NULL,
    source_identifier VARCHAR(255) NULL, -- Redacted phone, email, or domain
    input_snippet TEXT NOT NULL,
    explanation TEXT NOT NULL,
    engine_used VARCHAR(64) NOT NULL DEFAULT 'deterministic-heuristics',
    is_demo BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    INDEX idx_history_user_created (user_id, created_at DESC),
    INDEX idx_history_risk (risk_level),
    INDEX idx_history_source (source_type)
) ENGINE=InnoDB;

-- 3. OBSERVED EVIDENCE ITEMS
CREATE TABLE IF NOT EXISTS evidence_items (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    analysis_id VARCHAR(36) NOT NULL,
    evidence_type ENUM('OBSERVED_FACT', 'MODEL_INFERENCE') NOT NULL,
    evidence_description TEXT NOT NULL,
    CONSTRAINT fk_evidence_analysis FOREIGN KEY (analysis_id) REFERENCES analysis_history (id) ON DELETE CASCADE,
    INDEX idx_evidence_analysis (analysis_id)
) ENGINE=InnoDB;

-- 4. SUSPICIOUS VERBATIM PHRASES
CREATE TABLE IF NOT EXISTS suspicious_phrases (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    analysis_id VARCHAR(36) NOT NULL,
    phrase VARCHAR(512) NOT NULL,
    CONSTRAINT fk_phrases_analysis FOREIGN KEY (analysis_id) REFERENCES analysis_history (id) ON DELETE CASCADE,
    INDEX idx_phrase_analysis (analysis_id)
) ENGINE=InnoDB;

-- 5. RECOMMENDED ACTIONS
CREATE TABLE IF NOT EXISTS recommended_actions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    analysis_id VARCHAR(36) NOT NULL,
    action_text VARCHAR(512) NOT NULL,
    display_order INT NOT NULL DEFAULT 1,
    CONSTRAINT fk_actions_analysis FOREIGN KEY (analysis_id) REFERENCES analysis_history (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. PLATFORM INTEGRATION SETTINGS
CREATE TABLE IF NOT EXISTS integration_settings (
    id VARCHAR(36) NOT NULL PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    channel ENUM('CALL', 'SMS', 'WHATSAPP', 'INSTAGRAM', 'EMAIL', 'BROWSER') NOT NULL,
    status ENUM('CONNECTED', 'REQUIRES_SETUP', 'UNAVAILABLE', 'DEMO_ONLY') NOT NULL DEFAULT 'REQUIRES_SETUP',
    companion_device_id VARCHAR(128) NULL,
    last_synced_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_integration_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    UNIQUE KEY uq_user_channel (user_id, channel)
) ENGINE=InnoDB;
`;

const OPENAPI_YAML = `openapi: 3.0.3
info:
  title: CAPTAIN AI Core API
  version: 1.0.0
  description: Backend REST API specification for CAPTAIN AI Digital Guardian platform.
paths:
  /api/v1/auth/login:
    post:
      summary: Authenticate user session
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [email, password]
              properties:
                email: { type: string, format: email }
                password: { type: string, minLength: 8 }
      responses:
        '200':
          description: JWT Bearer Token returned
  /api/v1/analyze/message:
    post:
      summary: Analyze untrusted message text
      security:
        - BearerAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [text, sourceType]
              properties:
                text: { type: string, maxLength: 4000 }
                sourceType: { type: string, enum: [sms, whatsapp, email, instagram] }
                senderId: { type: string }
      responses:
        '200':
          description: Structured calibrated risk assessment
  /api/v1/analyze/url:
    post:
      summary: Safely inspect URL structure and threat intel
      responses:
        '200':
          description: URL safety audit result
  /api/v1/analyze/call:
    post:
      summary: Score incoming call risk and spoofing probability
      responses:
        '200':
          description: Call risk score and defensive protocol
`;

const JAVA_SPRING_CONTROLLER = `package com.captainai.controller;

import com.captainai.dto.MessageAnalysisRequest;
import com.captainai.dto.RiskAssessmentResponse;
import com.captainai.service.DetectionEngineService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/analyze")
@RequiredArgsConstructor
public class AnalysisController {

    private final DetectionEngineService detectionEngine;

    @PostMapping("/message")
    public ResponseEntity<RiskAssessmentResponse> analyzeMessage(
            @Valid @RequestBody MessageAnalysisRequest request,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {

        RiskAssessmentResponse response = detectionEngine.evaluateText(
                request.getText(),
                request.getSourceType(),
                userPrincipal.getId()
        );

        return ResponseEntity.ok(response);
    }
}
`;

export const BackendContractView: React.FC = () => {
  const { showToast } = useApp();
  const [activeCodeTab, setActiveCodeTab] = useState<'sql' | 'yaml' | 'spring'>('sql');
  const [copied, setCopied] = useState(false);

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showToast('Code copied to clipboard', 'info');
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Downloaded ${filename}`, 'success');
  };

  return (
    <div className="space-y-6">
      {/* View Header */}
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
          <Database className="w-4 h-4" />
          <span>Architecture & Future Backend Readiness</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
          Java Spring Boot & MySQL Enterprise API Contract
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Complete architecture specification ready for production Spring Boot microservices and MySQL persistence. Includes OpenAPI 3.0 specs, DDL schema, and Java DTO controllers.
        </p>
      </div>

      {/* Backend Status Notice */}
      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-cyan-300">Backend Readiness State:</span>{' '}
          The frontend currently operates in standalone mode with an integrated Express server proxy and deterministic local engine. The contracts below provide the exact drop-in implementation specifications for the future Java Spring Boot + MySQL stack.
        </div>
      </div>

      {/* API Endpoints Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-3.5 rounded-xl bg-[#0a0f1d] border border-slate-800 space-y-1">
          <span className="font-mono text-emerald-400 font-bold block">POST /api/v1/auth/login</span>
          <span className="text-slate-300 font-medium">Stateless JWT Auth</span>
          <p className="text-[11px] text-slate-500">Bcrypt password hashing, refresh token rotation</p>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0a0f1d] border border-slate-800 space-y-1">
          <span className="font-mono text-cyan-400 font-bold block">POST /api/v1/analyze/message</span>
          <span className="text-slate-300 font-medium">Message Risk Engine</span>
          <p className="text-[11px] text-slate-500">Heuristics + Gemini 3.8 Flash model invocation</p>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0a0f1d] border border-slate-800 space-y-1">
          <span className="font-mono text-blue-400 font-bold block">POST /api/v1/analyze/url</span>
          <span className="text-slate-300 font-medium">Safe URL Decomposition</span>
          <p className="text-[11px] text-slate-500">Threat intel lookup, punycode & TLD heuristics</p>
        </div>

        <div className="p-3.5 rounded-xl bg-[#0a0f1d] border border-slate-800 space-y-1">
          <span className="font-mono text-indigo-400 font-bold block">POST /api/v1/analyze/call</span>
          <span className="text-slate-300 font-medium">Telephony Risk Scoring</span>
          <p className="text-[11px] text-slate-500">Caller ID spoofing assessment, carrier types</p>
        </div>
      </div>

      {/* Code Viewer Panel */}
      <div className="rounded-2xl border border-slate-800 bg-[#0a0f1d] overflow-hidden">
        {/* Code Tabs Header */}
        <div className="p-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-950/80">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveCodeTab('sql')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeCodeTab === 'sql'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              MySQL DDL Schema (schema.sql)
            </button>
            <button
              onClick={() => setActiveCodeTab('yaml')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeCodeTab === 'yaml'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              OpenAPI 3.0 Contract (openapi.yaml)
            </button>
            <button
              onClick={() => setActiveCodeTab('spring')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeCodeTab === 'spring'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Java Spring Controller (AnalysisController.java)
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const content = 
                  activeCodeTab === 'sql' ? MYSQL_SCHEMA_SQL :
                  activeCodeTab === 'yaml' ? OPENAPI_YAML : JAVA_SPRING_CONTROLLER;
                handleCopy(content);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 hover:text-white transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={() => {
                if (activeCodeTab === 'sql') handleDownload('schema.sql', MYSQL_SCHEMA_SQL);
                else if (activeCodeTab === 'yaml') handleDownload('openapi.yaml', OPENAPI_YAML);
                else handleDownload('AnalysisController.java', JAVA_SPRING_CONTROLLER);
              }}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600/20 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-600/30 transition-all"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download File</span>
            </button>
          </div>
        </div>

        {/* Code Content Area */}
        <div className="p-4 bg-[#070b14] overflow-x-auto max-h-[460px]">
          <pre className="font-mono text-xs text-slate-300 leading-relaxed">
            {activeCodeTab === 'sql' && MYSQL_SCHEMA_SQL}
            {activeCodeTab === 'yaml' && OPENAPI_YAML}
            {activeCodeTab === 'spring' && JAVA_SPRING_CONTROLLER}
          </pre>
        </div>
      </div>
    </div>
  );
};
