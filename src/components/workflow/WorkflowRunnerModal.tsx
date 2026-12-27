'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  WorkflowDefinition,
  RowExecutionLog,
  WorkflowExecutionSummary,
} from '@/lib/workflowTypes';
import {
  X,
  Play,
  CheckCircle2,
  AlertCircle,
  Clock,
  Download,
  Filter,
  Globe,
  Mail,
  Sliders,
  MessageSquare,
  Sparkles,
  Zap,
} from 'lucide-react';

interface WorkflowRunnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  workflow: WorkflowDefinition;
  isRunning: boolean;
  onStartRun: () => void;
  progress: { total: number; completed: number; failed: number; filtered: number };
  logs: RowExecutionLog[];
  summary: WorkflowExecutionSummary | null;
}

export const WorkflowRunnerModal: React.FC<WorkflowRunnerModalProps> = ({
  isOpen,
  onClose,
  workflow,
  isRunning,
  onStartRun,
  progress,
  logs,
  summary,
}) => {
  const logsEndRef = useRef<HTMLDivElement>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'completed' | 'filtered' | 'failed'>('all');

  useEffect(() => {
    if (isOpen && isRunning) {
      logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs.length, isOpen, isRunning]);

  if (!isOpen) return null;

  const percent = progress.total > 0
    ? Math.round(((progress.completed + progress.filtered + progress.failed) / progress.total) * 100)
    : 0;

  const filteredLogs = logs.filter((l) => {
    if (activeFilter === 'all') return true;
    return l.status === activeFilter;
  });

  const handleExportCsv = () => {
    if (logs.length === 0) return;
    const headers = ['Row', 'Recipient Email', 'Recipient Name', 'Status', 'Steps Summary', 'Error', 'Timestamp'];
    const rows = logs.map((l) => [
      l.rowIndex,
      `"${l.recipientEmail}"`,
      `"${l.recipientName}"`,
      l.status,
      `"${l.steps.map((s) => `${s.nodeTitle}: ${s.status} (${s.message || ''})`).join(' | ')}"`,
      `"${l.error || ''}"`,
      `"${l.timestamp}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `workflow_run_${workflow.name.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(3, 7, 18, 0.85)',
        backdropFilter: 'blur(10px)',
        zIndex: 110,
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
          maxWidth: '850px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 45px rgba(99, 102, 241, 0.25)',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: 'var(--radius-md)',
                background: isRunning ? 'rgba(99, 102, 241, 0.3)' : 'rgba(16, 185, 129, 0.2)',
                color: isRunning ? 'var(--accent-primary)' : '#34d399',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isRunning ? <Zap size={20} className="animate-pulse" /> : <CheckCircle2 size={20} />}
            </div>
            <div>
              <h3 style={{ fontSize: '17px', fontWeight: '800', margin: 0 }}>
                {isRunning ? 'Executing Workflow Pipeline...' : summary ? 'Workflow Execution Completed' : 'Workflow Ready to Run'}
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>
                Pipeline: {workflow.nodes.filter((n) => n.isEnabled).map((n) => n.title).join(' ➔ ')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isRunning}
            className="btn btn-secondary btn-icon"
            style={{ width: '32px', height: '32px', padding: 0 }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Visual Node Execution Tracker */}
          <div
            style={{
              padding: '14px 18px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--bg-surface-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              overflowX: 'auto',
              gap: '12px',
            }}
          >
            {workflow.nodes.filter((n) => n.isEnabled).map((node, i, arr) => (
              <React.Fragment key={node.id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: isRunning ? 'rgba(99, 102, 241, 0.2)' : '#10b98125',
                      color: isRunning ? 'var(--accent-primary)' : '#34d399',
                      border: '1px solid currentColor',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: '700',
                    }}
                  >
                    {i + 1}
                  </div>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '700' }}>{node.title}</div>
                    <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{node.type.replace('_', ' ')}</div>
                  </div>
                </div>
                {i < arr.length - 1 && (
                  <span style={{ color: 'var(--text-muted)', fontSize: '16px', fontWeight: '700' }}>➔</span>
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Progress Bar & KPI Stats */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: '600', marginBottom: '8px' }}>
              <span>Progress ({percent}%)</span>
              <span>{progress.completed + progress.filtered + progress.failed} of {progress.total} rows</span>
            </div>
            <div style={{ height: '8px', borderRadius: '4px', background: 'rgba(255, 255, 255, 0.08)', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${percent}%`,
                  background: 'linear-gradient(90deg, #6366f1, #10b981)',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>

            {/* KPI metrics bar */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginTop: '16px' }}>
              <div className="card" style={{ padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Total Records</div>
                <div style={{ fontSize: '20px', fontWeight: '800' }}>{progress.total}</div>
              </div>
              <div className="card" style={{ padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: '#34d399' }}>Passed / Executed</div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: '#34d399' }}>{progress.completed}</div>
              </div>
              <div className="card" style={{ padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: '#fbbf24' }}>Filtered Out</div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: '#fbbf24' }}>{progress.filtered}</div>
              </div>
              <div className="card" style={{ padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: '#f87171' }}>Errors / Failed</div>
                <div style={{ fontSize: '20px', fontWeight: '800', color: '#f87171' }}>{progress.failed}</div>
              </div>
            </div>
          </div>

          {/* Live Streaming Log Table */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                {(['all', 'completed', 'filtered', 'failed'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveFilter(tab)}
                    className={`btn btn-sm ${activeFilter === tab ? 'btn-primary' : 'btn-secondary'}`}
                    style={{ padding: '4px 10px', fontSize: '11px', textTransform: 'capitalize' }}
                  >
                    {tab} ({tab === 'all' ? logs.length : logs.filter((l) => l.status === tab).length})
                  </button>
                ))}
              </div>

              {logs.length > 0 && (
                <button onClick={handleExportCsv} className="btn btn-secondary btn-sm" style={{ padding: '4px 10px', fontSize: '11px' }}>
                  <Download size={12} /> Export CSV Report
                </button>
              )}
            </div>

            <div
              style={{
                maxHeight: '260px',
                overflowY: 'auto',
                border: '1px solid var(--bg-surface-border)',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(0, 0, 0, 0.3)',
              }}
            >
              {filteredLogs.length === 0 ? (
                <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                  {isRunning ? 'Processing rows through workflow...' : 'No execution logs recorded yet.'}
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                  <thead>
                    <tr style={{ background: 'rgba(255, 255, 255, 0.04)', textAlign: 'left', borderBottom: '1px solid var(--bg-surface-border)' }}>
                      <th style={{ padding: '8px 12px', width: '50px' }}>#</th>
                      <th style={{ padding: '8px 12px' }}>Recipient</th>
                      <th style={{ padding: '8px 12px' }}>Status</th>
                      <th style={{ padding: '8px 12px' }}>Pipeline Steps</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.map((l) => (
                      <tr key={l.rowIndex} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.03)' }}>
                        <td style={{ padding: '8px 12px', color: 'var(--text-muted)' }}>{l.rowIndex}</td>
                        <td style={{ padding: '8px 12px' }}>
                          <div style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{l.recipientName}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{l.recipientEmail}</div>
                        </td>
                        <td style={{ padding: '8px 12px' }}>
                          {l.status === 'completed' && <span className="badge badge-success">Passed</span>}
                          {l.status === 'filtered' && <span className="badge badge-warning">Filtered</span>}
                          {l.status === 'failed' && <span className="badge badge-danger">Failed</span>}
                        </td>
                        <td style={{ padding: '8px 12px' }}>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                            {l.steps.map((s, idx) => (
                              <span
                                key={idx}
                                style={{
                                  fontSize: '10px',
                                  padding: '2px 6px',
                                  borderRadius: '3px',
                                  background:
                                    s.status === 'passed'
                                      ? 'rgba(16, 185, 129, 0.15)'
                                      : s.status === 'filtered'
                                      ? 'rgba(245, 158, 11, 0.15)'
                                      : 'rgba(239, 68, 68, 0.15)',
                                  color:
                                    s.status === 'passed'
                                      ? '#34d399'
                                      : s.status === 'filtered'
                                      ? '#fbbf24'
                                      : '#f87171',
                                }}
                                title={s.message || s.status}
                              >
                                {s.nodeTitle}: {s.status === 'passed' ? '✓' : s.status === 'filtered' ? '⊘' : '✗'}
                              </span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                    <div ref={logsEndRef} />
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--bg-surface-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            Rate limit: {workflow.delayMs}ms delay between rows
          </span>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button onClick={onClose} disabled={isRunning} className="btn btn-secondary">
              Close
            </button>
            {!summary && !isRunning && (
              <button onClick={onStartRun} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Play size={14} fill="currentColor" /> Run Workflow Now
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
