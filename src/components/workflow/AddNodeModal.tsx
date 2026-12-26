'use client';

import React from 'react';
import { WorkflowNodeType, WorkflowNode } from '@/lib/workflowTypes';
import {
  X,
  Globe,
  Mail,
  Filter,
  Sliders,
  MessageSquare,
  Sparkles,
  Zap,
} from 'lucide-react';

import { getAppIcon } from './AppIcons';

interface AddNodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectType: (type: WorkflowNodeType) => void;
}

interface StepOption {
  type: WorkflowNodeType;
  category: 'Actions & Integrations' | 'Logic & Filters' | 'Data Formatters';
  title: string;
  description: string;
  badge: string;
  color: string;
  accentBg: string;
}

const STEP_OPTIONS: StepOption[] = [
  {
    type: 'action_gmail',
    category: 'Actions & Integrations',
    title: 'Gmail Email Dispatch',
    description: 'Send personalized emails to each row via your connected Google Workspace or Gmail account.',
    badge: 'Core',
    color: '#f87171',
    accentBg: 'rgba(239, 68, 68, 0.15)',
  },
  {
    type: 'action_webhook',
    category: 'Actions & Integrations',
    title: 'External REST API / Webhook',
    description: 'Trigger any external REST API, CRM endpoint, or custom webhook with dynamic JSON payload & custom headers.',
    badge: 'Popular',
    color: '#22d3ee',
    accentBg: 'rgba(6, 182, 212, 0.15)',
  },
  {
    type: 'action_discord_slack',
    category: 'Actions & Integrations',
    title: 'Discord / Slack Webhook',
    description: 'Post automated notifications or rich embeds into your team channel when emails or events fire.',
    badge: 'Team Alert',
    color: '#a78bfa',
    accentBg: 'rgba(168, 85, 247, 0.15)',
  },
  {
    type: 'filter_condition',
    category: 'Logic & Filters',
    title: 'Only Continue If... (Filter Rules)',
    description: 'Check row values before continuing (e.g. Email contains @gmail.com or Status == Active). Drops unmatched rows.',
    badge: 'Logic',
    color: '#fbbf24',
    accentBg: 'rgba(245, 158, 11, 0.15)',
  },
  {
    type: 'transform_data',
    category: 'Data Formatters',
    title: 'Formatter & Fallback Values',
    description: 'Clean names, capitalize first letters, trim whitespace, or insert default fallback values when empty.',
    badge: 'Utility',
    color: '#34d399',
    accentBg: 'rgba(16, 185, 129, 0.15)',
  },
];

export const AddNodeModal: React.FC<AddNodeModalProps> = ({
  isOpen,
  onClose,
  onSelectType,
}) => {
  if (!isOpen) return null;

  const categories = ['Actions & Integrations', 'Logic & Filters', 'Data Formatters'] as const;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(3, 7, 18, 0.82)',
        backdropFilter: 'blur(8px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div
        className="glass-panel animate-scale-in"
        style={{
          width: '100%',
          maxWidth: '680px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px rgba(99, 102, 241, 0.25)',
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
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(99, 102, 241, 0.2)',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Zap size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: '800', margin: 0 }}>Add Step to Workflow</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>
                Choose an action, filter rule, or external API integration
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn btn-secondary btn-icon"
            style={{ width: '32px', height: '32px', padding: 0 }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '22px' }}>
          {categories.map((cat) => {
            const items = STEP_OPTIONS.filter((opt) => opt.category === cat);
            return (
              <div key={cat}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--text-muted)',
                    display: 'block',
                    marginBottom: '10px',
                  }}
                >
                  {cat}
                </span>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {items.map((opt) => (
                    <div
                      key={opt.type}
                      onClick={() => {
                        onSelectType(opt.type);
                        onClose();
                      }}
                      className="card"
                      style={{
                        padding: '14px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '14px',
                        cursor: 'pointer',
                        transition: 'all 0.18s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = opt.color;
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = `0 6px 20px -4px ${opt.accentBg}`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'var(--bg-surface-border)';
                        e.currentTarget.style.transform = 'none';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      <div
                        style={{
                          width: '44px',
                          height: '44px',
                          borderRadius: 'var(--radius-md)',
                          background: opt.accentBg,
                          color: opt.color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        {getAppIcon(opt.type, 26)}
                      </div>

                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontSize: '14.5px', fontWeight: '700', color: 'var(--text-primary)' }}>
                            {opt.title}
                          </span>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: '700',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background: opt.accentBg,
                              color: opt.color,
                            }}
                          >
                            {opt.badge}
                          </span>
                        </div>
                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
                          {opt.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
