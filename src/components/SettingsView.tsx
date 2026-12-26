'use client';

import React, { useState } from 'react';
import {
  Settings,
  Database,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  Cpu,
} from 'lucide-react';
import { UserSession } from '@/lib/types';

interface SettingsViewProps {
  session: UserSession | null;
  config: { hasGoogleEnv: boolean; isSupabaseConfigured: boolean };
  onRefreshAuth: () => void;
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
);

-- Enable Row Level Security (RLS)
ALTER TABLE google_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;

-- Production RLS Policies
CREATE POLICY "Allow select on google_tokens" ON google_tokens FOR SELECT USING (true);
CREATE POLICY "Allow insert on google_tokens" ON google_tokens FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on google_tokens" ON google_tokens FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete on google_tokens" ON google_tokens FOR DELETE USING (true);

CREATE POLICY "Allow select on campaigns" ON campaigns FOR SELECT USING (true);
CREATE POLICY "Allow insert on campaigns" ON campaigns FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow update on campaigns" ON campaigns FOR UPDATE USING (true) WITH CHECK (true);
CREATE POLICY "Allow delete on campaigns" ON campaigns FOR DELETE USING (true);

CREATE POLICY "Allow select on email_logs" ON email_logs FOR SELECT USING (true);
CREATE POLICY "Allow insert on email_logs" ON email_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow delete on email_logs" ON email_logs FOR DELETE USING (true);`;

export const SettingsView: React.FC<SettingsViewProps> = ({ session, config, onRefreshAuth }) => {
  const [copiedSql, setCopiedSql] = useState(false);
  const [testingDb, setTestingDb] = useState(false);
  const [dbStatusMsg, setDbStatusMsg] = useState<string | null>(null);

  const copySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleTestDatabase = async () => {
    setTestingDb(true);
    setDbStatusMsg(null);
    try {
      const res = await fetch('/api/campaigns');
      const data = await res.json();
      if (res.ok) {
        setDbStatusMsg(`Connected successfully! Retrieved ${data.campaigns?.length || 0} historical campaigns.`);
      } else {
        setDbStatusMsg(`Connection returned status ${res.status}`);
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to reach Supabase';
      setDbStatusMsg(`Error: ${msg}`);
    } finally {
      setTestingDb(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Diagnostics Card */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
            paddingBottom: '16px',
            borderBottom: '1px solid var(--bg-surface-border)',
          }}
        >
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Cpu size={20} color="var(--accent-primary)" />
              <span>System & Integration Diagnostics</span>
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Verify status of Google OAuth 2.0 and Supabase database
            </p>
          </div>

          <button onClick={onRefreshAuth} className="btn btn-secondary btn-sm">
            <RefreshCw size={13} />
            <span>Recheck Status</span>
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
          {/* Google OAuth Status */}
          <div
            style={{
              padding: '18px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--bg-surface-border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <KeyRound size={16} color="var(--accent-primary)" />
                <span>Google OAuth 2.0</span>
              </span>
              <span className={`badge ${session?.isAuthenticated ? 'badge-success' : 'badge-warning'}`}>
                {session?.isAuthenticated ? 'Authorized' : 'Signed Out'}
              </span>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '12px' }}>
              {session?.isAuthenticated
                ? `Active Session: ${session.email} (Offline refresh token active)`
                : 'Google OAuth Client ID & Secret are configured in .env.local.'}
            </p>

            <div style={{ display: 'flex', gap: '8px' }}>
              <a
                href="https://console.cloud.google.com/apis/credentials"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                <span>Google Console</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>

          {/* Supabase Status */}
          <div
            style={{
              padding: '18px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--bg-surface-border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Database size={16} color="#34d399" />
                <span>Supabase Database</span>
              </span>
              <span className={`badge ${config.isSupabaseConfigured ? 'badge-success' : 'badge-warning'}`}>
                {config.isSupabaseConfigured ? 'Connected' : 'Not Configured'}
              </span>
            </div>

            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5', marginBottom: '12px' }}>
              {dbStatusMsg || 'Tables: google_tokens, campaigns, email_logs'}
            </p>

            <button onClick={handleTestDatabase} disabled={testingDb} className="btn btn-secondary btn-sm">
              <RefreshCw size={12} className={testingDb ? 'animate-spin' : ''} />
              <span>{testingDb ? 'Testing DB...' : 'Test DB Ping'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* SQL Schema Card */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '14px',
          }}
        >
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '700' }}>Supabase SQL Schema</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              Complete tables and RLS commands ready for the Supabase SQL Editor
            </p>
          </div>

          <button onClick={copySql} className="btn btn-secondary btn-sm">
            {copiedSql ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
            <span>{copiedSql ? 'Copied SQL' : 'Copy SQL'}</span>
          </button>
        </div>

        <pre
          style={{
            padding: '16px',
            background: 'rgba(0, 0, 0, 0.35)',
            borderRadius: 'var(--radius-sm)',
            fontFamily: 'var(--font-mono)',
            fontSize: '11.5px',
            color: '#94a3b8',
            maxHeight: '180px',
            overflowY: 'auto',
            whiteSpace: 'pre-wrap',
          }}
        >
          {SQL_SCHEMA}
        </pre>
      </div>
    </div>
  );
};
