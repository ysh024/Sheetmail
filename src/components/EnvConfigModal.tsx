'use client';

import React, { useState } from 'react';
import {
  Settings,
  X,
  Copy,
  Check,
  KeyRound,
  Database,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

interface EnvConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: {
    hasGoogleEnv: boolean;
    isSupabaseConfigured: boolean;
  };
}

const SQL_SCHEMA = `-- 1. Table for Google OAuth tokens
CREATE TABLE IF NOT EXISTS google_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT UNIQUE NOT NULL,
  email TEXT,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  expiry_date BIGINT,
  token_type TEXT DEFAULT 'Bearer',
  scope TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Table for campaigns
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  spreadsheet_id TEXT NOT NULL,
  spreadsheet_name TEXT NOT NULL,
  subject_template TEXT NOT NULL,
  body_template TEXT NOT NULL,
  total_recipients INTEGER DEFAULT 0,
  sent_count INTEGER DEFAULT 0,
  failed_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'completed',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Table for individual email logs
CREATE TABLE IF NOT EXISTS email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  to_email TEXT NOT NULL,
  recipient_name TEXT,
  subject TEXT,
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed')),
  error_message TEXT,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);`;

export const EnvConfigModal: React.FC<EnvConfigModalProps> = ({ isOpen, onClose, config }) => {
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, type: 'sql' | 'env') => {
    navigator.clipboard.writeText(text);
    if (type === 'sql') {
      setCopiedSql(true);
      setTimeout(() => setCopiedSql(false), 2000);
    } else {
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 2000);
    }
  };

  const envSample = `# In .env.local
GOOGLE_CLIENT_ID=your_google_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase Credentials
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...`;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(5, 8, 15, 0.85)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '20px',
      }}
    >
      <div
        className="glass-panel-elevated animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '800px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--bg-surface-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'var(--accent-gradient-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Settings size={18} color="var(--accent-primary)" />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Setup & Configuration Guide</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Google Cloud OAuth & Supabase Database Setup
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn btn-secondary btn-sm"
            style={{ padding: '6px', borderRadius: '50%' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Status Overview */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px',
            }}
          >
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                background: config.hasGoogleEnv ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                border: config.hasGoogleEnv
                  ? '1px solid rgba(16, 185, 129, 0.3)'
                  : '1px solid rgba(245, 158, 11, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <KeyRound size={20} color={config.hasGoogleEnv ? '#34d399' : '#fbbf24'} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: '700' }}>Google OAuth</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {config.hasGoogleEnv ? 'Configured in .env.local' : 'Missing credentials'}
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                background: config.isSupabaseConfigured ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                border: config.isSupabaseConfigured
                  ? '1px solid rgba(16, 185, 129, 0.3)'
                  : '1px solid rgba(245, 158, 11, 0.3)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              <Database size={20} color={config.isSupabaseConfigured ? '#34d399' : '#fbbf24'} />
              <div>
                <div style={{ fontSize: '13px', fontWeight: '700' }}>Supabase Database</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {config.isSupabaseConfigured ? 'Connected' : 'Optional / Session backup'}
                </div>
              </div>
            </div>
          </div>

          {/* Step 1: Google Cloud Console */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--bg-surface-border)',
              borderRadius: 'var(--radius-md)',
              padding: '18px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-primary">Step 1</span>
                <span style={{ fontSize: '14px', fontWeight: '700' }}>Google Cloud OAuth Credentials</span>
              </div>
              <a
                href="https://console.cloud.google.com/apis/credentials"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '11px' }}
              >
                <span>Open Cloud Console</span>
                <ExternalLink size={12} />
              </a>
            </div>

            <ol style={{ fontSize: '13px', color: 'var(--text-secondary)', paddingLeft: '18px', lineHeight: 1.6 }}>
              <li>Create a Project in Google Cloud Console.</li>
              <li>
                Enable 3 APIs under <strong>APIs & Services &gt; Library</strong>:
                <div style={{ display: 'flex', gap: '6px', margin: '4px 0 6px' }}>
                  <span className="badge badge-primary" style={{ fontSize: '11px' }}>Google Sheets API</span>
                  <span className="badge badge-primary" style={{ fontSize: '11px' }}>Gmail API</span>
                  <span className="badge badge-primary" style={{ fontSize: '11px' }}>Google Drive API</span>
                </div>
              </li>
              <li>Configure OAuth Consent Screen (add scope: <code style={{ color: '#c7d2fe' }}>gmail.send</code>, <code style={{ color: '#c7d2fe' }}>spreadsheets.readonly</code>, <code style={{ color: '#c7d2fe' }}>drive.readonly</code>).</li>
              <li>Create OAuth Client ID (Web Application) with <strong>Authorized Redirect URI</strong>:</li>
            </ol>

            <div
              style={{
                marginTop: '10px',
                padding: '8px 12px',
                background: 'rgba(0, 0, 0, 0.3)',
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                color: '#818cf8',
              }}
            >
              http://localhost:3000/api/auth/callback
            </div>
          </div>

          {/* Step 2: Supabase Schema */}
          <div
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--bg-surface-border)',
              borderRadius: 'var(--radius-md)',
              padding: '18px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge badge-primary">Step 2</span>
                <span style={{ fontSize: '14px', fontWeight: '700' }}>Supabase SQL Tables Schema</span>
              </div>
              <button
                onClick={() => copyToClipboard(SQL_SCHEMA, 'sql')}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '11px' }}
              >
                {copiedSql ? <Check size={12} color="#34d399" /> : <Copy size={12} />}
                <span>{copiedSql ? 'Copied SQL!' : 'Copy SQL Script'}</span>
              </button>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Paste and execute this in your Supabase project&apos;s SQL Editor:
            </p>

            <pre
              style={{
                padding: '12px',
                background: 'rgba(0, 0, 0, 0.4)',
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: '#94a3b8',
                maxHeight: '140px',
                overflowY: 'auto',
                whiteSpace: 'pre-wrap',
              }}
            >
              {SQL_SCHEMA}
            </pre>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--bg-surface-border)',
            background: 'rgba(0, 0, 0, 0.2)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button onClick={onClose} className="btn btn-primary">
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
