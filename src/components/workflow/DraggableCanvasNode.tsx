'use client';

import React, { useState } from 'react';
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
  GripVertical,
  CheckCircle2,
  AlertCircle,
  Copy,
  Sparkles,
} from 'lucide-react';

interface DraggableCanvasNodeProps {
  node: WorkflowNode;
  index: number;
  totalNodes: number;
  onEdit: (node: WorkflowNode) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (node: WorkflowNode) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onAddAfter: (index: number) => void;
  onDropFromPalette: (targetIndex: number, type: WorkflowNodeType) => void;
  onReorderDrop: (fromIndex: number, toIndex: number) => void;
}

export const DraggableCanvasNode: React.FC<DraggableCanvasNodeProps> = ({
  node,
  index,
  totalNodes,
  onEdit,
  onToggle,
  onDelete,
  onDuplicate,
  onMoveUp,
  onMoveDown,
  onAddAfter,
  onDropFromPalette,
  onReorderDrop,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const isTrigger = node.type === 'trigger_sheet' || node.type === 'trigger_webhook';

  const getNodeTheme = () => {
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

  const theme = getNodeTheme();

  // Drag & Drop handlers
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/workflow-node-index', String(index));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const paletteType = e.dataTransfer.getData('application/workflow-node-type') as WorkflowNodeType;
    if (paletteType) {
      onDropFromPalette(index + 1, paletteType);
      return;
    }

    const fromIndexStr = e.dataTransfer.getData('application/workflow-node-index');
    if (fromIndexStr) {
      const fromIndex = parseInt(fromIndexStr, 10);
      if (!isNaN(fromIndex) && fromIndex !== index) {
        onReorderDrop(fromIndex, index);
      }
    }
  };

  const getSummary = () => {
    if (node.type === 'trigger_sheet') {
      return node.config.spreadsheetName
        ? `Reads from "${node.config.spreadsheetName}" (Tab: ${node.config.sheetTabName || 'Sheet1'})`
        : 'Connect a Google Sheet data source';
    }
    if (node.type === 'action_webhook') {
      return node.config.webhookUrl
        ? `${node.config.httpMethod || 'POST'} ${node.config.webhookUrl}`
        : 'Configure external API endpoint URL & headers';
    }
    if (node.type === 'action_gmail') {
      return node.config.subjectTemplate
        ? `"${node.config.subjectTemplate}"`
        : 'Configure email subject & personalized body';
    }
    if (node.type === 'filter_condition') {
      const conds = node.config.filterConditions || [];
      return conds.length > 0
        ? `Filter: ${conds.map((c) => `${c.field} ${c.operator} "${c.value}"`).join(', ')}`
        : 'Add conditions to filter qualified rows';
    }
    if (node.type === 'transform_data') {
      return `Format field [${node.config.transformField || 'Name'}] (${node.config.transformType || 'capitalize'})`;
    }
    if (node.type === 'action_discord_slack') {
      return node.config.channelWebhookUrl
        ? `Alert to channel: ${node.config.channelWebhookUrl.substring(0, 32)}...`
        : 'Post automated notifications to Discord / Slack';
    }
    return node.subtitle;
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        maxWidth: '720px',
      }}
    >
      {/* Node Card */}
      <div
        draggable={!isTrigger}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="card"
        style={{
          width: '100%',
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          position: 'relative',
          opacity: node.isEnabled ? 1 : 0.5,
          border: isDragOver
            ? '2px dashed var(--accent-primary)'
            : node.isEnabled
            ? `1px solid ${theme.color}40`
            : '1px solid var(--bg-surface-border)',
          borderLeft: node.isEnabled ? `4px solid ${theme.color}` : '4px solid var(--text-muted)',
          background: node.isEnabled ? 'rgba(12, 18, 34, 0.9)' : 'rgba(12, 18, 34, 0.4)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          boxShadow: node.isEnabled ? `0 10px 30px -10px ${theme.bg}` : 'none',
          transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          cursor: isTrigger ? 'pointer' : 'grab',
          borderRadius: 'var(--radius-lg)',
        }}
        onClick={() => onEdit(node)}
      >
        {/* Node Top Socket Port */}
        {index > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '-7px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '14px',
              height: '14px',
              borderRadius: '50%',
              background: 'var(--bg-main)',
              border: `2px solid ${theme.color}`,
              boxShadow: `0 0 10px ${theme.color}`,
              zIndex: 3,
            }}
          />
        )}

        {/* Node Body Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: 0 }}>
            {/* Drag Grip */}
            {!isTrigger && (
              <div
                style={{ color: 'var(--text-muted)', cursor: 'grab', display: 'flex', padding: '2px', flexShrink: 0 }}
                onClick={(e) => e.stopPropagation()}
                title="Drag to reorder step"
              >
                <GripVertical size={16} />
              </div>
            )}

            {/* Icon */}
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '11px',
                background: theme.bg,
                color: theme.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxShadow: `0 2px 12px ${theme.bg}`,
              }}
            >
              {theme.icon}
            </div>

            {/* Details */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: '800',
                    letterSpacing: '0.05em',
                    padding: '2px 7px',
                    borderRadius: '4px',
                    background: theme.bg,
                    color: theme.color,
                    flexShrink: 0,
                  }}
                >
                  {theme.label}
                </span>
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: '800',
                    color: 'var(--text-primary)',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    minWidth: 0,
                  }}
                >
                  {node.title}
                </span>
              </div>
              <p
                style={{
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  margin: '3px 0 0',
                  fontFamily: node.type === 'action_webhook' ? 'var(--font-mono)' : 'inherit',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  minWidth: 0,
                }}
              >
                {getSummary()}
              </p>
            </div>
          </div>

          {/* Action Toolbar */}
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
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
                <button
                  onClick={() => onDuplicate(node)}
                  className="btn btn-secondary btn-icon"
                  style={{ width: '28px', height: '28px', padding: 0 }}
                  title="Duplicate step"
                >
                  <Copy size={13} />
                </button>
              </>
            )}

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

            <button
              onClick={() => onEdit(node)}
              className="btn btn-secondary btn-icon"
              style={{ width: '28px', height: '28px', padding: 0, color: theme.color }}
              title="Configure step parameters"
            >
              <Settings size={14} />
            </button>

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

        {/* Node Bottom Socket Port */}
        {index < totalNodes - 1 && (
          <div
            style={{
              position: 'absolute',
              bottom: '-7px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '14px',
              height: '14px',
              borderRadius: '50%',
              background: 'var(--bg-main)',
              border: `2px solid ${theme.color}`,
              boxShadow: `0 0 10px ${theme.color}`,
              zIndex: 3,
            }}
          />
        )}
      </div>

      {/* Animated Connector Cable & Add Step Button */}
      {index < totalNodes - 1 && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            position: 'relative',
            padding: '10px 0',
          }}
        >
          <div
            style={{
              width: '2px',
              height: '22px',
              background: 'linear-gradient(180deg, rgba(99, 102, 241, 0.8), rgba(99, 102, 241, 0.25))',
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
              background: 'var(--bg-surface-elevated)',
              border: '1px solid var(--accent-primary)',
              color: 'var(--accent-primary)',
              boxShadow: '0 0 12px rgba(99, 102, 241, 0.4)',
              transition: 'all 0.18s ease',
              zIndex: 2,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.25)';
              e.currentTarget.style.background = 'var(--accent-primary)';
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'none';
              e.currentTarget.style.background = 'var(--bg-surface-elevated)';
              e.currentTarget.style.color = 'var(--accent-primary)';
            }}
            title="Insert step here or drop element from palette"
          >
            <Plus size={14} />
          </button>

          <div
            style={{
              width: '2px',
              height: '22px',
              background: 'linear-gradient(180deg, rgba(99, 102, 241, 0.25), rgba(99, 102, 241, 0.8))',
            }}
          />
        </div>
      )}
    </div>
  );
};
