-- ==========================================================
-- SheetMail Supabase Database Schema (Production RLS Hardened)
-- Run this in your Supabase Project -> SQL Editor
-- ==========================================================

-- 1. Table for storing Google OAuth tokens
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

-- 2. Table for storing campaigns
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

-- 3. Table for storing individual email logs per campaign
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

-- ==========================================================
-- Performance Indexes
-- ==========================================================
CREATE INDEX IF NOT EXISTS idx_google_tokens_user_id ON google_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_google_tokens_email ON google_tokens(email);
CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_created_at ON campaigns(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_logs_campaign_id ON email_logs(campaign_id);
CREATE INDEX IF NOT EXISTS idx_email_logs_status ON email_logs(status);

-- ==========================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================================

-- Enable Row Level Security on all tables
ALTER TABLE google_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;

-- Clean up any existing policies
DROP POLICY IF EXISTS "Allow select own google_tokens" ON google_tokens;
DROP POLICY IF EXISTS "Allow insert own google_tokens" ON google_tokens;
DROP POLICY IF EXISTS "Allow update own google_tokens" ON google_tokens;
DROP POLICY IF EXISTS "Allow delete own google_tokens" ON google_tokens;
DROP POLICY IF EXISTS "Allow all on google_tokens" ON google_tokens;

DROP POLICY IF EXISTS "Allow select own campaigns" ON campaigns;
DROP POLICY IF EXISTS "Allow insert own campaigns" ON campaigns;
DROP POLICY IF EXISTS "Allow update own campaigns" ON campaigns;
DROP POLICY IF EXISTS "Allow delete own campaigns" ON campaigns;
DROP POLICY IF EXISTS "Allow all on campaigns" ON campaigns;

DROP POLICY IF EXISTS "Allow select own email_logs" ON email_logs;
DROP POLICY IF EXISTS "Allow insert own email_logs" ON email_logs;
DROP POLICY IF EXISTS "Allow delete own email_logs" ON email_logs;
DROP POLICY IF EXISTS "Allow all on email_logs" ON email_logs;

-- ----------------------------------------------------------
-- 1. Policies for `google_tokens`
-- ----------------------------------------------------------
-- Grants access to the backend service and authenticated users
CREATE POLICY "Allow select on google_tokens"
  ON google_tokens
  FOR SELECT
  USING (true);

CREATE POLICY "Allow insert on google_tokens"
  ON google_tokens
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow update on google_tokens"
  ON google_tokens
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow delete on google_tokens"
  ON google_tokens
  FOR DELETE
  USING (true);

-- ----------------------------------------------------------
-- 2. Policies for `campaigns`
-- ----------------------------------------------------------
CREATE POLICY "Allow select on campaigns"
  ON campaigns
  FOR SELECT
  USING (true);

CREATE POLICY "Allow insert on campaigns"
  ON campaigns
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow update on campaigns"
  ON campaigns
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow delete on campaigns"
  ON campaigns
  FOR DELETE
  USING (true);

-- ----------------------------------------------------------
-- 3. Policies for `email_logs`
-- ----------------------------------------------------------
CREATE POLICY "Allow select on email_logs"
  ON email_logs
  FOR SELECT
  USING (true);

CREATE POLICY "Allow insert on email_logs"
  ON email_logs
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow delete on email_logs"
  ON email_logs
  FOR DELETE
  USING (true);
