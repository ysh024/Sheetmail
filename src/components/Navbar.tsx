'use client';

import React from 'react';
import { Mail, Settings, LogOut, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { UserSession } from '@/lib/types';

interface NavbarProps {
  session: UserSession | null;
  onOpenEnvModal: () => void;
  onOpenCampaigns: () => void;
  onRefreshAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  session,
  onOpenEnvModal,
  onOpenCampaigns,
  onRefreshAuth,
}) => {
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.reload();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <header
      style={{
        borderBottom: '1px solid var(--bg-surface-border)',
        background: 'rgba(9, 13, 22, 0.8)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '14px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: 'var(--accent-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 15px var(--accent-primary-glow)',
            }}
          >
            <Mail size={22} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '18px', fontWeight: '800', letterSpacing: '-0.02em' }}>
                Sheet<span style={{ color: 'var(--accent-primary)' }}>Mail</span>
              </span>
              <span className="badge badge-primary" style={{ fontSize: '11px', padding: '2px 8px' }}>
                v1.0
              </span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
              Google Sheets to Gmail Personalized Mailer
            </p>
          </div>
        </div>

        {/* Right action items */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={onOpenCampaigns}
            className="btn btn-secondary btn-sm"
            title="View Past Campaigns"
          >
            Campaigns History
          </button>

          <button
            onClick={onOpenEnvModal}
            className="btn btn-secondary btn-sm"
            title="Setup & API Credentials"
          >
            <Settings size={15} />
            <span>Setup & DB</span>
          </button>

          {session?.isAuthenticated ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '4px 6px 4px 12px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--bg-surface-border)',
                borderRadius: '999px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: '500',
                  color: 'var(--text-primary)',
                }}
              >
                <CheckCircle2 size={15} color="#10b981" />
                <span>{session.email || session.name || 'Connected'}</span>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
                style={{
                  padding: '5px',
                  borderRadius: '999px',
                  background: 'transparent',
                  border: 'none',
                }}
                title="Disconnect Google Account"
              >
                <LogOut size={15} color="var(--text-muted)" />
              </button>
            </div>
          ) : (
            <a
              href="/api/auth/google"
              className="btn btn-primary btn-sm"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24">
                <path
                  fill="#currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Connect Google</span>
            </a>
          )}
        </div>
      </div>
    </header>
  );
};
