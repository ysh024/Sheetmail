'use client';

import React from 'react';
import { WorkflowNodeType } from '@/lib/workflowTypes';
import {
  FileSpreadsheet,
  Globe,
  Mail,
  Filter,
  Sliders,
  MessageSquare,
  Sparkles,
  GripVertical,
  Plus,
} from 'lucide-react';

import { getAppIcon } from './AppIcons';

interface DraggablePaletteProps {
  onAddNode: (type: WorkflowNodeType) => void;
}

export interface PaletteItem {
  type: WorkflowNodeType;
  title: string;
  category: 'Triggers' | 'Logic' | 'Actions';
  color: string;
  bg: string;
  description: string;
}

export const PALETTE_ITEMS: PaletteItem[] = [
  {
    type: 'trigger_sheet',
    title: 'Google Sheets',
    category: 'Triggers',
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.15)',
    description: 'Trigger pipeline from Google Sheet rows',
  },
  {
    type: 'filter_condition',
    title: 'Filter Rules',
    category: 'Logic',
    color: '#fbbf24',
    bg: 'rgba(245, 158, 11, 0.15)',
    description: 'Continue only if row meets conditions',
  },
  {
    type: 'transform_data',
    title: 'Data Formatter',
    category: 'Logic',
    color: '#34d399',
    bg: 'rgba(16, 185, 129, 0.15)',
    description: 'Capitalize, trim, or fallback empty values',
  },
  {
    type: 'action_gmail',
    title: 'Gmail Dispatch',
    category: 'Actions',
    color: '#f87171',
    bg: 'rgba(239, 68, 68, 0.15)',
    description: 'Personalized email via Google Gmail API',
  },
  {
    type: 'action_webhook',
    title: 'External REST API',
    category: 'Actions',
    color: '#22d3ee',
    bg: 'rgba(6, 182, 212, 0.15)',
    description: 'POST / GET / PUT to external CRM, Webhook, or custom REST API',
  },
  {
    type: 'action_discord_slack',
    title: 'Discord / Slack',
    category: 'Actions',
    color: '#a78bfa',
    bg: 'rgba(168, 85, 247, 0.15)',
    description: 'Post automated channel alerts & embeds',
  },
];

export const DraggablePalette: React.FC<DraggablePaletteProps> = ({ onAddNode }) => {
  const handleDragStart = (e: React.DragEvent, type: WorkflowNodeType) => {
    e.dataTransfer.setData('application/workflow-node-type', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const categories = ['Triggers', 'Logic', 'Actions'] as const;

  return (
    <div
      className="glass-panel"
      style={{
        width: '260px',
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--bg-surface-border)',
        flexShrink: 0,
        position: 'sticky',
        top: '74px',
        maxHeight: 'calc(100vh - 100px)',
        overflowY: 'auto',
        background: 'rgba(10, 15, 29, 0.85)',
      }}
    >
      <div style={{ paddingBottom: '8px', borderBottom: '1px solid var(--bg-surface-border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
            <Sparkles size={15} color="var(--accent-primary)" />
            <span style={{ fontSize: '13.5px', fontWeight: '800', color: 'var(--text-primary)', letterSpacing: '-0.01em' }}>
              Toolbox Palette
            </span>
          </div>
          <span className="badge badge-secondary" style={{ fontSize: '10px', padding: '1px 6px' }}>
            {PALETTE_ITEMS.length} Blocks
          </span>
        </div>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: '4px 0 0', lineHeight: 1.4 }}>
          Drag onto canvas or click <strong style={{ color: 'var(--text-secondary)' }}>+</strong> to append.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {categories.map((cat) => {
          const items = PALETTE_ITEMS.filter((i) => i.category === cat);
          if (items.length === 0) return null;

          return (
            <div key={cat} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: '800',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--text-muted)',
                  paddingLeft: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                }}
              >
                {cat === 'Triggers' && '⚡ Data Triggers'}
                {cat === 'Logic' && '🔀 Logic & Rules'}
                {cat === 'Actions' && '🚀 Actions & APIs'}
              </div>

              {items.map((item) => (
                <div
                  key={item.type}
                  draggable
                  onDragStart={(e) => handleDragStart(e, item.type)}
                  onClick={() => onAddNode(item.type)}
                  className="card"
                  style={{
                    padding: '8px 10px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                    cursor: 'grab',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--bg-surface-border)',
                    background: 'rgba(255, 255, 255, 0.02)',
                    transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                    userSelect: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = item.color;
                    e.currentTarget.style.background = item.bg;
                    e.currentTarget.style.transform = 'translateX(2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--bg-surface-border)';
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                    e.currentTarget.style.transform = 'none';
                  }}
                  title={item.description}
                >
                  <div style={{ color: 'var(--text-muted)', display: 'flex' }}>
                    <GripVertical size={13} />
                  </div>

                  <div
                    style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '7px',
                      background: item.bg,
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {getAppIcon(item.type, 20)}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '12px',
                        fontWeight: '700',
                        color: 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.title}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddNode(item.type);
                    }}
                    className="btn-icon"
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '2px',
                      display: 'flex',
                    }}
                    title="Add to workflow"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};
