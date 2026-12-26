'use client';

import React, { useState } from 'react';
import { WorkflowNode, WorkflowConnection } from '@/lib/workflowTypes';
import { Plus, X } from 'lucide-react';

interface CanvasConnectionsProps {
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  connectingFromId?: string | null;
  mouseCanvasPos?: { x: number; y: number } | null;
  onInsertBetween: (fromId: string, toId: string) => void;
  onDeleteConnection: (connId: string) => void;
}

export const CanvasConnections: React.FC<CanvasConnectionsProps> = ({
  nodes,
  connections = [],
  connectingFromId = null,
  mouseCanvasPos = null,
  onInsertBetween,
  onDeleteConnection,
}) => {
  const [hoveredConnId, setHoveredConnId] = useState<string | null>(null);

  const nodeMap = new Map<string, WorkflowNode>();
  nodes.forEach((n) => nodeMap.set(n.id, n));

  const connectingFromNode = connectingFromId ? nodeMap.get(connectingFromId) : null;

  return (
    <svg
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 5,
        overflow: 'visible',
      }}
    >
      <defs>
        {/* Glow Filters */}
        <filter id="wire-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="preview-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Gradient for connection wires */}
        <linearGradient id="wire-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366F1" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#06B6D4" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.85" />
        </linearGradient>

        <linearGradient id="wire-gradient-hover" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818CF8" stopOpacity="1" />
          <stop offset="50%" stopColor="#22D3EE" stopOpacity="1" />
          <stop offset="100%" stopColor="#A78BFA" stopOpacity="1" />
        </linearGradient>

        <linearGradient id="preview-wire-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#818CF8" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* Render all established connections */}
      {connections.map((conn) => {
        const fromNode = nodeMap.get(conn.from);
        const toNode = nodeMap.get(conn.to);
        if (!fromNode || !toNode) return null;

        const p1 = fromNode.position || { x: 120, y: 240 };
        const p2 = toNode.position || { x: 380, y: 240 };

        // Output port on right of fromNode (+38px), Input port on left of toNode (-38px)
        const startX = p1.x + 38;
        const startY = p1.y;
        const endX = p2.x - 38;
        const endY = p2.y;

        const dx = endX - startX;
        const dy = endY - startY;
        const curveOffset = Math.max(50, Math.abs(dx) * 0.45);
        const cx1 = startX + (dx >= 0 ? curveOffset : 60);
        const cy1 = startY;
        const cx2 = endX - (dx >= 0 ? curveOffset : 60);
        const cy2 = endY;

        const pathData = `M ${startX} ${startY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${endX} ${endY}`;
        const isHovered = hoveredConnId === conn.id;

        // Midpoint for controls
        const midX = (startX + endX) / 2;
        const midY = (startY + endY) / 2;

        return (
          <g
            key={conn.id}
            onMouseEnter={() => setHoveredConnId(conn.id)}
            onMouseLeave={() => setHoveredConnId(null)}
          >
            {/* Invisible thicker hit area for hover detection */}
            <path
              d={pathData}
              fill="none"
              stroke="transparent"
              strokeWidth="24"
              style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
            />

            {/* Background Glow Path */}
            <path
              d={pathData}
              fill="none"
              stroke={isHovered ? 'url(#wire-gradient-hover)' : 'url(#wire-gradient)'}
              strokeWidth={isHovered ? '8' : '6'}
              strokeOpacity={isHovered ? '0.55' : '0.3'}
              filter="url(#wire-glow)"
            />

            {/* Main Crisp Connection Wire */}
            <path
              d={pathData}
              fill="none"
              stroke={isHovered ? 'url(#wire-gradient-hover)' : 'url(#wire-gradient)'}
              strokeWidth={isHovered ? '3.5' : '2.5'}
              strokeDasharray="6 4"
              strokeLinecap="round"
            >
              <animate
                attributeName="stroke-dashoffset"
                values="0;-20"
                dur="1.2s"
                repeatCount="indefinite"
              />
            </path>

            {/* Glowing Flow Pulse Particle */}
            <circle r={isHovered ? '5.5' : '4.5'} fill="#00F2FE" filter="url(#wire-glow)">
              <animateMotion
                path={pathData}
                dur="2.4s"
                repeatCount="indefinite"
                rotate="auto"
              />
            </circle>

            {/* Interactive Wire Action Controls (Insert & Disconnect) */}
            <foreignObject
              x={midX - 30}
              y={midY - 14}
              width="60"
              height="28"
              style={{ pointerEvents: 'auto', overflow: 'visible' }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  justifyContent: 'center',
                }}
              >
                {/* Insert Node in between */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onInsertBetween(conn.from, conn.to);
                  }}
                  className="btn btn-secondary btn-icon"
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    padding: 0,
                    background: 'rgba(10, 15, 29, 0.95)',
                    border: '1.5px solid var(--accent-primary)',
                    color: 'var(--accent-primary)',
                    boxShadow: '0 0 12px rgba(99, 102, 241, 0.5)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.25)';
                    e.currentTarget.style.background = 'var(--accent-primary)';
                    e.currentTarget.style.color = '#ffffff';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.background = 'rgba(10, 15, 29, 0.95)';
                    e.currentTarget.style.color = 'var(--accent-primary)';
                  }}
                  title="Insert an App Module between these steps"
                >
                  <Plus size={12} strokeWidth={3} />
                </button>

                {/* Disconnect/Delete Connection Wire */}
                {isHovered && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteConnection(conn.id);
                    }}
                    className="btn btn-secondary btn-icon animate-scale-in"
                    style={{
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      padding: 0,
                      background: 'rgba(239, 68, 68, 0.2)',
                      border: '1px solid #ef4444',
                      color: '#f87171',
                      boxShadow: '0 0 10px rgba(239, 68, 68, 0.4)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                    title="Disconnect modules"
                  >
                    <X size={11} strokeWidth={2.5} />
                  </button>
                )}
              </div>
            </foreignObject>
          </g>
        );
      })}

      {/* Live Preview Wire while drawing connection from a node */}
      {connectingFromNode && mouseCanvasPos && (
        <g>
          {(() => {
            const p1 = connectingFromNode.position || { x: 120, y: 240 };
            const startX = p1.x + 38;
            const startY = p1.y;
            const endX = mouseCanvasPos.x;
            const endY = mouseCanvasPos.y;

            const dx = endX - startX;
            const curveOffset = Math.max(40, Math.abs(dx) * 0.45);
            const cx1 = startX + curveOffset;
            const cy1 = startY;
            const cx2 = endX - curveOffset;
            const cy2 = endY;

            const previewPath = `M ${startX} ${startY} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${endX} ${endY}`;

            return (
              <>
                <path
                  d={previewPath}
                  fill="none"
                  stroke="url(#preview-wire-gradient)"
                  strokeWidth="5"
                  strokeOpacity="0.4"
                  filter="url(#preview-glow)"
                />
                <path
                  d={previewPath}
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  strokeDasharray="5 3"
                  strokeLinecap="round"
                >
                  <animate
                    attributeName="stroke-dashoffset"
                    values="0;-16"
                    dur="0.8s"
                    repeatCount="indefinite"
                  />
                </path>
                <circle cx={endX} cy={endY} r="5" fill="#38BDF8" filter="url(#preview-glow)" />
              </>
            );
          })()}
        </g>
      )}
    </svg>
  );
};
