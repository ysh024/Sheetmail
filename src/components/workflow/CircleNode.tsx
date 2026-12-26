'use client';

import React, { useState, useRef, useEffect } from 'react';
import { WorkflowNode } from '@/lib/workflowTypes';
import { getAppIcon } from './AppIcons';
import { Settings, Power, Trash2, Copy, Plus, ArrowRight } from 'lucide-react';

interface CircleNodeProps {
  node: WorkflowNode;
  index: number;
  totalNodes: number;
  isSelected: boolean;
  zoom?: number;
  isConnectingSource?: boolean;
  isConnectingTargetCandidate?: boolean;
  onSelect: (node: WorkflowNode) => void;
  onPositionChange: (id: string, pos: { x: number; y: number }) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onDuplicate: (node: WorkflowNode) => void;
  onAddNext: (nodeId: string) => void;
  onStartConnecting?: (nodeId: string) => void;
  onCompleteConnecting?: (targetNodeId: string) => void;
  onContextMenu?: (e: React.MouseEvent, node: WorkflowNode, index: number) => void;
  canvasRef: React.RefObject<HTMLDivElement | null>;
}

export const CircleNode: React.FC<CircleNodeProps> = ({
  node,
  index,
  totalNodes,
  isSelected,
  zoom = 1,
  isConnectingSource = false,
  isConnectingTargetCandidate = false,
  onSelect,
  onPositionChange,
  onToggle,
  onDelete,
  onDuplicate,
  onAddNext,
  onStartConnecting,
  onCompleteConnecting,
  onContextMenu,
  canvasRef,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const hasDraggedRef = useRef(false);
  const dragStartRef = useRef<{ startX: number; startY: number; initialX: number; initialY: number }>({
    startX: 0,
    startY: 0,
    initialX: 0,
    initialY: 0,
  });

  const position = node.position || { x: 120 + index * 220, y: 240 };

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only left click initiates drag
    if (e.button !== 0) return;
    e.stopPropagation();

    hasDraggedRef.current = false;
    setIsDragging(true);
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initialX: position.x,
      initialY: position.y,
    };
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = (e.clientX - dragStartRef.current.startX) / zoom;
      const dy = (e.clientY - dragStartRef.current.startY) / zoom;

      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        hasDraggedRef.current = true;
      }

      const newX = Math.max(30, Math.min(2400, dragStartRef.current.initialX + dx));
      const newY = Math.max(30, Math.min(1600, dragStartRef.current.initialY + dy));
      onPositionChange(node.id, { x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, node.id, zoom, onPositionChange]);

  const handleModuleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasDraggedRef.current) {
      hasDraggedRef.current = false;
      return;
    }

    if (isConnectingTargetCandidate && onCompleteConnecting) {
      onCompleteConnecting(node.id);
      return;
    }

    onSelect(node);
  };

  const getNodeThemeColor = () => {
    switch (node.type) {
      case 'trigger_sheet':
        return { color: '#10B981', border: '#059669', glow: 'rgba(16, 185, 129, 0.45)', label: 'Sheets' };
      case 'action_gmail':
        return { color: '#EF4444', border: '#DC2626', glow: 'rgba(239, 68, 68, 0.45)', label: 'Gmail' };
      case 'action_webhook':
        return { color: '#06B6D4', border: '#0891B2', glow: 'rgba(6, 182, 212, 0.45)', label: 'API / Webhook' };
      case 'filter_condition':
        return { color: '#F59E0B', border: '#D97706', glow: 'rgba(245, 158, 11, 0.45)', label: 'Filter' };
      case 'transform_data':
        return { color: '#34D399', border: '#10B981', glow: 'rgba(52, 211, 153, 0.45)', label: 'Formatter' };
      case 'action_discord_slack':
        return { color: '#8B5CF6', border: '#7C3AED', glow: 'rgba(139, 92, 246, 0.45)', label: 'Discord/Slack' };
      default:
        return { color: '#6366F1', border: '#4F46E5', glow: 'rgba(99, 102, 241, 0.45)', label: 'Action' };
    }
  };

  const theme = getNodeThemeColor();
  const isTrigger = node.type === 'trigger_sheet' || node.type === 'trigger_webhook';

  return (
    <div
      style={{
        position: 'absolute',
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: 'translate(-50%, -50%)',
        userSelect: 'none',
        zIndex: isDragging ? 35 : isConnectingSource ? 32 : isSelected ? 25 : 12,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Action Toolbar on Hover/Selected */}
      {(isHovered || isSelected) && !isConnectingTargetCandidate && (
        <div
          className="animate-fade-in"
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginBottom: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 6px',
            background: 'rgba(10, 14, 26, 0.95)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--bg-surface-border)',
            borderRadius: 'var(--radius-full)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.6)',
            whiteSpace: 'nowrap',
            zIndex: 40,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => onSelect(node)}
            className="btn btn-secondary btn-icon"
            style={{ width: '26px', height: '26px', padding: 0, color: theme.color }}
            title="Configure Module Settings"
          >
            <Settings size={13} />
          </button>

          <button
            onClick={() => onToggle(node.id)}
            className="btn btn-secondary btn-icon"
            style={{
              width: '26px',
              height: '26px',
              padding: 0,
              color: node.isEnabled ? '#34d399' : 'var(--text-muted)',
            }}
            title={node.isEnabled ? 'Disable Module' : 'Enable Module'}
          >
            <Power size={13} />
          </button>

          {!isTrigger && (
            <>
              <button
                onClick={() => onDuplicate(node)}
                className="btn btn-secondary btn-icon"
                style={{ width: '26px', height: '26px', padding: 0 }}
                title="Duplicate Module"
              >
                <Copy size={12} />
              </button>
              <button
                onClick={() => onDelete(node.id)}
                className="btn btn-secondary btn-icon"
                style={{ width: '26px', height: '26px', padding: 0, color: '#f87171' }}
                title="Delete Module"
              >
                <Trash2 size={13} />
              </button>
            </>
          )}

          <button
            onClick={() => onAddNext(node.id)}
            className="btn btn-primary btn-icon"
            style={{ width: '26px', height: '26px', padding: 0 }}
            title="Add & Connect Next App Module"
          >
            <Plus size={13} strokeWidth={2.5} />
          </button>
        </div>
      )}

      {/* Target Candidate Connection Drop Indicator */}
      {isConnectingTargetCandidate && (
        <div
          className="animate-pulse"
          style={{
            position: 'absolute',
            top: '-26px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#06b6d4',
            color: '#ffffff',
            fontSize: '10px',
            fontWeight: '800',
            padding: '2px 8px',
            borderRadius: 'var(--radius-full)',
            whiteSpace: 'nowrap',
            boxShadow: '0 0 12px rgba(6, 182, 212, 0.8)',
            zIndex: 45,
            pointerEvents: 'none',
          }}
        >
          Click to Connect Here ➔
        </div>
      )}

      {/* Main Circle Bubble Module */}
      <div
        onMouseDown={handleMouseDown}
        onClick={handleModuleClick}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onContextMenu?.(e, node, index);
        }}
        style={{
          width: '76px',
          height: '76px',
          borderRadius: '50%',
          background: node.isEnabled ? 'rgba(15, 23, 42, 0.95)' : 'rgba(15, 23, 42, 0.45)',
          border: isConnectingSource
            ? '3px solid #38bdf8'
            : isConnectingTargetCandidate
            ? '3px dashed #06b6d4'
            : isSelected
            ? `3px solid ${theme.color}`
            : isHovered
            ? `2.5px solid ${theme.color}`
            : `2px solid ${node.isEnabled ? theme.border : 'rgba(255, 255, 255, 0.15)'}`,
          boxShadow: isConnectingSource
            ? '0 0 30px rgba(56, 189, 248, 0.8), inset 0 0 12px rgba(56, 189, 248, 0.5)'
            : isConnectingTargetCandidate
            ? '0 0 25px rgba(6, 182, 212, 0.8)'
            : isSelected
            ? `0 0 28px ${theme.glow}, inset 0 0 12px ${theme.glow}`
            : isHovered
            ? `0 0 20px ${theme.glow}`
            : node.isEnabled
            ? `0 8px 22px -6px ${theme.glow}`
            : 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: isConnectingTargetCandidate ? 'pointer' : isDragging ? 'grabbing' : 'grab',
          transition: isDragging ? 'none' : 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
          transform: isDragging ? 'scale(1.08)' : isHovered ? 'scale(1.05)' : 'scale(1)',
          position: 'relative',
          opacity: node.isEnabled ? 1 : 0.45,
        }}
        title={`Click to configure: ${node.title}`}
      >
        {/* Real App Brand SVG Icon */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          {getAppIcon(node.type, 38)}
        </div>

        {/* Top-Right Index Pill Badge */}
        <div
          style={{
            position: 'absolute',
            top: '-3px',
            right: '-3px',
            width: '22px',
            height: '22px',
            borderRadius: '50%',
            background: 'var(--bg-main)',
            border: `2px solid ${theme.color}`,
            color: '#ffffff',
            fontSize: '10.5px',
            fontWeight: '900',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 8px ${theme.glow}`,
          }}
        >
          {index + 1}
        </div>

        {/* Status Indicator Dot */}
        <div
          style={{
            position: 'absolute',
            bottom: '2px',
            left: '2px',
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: node.isEnabled ? '#10B981' : '#64748B',
            border: '2px solid var(--bg-main)',
            boxShadow: node.isEnabled ? '0 0 8px #10B981' : 'none',
          }}
        />

        {/* Interactive Hover Output Port on the Right Side */}
        {(isHovered || isSelected || isConnectingSource) && !isConnectingTargetCandidate && (
          <div
            onClick={(e) => {
              e.stopPropagation();
              onStartConnecting?.(node.id);
            }}
            className="animate-scale-in"
            style={{
              position: 'absolute',
              right: '-14px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: isConnectingSource ? '#38bdf8' : 'rgba(10, 15, 29, 0.95)',
              border: `2px solid ${isConnectingSource ? '#ffffff' : theme.color}`,
              color: isConnectingSource ? '#030712' : theme.color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'crosshair',
              boxShadow: `0 0 14px ${theme.glow}`,
              zIndex: 50,
              transition: 'all 0.15s ease',
            }}
            title="Click to drag wire & connect to another module"
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-50%) scale(1.25)';
              e.currentTarget.style.background = theme.color;
              e.currentTarget.style.color = '#ffffff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
              e.currentTarget.style.background = isConnectingSource ? '#38bdf8' : 'rgba(10, 15, 29, 0.95)';
              e.currentTarget.style.color = isConnectingSource ? '#030712' : theme.color;
            }}
          >
            <Plus size={13} strokeWidth={3} />
          </div>
        )}

        {/* Input Port on Left Side (Visible when hovering or connecting) */}
        {(isHovered || isConnectingTargetCandidate) && !isTrigger && (
          <div
            style={{
              position: 'absolute',
              left: '-10px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              background: isConnectingTargetCandidate ? '#06b6d4' : 'rgba(10, 15, 29, 0.95)',
              border: `2px solid ${isConnectingTargetCandidate ? '#ffffff' : 'rgba(255, 255, 255, 0.3)'}`,
              boxShadow: isConnectingTargetCandidate ? '0 0 12px #06b6d4' : 'none',
              zIndex: 48,
              pointerEvents: 'none',
            }}
          />
        )}
      </div>

      {/* Under-Circle Name Label */}
      <div
        style={{
          marginTop: '8px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          maxWidth: '130px',
          margin: '8px auto 0',
          textAlign: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontSize: '11.5px',
            fontWeight: '800',
            color: 'var(--text-primary)',
            background: 'rgba(9, 13, 24, 0.85)',
            padding: '2px 8px',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--bg-surface-border)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '130px',
            boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
          }}
        >
          {node.title.replace('Google Sheets Trigger', 'Google Sheets').replace('Gmail Bulk Email Dispatch', 'Gmail Dispatch').replace('External CRM / Webhook Relay', 'External API')}
        </span>
        <span
          style={{
            fontSize: '10px',
            color: 'var(--text-muted)',
            marginTop: '2px',
            fontWeight: '600',
          }}
        >
          {theme.label}
        </span>
      </div>
    </div>
  );
};
