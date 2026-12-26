'use client';

import React from 'react';
import { WorkflowNode, WorkflowNodeType } from '@/lib/workflowTypes';
import {
  FileSpreadsheet,
  Globe,
  Mail,
  Filter,
  Sliders,
  MessageSquare,
  Settings,
  Trash2,
  Power,
  ChevronDown,
  ChevronUp,
  Plus,
  Play,
  ArrowDown,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

interface NodeCardProps {
  node: WorkflowNode;
  index: number;
  totalNodes: number;
  onEdit: (node: WorkflowNode) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onAddAfter: (index: number) => void;
}

export const NodeCard: React.FC<NodeCardProps> = ({
  node,
  index,
  totalNodes,
  onEdit,
  onToggle,
  onDelete,
  onMoveUp,
  onMoveDown,
  onAddAfter,
}) => {
  const isTrigger = node.type === 'trigger_sheet' || node.type === 'trigger_webhook';

  const getNodeBadge = () => {
    switch (node.type) {
      case 'trigger_sheet':
        return { label: 'TRIGGER 1', color: '#818cf8', bg: 'rgba(99, 102, 241, 0.15)', icon: <FileSpreadsheet size={20} /> };
      case 'action_webhook':
        return { label: `ACTION ${index + 1}`, color: '#22d3ee', bg: 'rgba(6, 182, 212, 0.15)', icon: <Globe size={20} /> };
      case 'action_gmail':
        return { label: `ACTION ${index + 1}`, color: '#f87171', bg: 'rgba(239, 68, 68, 0.15)', icon: <Mail size={20} /> };
      case 'filter_condition':
        return { label: `FILTER ${index + 1}`, color: '#fbbf24', bg: 'rgba(245, 158, 11, 0.15)', icon: <Filter size={20} /> };
      case 'transform_data':
        return { label: `TRANSFORM ${index + 1}`, color: '#34d399', bg: 'rgba(16, 185, 129, 0.15)', icon: <Sliders size={20} /> };
      case 'action_discord_slack':
        return { label: `ALERT ${index + 1}`, color: '#a78bfa', bg: 'rgba(168, 85, 247, 0.15)', icon: <MessageSquare size={20} /> };
      default:
        return { label: `STEP ${index + 1}`, color: '#cbd5e1', bg: 'rgba(255, 255, 255, 0.1)', icon: <Sparkles size={20} /> };
    }
  };

  const badge = getNodeBadge();

  // Summary preview string based on config
  const getSummary = () => {
    if (node.type === 'trigger_sheet') {
      return node.config.spreadsheetName
        ? `Reads rows from "${node.config.spreadsheetName}" (Tab: ${node.config.sheetTabName || 'Sheet1'})`
        : 'Connect a Google Spreadsheet to trigger this automation';
    }
    if (node.type === 'action_webhook') {
      return node.config.webhookUrl
        ? `${node.config.httpMethod || 'POST'} ${node.config.webhookUrl}`
        : 'Configure external API endpoint URL & payload';
    }
    if (node.type === 'action_gmail') {
      return node.config.subjectTemplate
        ? `Subject: "${node.config.subjectTemplate}"`
        : 'Compose email subject and personalized body template';
    }
    if (node.type === 'filter_condition') {
      const conds = node.config.filterConditions || [];
      return conds.length > 0
        ? `Continue only if ${conds.map((c) => `${c.field} ${c.operator} "${c.value}"`).join(' AND ')}`
        : 'Set up filtering conditions to drop unmatched rows';
    }
    if (node.type === 'transform_data') {
      return `Format field [${node.config.transformField || 'Name'}] (${node.config.transformType || 'capitalize'})`;
    }
    if (node.type === 'action_discord_slack') {
      return node.config.channelWebhookUrl
        ? `Webhook Alert to channel: ${node.config.channelWebhookUrl.substring(0, 35)}...`
        : 'Post automated notification to Discord or Slack channel';
    }
    return node.subtitle;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
      {/* Visual Node Card */}
      <div
        className="card"
        style={{
          width: '100%',
          maxWidth: '680px',
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          position: 'relative',
          opacity: node.isEnabled ? 1 : 0.5,
          border: node.isEnabled ? `1px solid ${badge.color}35` : '1px solid var(--bg-surface-border)',
          background: node.isEnabled ? 'rgba(15, 23, 42, 0.75)' : 'rgba(15, 23, 42, 0.35)',
          boxShadow: node.isEnabled ? `0 8px 25px -6px ${badge.bg}` : 'none',
          transition: 'all 0.2s ease',
          cursor: 'pointer',
        }}
        onClick={() => onEdit(node)}
      >
        {/* Node Top Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Step Icon */}
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: 'var(--radius-md)',
                background: badge.bg,
                color: badge.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {badge.icon}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: '800',
                    letterSpacing: '0.05em',
                    padding: '2px 7px',
                    borderRadius: '4px',
                    background: badge.bg,
                    color: badge.color,
                  }}
                >
                  {badge.label}
                </span>
                <span style={{ fontSize: '15px', fontWeight: '800', color: 'var(--text-primary)' }}>
                  {node.title}
                </span>
              </div>
              <p
                style={{
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  margin: '3px 0 0',
                  fontFamily: node.type === 'action_webhook' ? 'monospace' : 'inherit',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  maxWidth: '440px',
                }}
              >
                {getSummary()}
              </p>
            </div>
          </div>

          {/* Action Tools */}
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Move Up/Down */}
            {!isTrigger && (
              <>
                <button
                  onClick={() => onMoveUp(index)}
                  disabled={index <= 1}
                  className="btn btn-secondary btn-icon"
                  style={{ width: '28px', height: '28px', padding: 0, opacity: index <= 1 ? 0.3 : 1 }}
                  title="Move step up"
                >
                  <ChevronUp size={14} />
                </button>
                <button
                  onClick={() => onMoveDown(index)}
                  disabled={index >= totalNodes - 1}
                  className="btn btn-secondary btn-icon"
                  style={{ width: '28px', height: '28px', padding: 0, opacity: index >= totalNodes - 1 ? 0.3 : 1 }}
                  title="Move step down"
                >
                  <ChevronDown size={14} />
                </button>
              </>
            )}

            {/* Toggle Enable/Disable */}
            <button
              onClick={() => onToggle(node.id)}
              className="btn btn-secondary btn-icon"
              style={{
                width: '28px',
                height: '28px',
                padding: 0,
                color: node.isEnabled ? '#34d399' : 'var(--text-muted)',
              }}
              title={node.isEnabled ? 'Disable step' : 'Enable step'}
            >
              <Power size={14} />
            </button>

            {/* Edit */}
            <button
              onClick={() => onEdit(node)}
              className="btn btn-secondary btn-icon"
              style={{ width: '28px', height: '28px', padding: 0, color: 'var(--accent-primary)' }}
              title="Configure step"
            >
              <Settings size={14} />
            </button>

            {/* Delete (only for non-trigger nodes) */}
            {!isTrigger && (
              <button
                onClick={() => onDelete(node.id)}
                className="btn btn-secondary btn-icon"
                style={{ width: '28px', height: '28px', padding: 0, color: '#f87171' }}
                title="Delete step"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Animated Flow Connector & (+) Button in between */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          padding: '12px 0',
        }}
      >
        <div
          style={{
            width: '2px',
            height: '24px',
            background: 'linear-gradient(180deg, rgba(99, 102, 241, 0.6), rgba(99, 102, 241, 0.2))',
          }}
        />

        <button
          onClick={() => onAddAfter(index)}
          className="btn btn-secondary btn-icon"
          style={{
            width: '26px',
            height: '26px',
            borderRadius: '50%',
            padding: 0,
            background: 'var(--bg-surface)',
            border: '1px solid var(--accent-primary)',
            color: 'var(--accent-primary)',
            boxShadow: '0 0 10px rgba(99, 102, 241, 0.3)',
            transition: 'all 0.2s ease',
            zIndex: 2,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.2)';
            e.currentTarget.style.background = 'var(--accent-primary)';
            e.currentTarget.style.color = '#fff';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'none';
            e.currentTarget.style.background = 'var(--bg-surface)';
            e.currentTarget.style.color = 'var(--accent-primary)';
          }}
          title="Insert new step here"
        >
          <Plus size={14} />
        </button>

        <div
          style={{
            width: '2px',
            height: '24px',
            background: 'linear-gradient(180deg, rgba(99, 102, 241, 0.2), rgba(99, 102, 241, 0.6))',
          }}
        />
      </div>
    </div>
  );
};
