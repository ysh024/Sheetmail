'use client';

import React, { useEffect, useRef, useState } from 'react';
import { WorkflowNodeType, WorkflowNode } from '@/lib/workflowTypes';
import { getAppIcon } from './AppIcons';
import {
  Plus,
  Play,
  Settings,
  Power,
  Copy,
  Trash2,
  LayoutGrid,
  ZoomIn,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

export interface ContextMenuState {
  isOpen: boolean;
  x: number;
  y: number;
  canvasX: number;
  canvasY: number;
  targetNode?: WorkflowNode | null;
  targetIndex?: number;
}

interface CanvasContextMenuProps {
  menuState: ContextMenuState;
  onClose: () => void;
  onAddNodeAt: (type: WorkflowNodeType, pos: { x: number; y: number }) => void;
  onSelectNode: (node: WorkflowNode) => void;
  onToggleNode: (id: string) => void;
  onDuplicateNode: (node: WorkflowNode) => void;
  onDeleteNode: (id: string) => void;
  onAutoAlign: () => void;
  onResetZoom: () => void;
  onRunWorkflow: () => void;
}

const MODULE_CHOICES: {
  type: WorkflowNodeType;
  title: string;
  category: string;
  badge: string;
  color: string;
}[] = [
  {
    type: 'action_gmail',
    title: 'Gmail Email Dispatch',
    category: 'Actions',
    badge: 'Email',
    color: '#EF4444',
  },
  {
    type: 'action_webhook',
    title: 'External REST API / Webhook',
    category: 'Actions',
    badge: 'API',
    color: '#06B6D4',
  },
  {
    type: 'action_discord_slack',
    title: 'Discord / Slack Alert',
    category: 'Actions',
    badge: 'Alert',
    color: '#8B5CF6',
  },
  {
    type: 'filter_condition',
    title: 'Filter Qualified Rows',
    category: 'Logic',
    badge: 'Filter',
    color: '#F59E0B',
  },
  {
    type: 'transform_data',
    title: 'Data Formatter & Variables',
    category: 'Logic',
    badge: 'Format',
    color: '#10B981',
  },
  {
    type: 'trigger_sheet',
    title: 'Google Sheets Trigger',
    category: 'Trigger',
    badge: 'Trigger',
    color: '#10B981',
  },
];

export const CanvasContextMenu: React.FC<CanvasContextMenuProps> = ({
  menuState,
  onClose,
  onAddNodeAt,
  onSelectNode,
  onToggleNode,
  onDuplicateNode,
  onDeleteNode,
  onAutoAlign,
  onResetZoom,
  onRunWorkflow,
}) => {
  const [showAddSubmenu, setShowAddSubmenu] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuState.isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuState.isOpen, onClose]);

  if (!menuState.isOpen) return null;

  const { targetNode } = menuState;
  const isTrigger = targetNode?.type === 'trigger_sheet' || targetNode?.type === 'trigger_webhook';

  // Calculate clamped positioning so menu doesn't overflow screen edges
  const menuWidth = 240;
  const menuHeight = targetNode ? 220 : 260;
  const posX = Math.min(menuState.x, window.innerWidth - menuWidth - 20);
  const posY = Math.min(menuState.y, window.innerHeight - menuHeight - 20);

  return (
    <div
      ref={menuRef}
      className="animate-scale-in"
      style={{
        position: 'fixed',
        left: `${posX}px`,
        top: `${posY}px`,
        width: `${menuWidth}px`,
        background: 'rgba(10, 15, 29, 0.95)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        border: '1px solid var(--bg-surface-border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: '0 20px 50px -10px rgba(0, 0, 0, 0.8), 0 0 30px rgba(99, 102, 241, 0.25)',
        padding: '6px',
        zIndex: 1000,
        userSelect: 'none',
      }}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {/* Node-specific context menu */}
      {targetNode ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          {/* Header identifying target module */}
          <div
            style={{
              padding: '6px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              borderBottom: '1px solid var(--bg-surface-border)',
              marginBottom: '4px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center' }}>
              {getAppIcon(targetNode.type, 18)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: '800',
                  color: 'var(--text-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {targetNode.title}
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              onSelectNode(targetNode);
              onClose();
            }}
            className="context-menu-item"
          >
            <Settings size={14} color="var(--accent-primary)" />
            <span>Configure Settings</span>
          </button>

          <button
            onClick={() => {
              onToggleNode(targetNode.id);
              onClose();
            }}
            className="context-menu-item"
          >
            <Power size={14} color={targetNode.isEnabled ? '#34d399' : '#64748b'} />
            <span>{targetNode.isEnabled ? 'Disable Module' : 'Enable Module'}</span>
          </button>

          {!isTrigger && (
            <>
              <button
                onClick={() => {
                  onDuplicateNode(targetNode);
                  onClose();
                }}
                className="context-menu-item"
              >
                <Copy size={14} color="#38bdf8" />
                <span>Duplicate Module</span>
              </button>

              <button
                onClick={() => {
                  onDeleteNode(targetNode.id);
                  onClose();
                }}
                className="context-menu-item"
                style={{ color: '#f87171' }}
              >
                <Trash2 size={14} />
                <span>Delete Module</span>
              </button>
            </>
          )}
        </div>
      ) : (
        /* Workspace Canvas Context Menu */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <div
            style={{
              padding: '6px 10px 4px',
              fontSize: '10px',
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--text-muted)',
              borderBottom: '1px solid var(--bg-surface-border)',
              marginBottom: '4px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span>Workspace Actions</span>
            <span style={{ color: 'var(--accent-primary)' }}>2D Canvas</span>
          </div>

          {/* Add Module with Hover Expand or Direct Options */}
          <div
            style={{ position: 'relative' }}
            onMouseEnter={() => setShowAddSubmenu(true)}
            onMouseLeave={() => setShowAddSubmenu(false)}
          >
            <button
              className="context-menu-item"
              style={{ justifyContent: 'space-between' }}
              onClick={() => setShowAddSubmenu((s) => !s)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Plus size={15} color="var(--accent-primary)" />
                <span style={{ fontWeight: '700' }}>Add App Module</span>
              </div>
              <ChevronRight size={14} color="var(--text-muted)" />
            </button>

            {/* Submenu of Modules */}
            {showAddSubmenu && (
              <div
                className="animate-scale-in"
                style={{
                  position: 'absolute',
                  left: '100%',
                  top: '-4px',
                  width: '220px',
                  background: 'rgba(10, 15, 29, 0.98)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid var(--bg-surface-border)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.8)',
                  padding: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  zIndex: 1010,
                }}
              >
                {MODULE_CHOICES.map((m) => (
                  <button
                    key={m.type}
                    onClick={() => {
                      onAddNodeAt(m.type, {
                        x: menuState.canvasX,
                        y: menuState.canvasY,
                      });
                      onClose();
                    }}
                    className="context-menu-item"
                    style={{ padding: '6px 8px' }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {getAppIcon(m.type, 20)}
                    </div>
                    <span style={{ flex: 1, textAlign: 'left', fontSize: '12px' }}>{m.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={() => {
              onAutoAlign();
              onClose();
            }}
            className="context-menu-item"
          >
            <LayoutGrid size={14} color="#38bdf8" />
            <span>Auto-Align Modules</span>
          </button>

          <button
            onClick={() => {
              onResetZoom();
              onClose();
            }}
            className="context-menu-item"
          >
            <ZoomIn size={14} color="#a78bfa" />
            <span>Reset Zoom (100%)</span>
          </button>

          <div style={{ height: '1px', background: 'var(--bg-surface-border)', margin: '4px 0' }} />

          <button
            onClick={() => {
              onRunWorkflow();
              onClose();
            }}
            className="context-menu-item"
            style={{ color: 'var(--accent-primary)', fontWeight: '700' }}
          >
            <Play size={14} fill="currentColor" />
            <span>Run Automation Pipeline</span>
          </button>
        </div>
      )}

      <style jsx>{`
        .context-menu-item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 7px 10px;
          border-radius: var(--radius-sm);
          font-size: 12.5px;
          font-weight: 600;
          color: var(--text-primary);
          background: transparent;
          border: none;
          cursor: pointer;
          transition: all 0.15s ease;
          text-align: left;
        }
        .context-menu-item:hover {
          background: rgba(99, 102, 241, 0.15);
          color: #ffffff;
        }
      `}</style>
    </div>
  );
};
