'use client';

import React from 'react';
import {
  Zap,
  ShieldCheck,
  FileSpreadsheet,
  Globe,
  Mail,
  Filter,
  Layers,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Lock,
  Workflow,
  BarChart3,
  Sliders,
  ExternalLink,
} from 'lucide-react';

interface WelcomeLandingPageProps {
  onLogin: () => void;
  config?: { hasGoogleEnv: boolean; isSupabaseConfigured: boolean };
}

export const WelcomeLandingPage: React.FC<WelcomeLandingPageProps> = ({
  onLogin,
  config,
}) => {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99, 102, 241, 0.25), transparent), radial-gradient(ellipse 60% 40% at 85% 90%, rgba(6, 182, 212, 0.15), transparent), var(--bg-base)',
        color: 'var(--text-primary)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflowX: 'hidden',
      }}
    >
      {/* Background Decorative Grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.07) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          pointerEvents: 'none',
          opacity: 0.6,
        }}
      />

      {/* Top Navigation Bar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          borderBottom: '1px solid var(--bg-surface-border)',
          background: 'rgba(6, 9, 17, 0.75)',
          backdropFilter: 'blur(16px)',
          padding: '16px 36px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)',
            }}
          >
            <Zap size={22} fill="currentColor" />
          </div>
          <div>
            <div style={{ fontSize: '18px', fontWeight: '800', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '6px' }}>
              SheetMail
              <span className="badge badge-primary" style={{ fontSize: '10px', padding: '1px 6px' }}>
                v2.5 Pro
              </span>
            </div>
          </div>
        </div>

        {/* Action Header Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            <Lock size={14} color="#10b981" />
            <span>Secure Workspace</span>
          </div>

          <button
            onClick={onLogin}
            className="btn btn-primary"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '9px 18px',
              fontSize: '13.5px',
              fontWeight: '700',
              boxShadow: '0 0 25px rgba(99, 102, 241, 0.4)',
            }}
          >
            {/* Google Icon SVG */}
            <svg width="16" height="16" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
              />
              <path
                fill="#FBBC05"
                d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3 0-.8.1-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15s.7 5.3 1.9 7.7l3.7-2.9z"
              />
              <path
                fill="#34A853"
                d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"
              />
            </svg>
            Sign in with Google
          </button>
        </div>
      </header>

      {/* Main Hero Section */}
      <main style={{ flex: 1, padding: '40px 24px 80px', maxWidth: '1240px', margin: '0 auto', width: '100%', zIndex: 10 }}>
        
        {/* Hero Top Content */}
        <div style={{ textAlign: 'center', maxWidth: '860px', margin: '30px auto 50px' }}>
          
          <div
            className="animate-fade-in"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(99, 102, 241, 0.12)',
              border: '1px solid rgba(99, 102, 241, 0.35)',
              color: 'var(--accent-primary)',
              fontSize: '12.5px',
              fontWeight: '700',
              marginBottom: '22px',
            }}
          >
            <Sparkles size={14} />
            <span>Visual Email Automation Engine</span>
          </div>

          <h1
            className="animate-fade-in"
            style={{
              fontSize: 'clamp(32px, 5.5vw, 54px)',
              fontWeight: '900',
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              margin: '0 0 20px',
              background: 'linear-gradient(180deg, #ffffff 40%, rgba(255, 255, 255, 0.65) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Turn Google Sheets into a Powerful Email Automation Machine.
          </h1>

          <p
            className="animate-fade-in"
            style={{
              fontSize: 'clamp(16px, 2vw, 19px)',
              lineHeight: 1.6,
              color: 'var(--text-secondary)',
              margin: '0 auto 36px',
              maxWidth: '720px',
            }}
          >
            Connect any Google Sheet, build visual drag-and-drop pipelines, filter qualified leads, trigger external REST APIs & Webhooks, and dispatch personalized emails via Gmail.
          </p>

          {/* Primary CTA Box */}
          <div
            className="animate-scale-in"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '14px',
            }}
          >
            <button
              onClick={onLogin}
              className="btn btn-primary"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px 36px',
                fontSize: '16.5px',
                fontWeight: '800',
                borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 50%, #06b6d4 100%)',
                boxShadow: '0 12px 35px -5px rgba(99, 102, 241, 0.5), 0 0 50px rgba(6, 182, 212, 0.25)',
                transition: 'all 0.25s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'none';
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.6h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.9z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.3 0-.8.1-1.6.4-2.3L1.9 7.3C.7 9.7 0 12.3 0 15s.7 5.3 1.9 7.7l3.7-2.9z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"
                />
              </svg>
              <span>Connect Google Account & Open Dashboard</span>
              <ArrowRight size={18} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: 'var(--text-muted)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={13} color="#10b981" /> No Credit Card Required
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={13} color="#10b981" /> Google Verified OAuth
              </span>
              <span>•</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={13} color="#10b981" /> Supabase Encrypted
              </span>
            </div>
          </div>
        </div>

        {/* Live Visual Workflow Pipeline Preview Card */}
        <div
          className="glass-panel animate-scale-in"
          style={{
            borderRadius: 'var(--radius-2xl)',
            padding: '30px',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            background: 'rgba(15, 23, 42, 0.7)',
            boxShadow: '0 30px 80px -20px rgba(0, 0, 0, 0.8), 0 0 50px rgba(99, 102, 241, 0.15)',
            marginBottom: '60px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Top window dots bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444' }} />
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f59e0b' }} />
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981' }} />
              <span style={{ fontSize: '12px', color: 'var(--text-muted)', marginLeft: '10px', fontWeight: '600' }}>
                Automation Pipeline Canvas • Live Flow
              </span>
            </div>

            <div className="badge badge-success" style={{ fontSize: '11px', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
              Ready to Execute
            </div>
          </div>

          {/* Interactive Pipeline Visual */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              position: 'relative',
            }}
          >
            {/* Step 1 */}
            <div className="card" style={{ padding: '16px', border: '1px solid rgba(99, 102, 241, 0.4)', background: 'rgba(99, 102, 241, 0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#818cf8', marginBottom: '8px' }}>
                <FileSpreadsheet size={18} />
                <span style={{ fontSize: '11px', fontWeight: '800' }}>1. DATA SOURCE</span>
              </div>
              <div style={{ fontSize: '14px', fontWeight: '700' }}>Google Sheet</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Auto-reads Name, Email, Status columns from Drive
              </div>
            </div>

            {/* Step 2 */}
            <div className="card" style={{ padding: '16px', border: '1px solid rgba(245, 158, 11, 0.4)', background: 'rgba(245, 158, 11, 0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#fbbf24', marginBottom: '8px' }}>
                <Filter size={18} />
                <span style={{ fontSize: '11px', fontWeight: '800' }}>2. FILTER RULES</span>
              </div>
              <div style={{ fontSize: '14px', fontWeight: '700' }}>Only If Qualified</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Match conditions: Email contains @gmail or Status == Active
              </div>
            </div>

            {/* Step 3 */}
            <div className="card" style={{ padding: '16px', border: '1px solid rgba(239, 68, 68, 0.4)', background: 'rgba(239, 68, 68, 0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171', marginBottom: '8px' }}>
                <Mail size={18} />
                <span style={{ fontSize: '11px', fontWeight: '800' }}>3. DISPATCH</span>
              </div>
              <div style={{ fontSize: '14px', fontWeight: '700' }}>Gmail API Sender</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Personalized {`{{Name}}`} & HTML body with 1s rate limit
              </div>
            </div>

            {/* Step 4 */}
            <div className="card" style={{ padding: '16px', border: '1px solid rgba(6, 182, 212, 0.4)', background: 'rgba(6, 182, 212, 0.08)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#22d3ee', marginBottom: '8px' }}>
                <Globe size={18} />
                <span style={{ fontSize: '11px', fontWeight: '800' }}>4. EXTERNAL API</span>
              </div>
              <div style={{ fontSize: '14px', fontWeight: '700' }}>REST Webhook / CRM</div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                POST payload to external CRMs, Webhooks, or custom API endpoints
              </div>
            </div>
          </div>
        </div>

        {/* Feature Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', marginBottom: '60px' }}>
          
          <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Workflow size={22} />
            </div>
            <h3 style={{ fontSize: '17px', fontWeight: '800', margin: 0 }}>Visual Drag-and-Drop Builder</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
              Add, remove, reorder, and duplicate automation nodes on the visual flowchart with socket ports and live execution tracking.
            </p>
          </div>

          <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Globe size={22} />
            </div>
            <h3 style={{ fontSize: '17px', fontWeight: '800', margin: 0 }}>External REST APIs & Webhooks</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
              Trigger external endpoints with Bearer Token, API Key, Basic Auth, custom headers, and live schema testing.
            </p>
          </div>

          <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <BarChart3 size={22} />
            </div>
            <h3 style={{ fontSize: '17px', fontWeight: '800', margin: 0 }}>Real-Time Live SSE Logs & Audit</h3>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
              Watch emails stream live row-by-row with delivery rates, error messages, and one-click CSV report exports.
            </p>
          </div>
        </div>

        {/* Security & Authentication Box */}
        <div
          className="glass-panel"
          style={{
            padding: '28px 32px',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--bg-surface-border)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '24px',
            background: 'rgba(6, 9, 17, 0.8)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <ShieldCheck size={26} />
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '800' }}>Enterprise Grade OAuth Security</div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '3px 0 0' }}>
                Your Google credentials and refresh tokens are encrypted in Supabase with minimal required permissions.
              </p>
            </div>
          </div>

          <button
            onClick={onLogin}
            className="btn btn-primary"
            style={{ padding: '10px 24px', fontWeight: '700' }}
          >
            Sign in with Google
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--bg-surface-border)',
          padding: '24px 36px',
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '12.5px',
          background: 'rgba(6, 9, 17, 0.9)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '8px' }}>
          <span>⚡ SheetMail Automation</span>
          <span>•</span>
          <span>Google Drive & Gmail API</span>
          <span>•</span>
          <span>Supabase Realtime</span>
        </div>
        <div>Protected workspace. Login required to access automation builder and email dispatch.</div>
      </footer>
    </div>
  );
};
