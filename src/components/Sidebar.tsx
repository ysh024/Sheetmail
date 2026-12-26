'use client';

import React from 'react';
import {
  Workflow,
  BarChart3,
  FileSpreadsheet,
  BookTemplate,
  Settings,
  Mail,
  CheckCircle2,
  AlertCircle,
  LogOut,
  Zap,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';
import { UserSession } from '@/lib/types';

export type ActiveTabType = 'workflow' | 'campaigns' | 'sheets' | 'templates' | 'settings';

interface SidebarProps {
  activeTab: ActiveTabType;
  onSelectTab: (tab: ActiveTabType) => void;
  session: UserSession | null;
  config: { hasGoogleEnv: boolean; isSupabaseConfigured: boolean };
  onOpenEnvModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  session,
  config,
  onOpenEnvModal,
}) => {
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.reload();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const navItems = [
    {
      id: 'workflow' as ActiveTabType,
      label: 'Automation Flow',
      icon: Workflow,
      badge: 'Active',
      badgeColor: 'badge-primary',
    },
    {
      id: 'campaigns' as ActiveTabType,
      label: 'Campaigns & Logs',
      icon: BarChart3,
    },
    {
      id: 'sheets' as ActiveTabType,
      label: 'Sheets Explorer',
      icon: FileSpreadsheet,
    },
    {
      id: 'templates' as ActiveTabType,
      label: 'Template Library',
      icon: BookTemplate,
    },
    {
      id: 'settings' as ActiveTabType,
      label: 'System & DB',
      icon: Settings,
    },
  ];

  return (
    <aside className="sidebar-container">
      {/* Brand Header */}
      <div
        style={{
          padding: '22px 20px',
          borderBottom: '1px solid var(--bg-surface-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <div
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            background: 'var(--accent-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 15px var(--accent-primary-glow)',
            flexShrink: 0,
          }}
        >
          <Mail size={20} color="#ffffff" />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '17px', fontWeight: '800', letterSpacing: '-0.02em' }}>
              Sheet<span style={{ color: 'var(--accent-primary)' }}>Mail</span>
            </span>
            <span className="badge badge-primary" style={{ fontSize: '10px', padding: '1px 6px' }}>
              PRO
            </span>
          </div>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
            Gmail & Sheets Automation
          </p>
        </div>
      </div>

      {/* Main Navigation Menu */}
      <div style={{ padding: '16px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div
          style={{
            fontSize: '11px',
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--text-muted)',
            padding: '4px 8px 8px',
          }}
        >
          Automation Pipeline
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} color={isActive ? 'var(--accent-primary)' : 'currentColor'} />
              <span style={{ flex: 1 }}>{item.label}</span>
              {item.badge && (
                <span className={`badge ${item.badgeColor}`} style={{ fontSize: '10px', padding: '2px 6px' }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Status & Connection Card */}
      <div
        style={{
          margin: '12px',
          padding: '14px',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--bg-surface-border)',
          borderRadius: 'var(--radius-md)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            System Health
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                background: config.isSupabaseConfigured && session?.isAuthenticated ? '#10b981' : '#f59e0b',
                display: 'inline-block',
              }}
            />
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              {session?.isAuthenticated ? 'Online' : 'Standby'}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11.5px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
            <span>Supabase DB:</span>
            <span style={{ color: config.isSupabaseConfigured ? '#34d399' : '#fbbf24', fontWeight: '600' }}>
              {config.isSupabaseConfigured ? 'Connected' : 'Missing'}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
            <span>Gmail Engine:</span>
            <span style={{ color: session?.isAuthenticated ? '#34d399' : '#94a3b8', fontWeight: '600' }}>
              {session?.isAuthenticated ? 'Authorized' : 'Signed Out'}
            </span>
          </div>
        </div>
      </div>

      {/* User Footer Card */}
      <div
        style={{
          padding: '16px 14px',
          borderTop: '1px solid var(--bg-surface-border)',
          background: 'rgba(0, 0, 0, 0.25)',
        }}
      >
        {session?.isAuthenticated ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              {session.picture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={session.picture}
                  alt={session.name || 'User'}
                  style={{ width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0 }}
                />
              ) : (
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--accent-gradient)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '13px',
                    fontWeight: '700',
                  }}
                >
                  {(session.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#ffffff',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {session.name || session.email}
                </div>
                <div
                  style={{
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {session.email}
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="btn btn-secondary btn-sm"
              style={{ padding: '6px', borderRadius: '8px' }}
              title="Logout"
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <a
            href="/api/auth/google"
            className="btn btn-primary"
            style={{ width: '100%', fontSize: '13px', padding: '9px 12px' }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Connect Google</span>
          </a>
        )}
      </div>
    </aside>
  );
};
