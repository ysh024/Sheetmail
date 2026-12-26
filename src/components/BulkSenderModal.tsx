'use client';

import React, { useRef, useEffect } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  X,
  AlertCircle,
  Mail,
  RotateCcw,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { BulkSendResponse, SendEmailResult } from '@/lib/types';

interface BulkSenderModalProps {
  isOpen: boolean;
  onClose: () => void;
  isSending: boolean;
  progress: {
    total: number;
    sent: number;
    failed: number;
    currentEmail?: string;
  };
  liveResults: SendEmailResult[];
  result: BulkSendResponse | null;
  onReset: () => void;
}

export const BulkSenderModal: React.FC<BulkSenderModalProps> = ({
  isOpen,
  onClose,
  isSending,
  progress,
  liveResults = [],
  result,
  onReset,
}) => {
  const logContainerRef = useRef<HTMLDivElement>(null);

  const displayResults = result?.results || liveResults || [];
  const total = result ? result.total : progress.total || 1;
  const sent = result ? result.sent : progress.sent;
  const failed = result ? result.failed : progress.failed;
  const processed = sent + failed;
  const percent = Math.min(100, Math.round((processed / total) * 100));

  const isCompleted = !isSending && (result !== null || (processed >= total && total > 0));

  // Auto-scroll to bottom of log during live sending
  useEffect(() => {
    if (isSending && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [liveResults?.length || 0, isSending]);

  if (!isOpen) return null;

  const handleExportCSV = () => {
    if (displayResults.length === 0) return;

    const headers = ['Index', 'Email', 'Recipient Name', 'Subject', 'Status', 'Error Message'];
    const rows = displayResults.map((r) => [
      r.index,
      `"${(r.email || '').replace(/"/g, '""')}"`,
      `"${(r.name || '').replace(/"/g, '""')}"`,
      `"${(r.subject || '').replace(/"/g, '""')}"`,
      r.status,
      `"${(r.errorMessage || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `sheetmail_report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(5, 8, 15, 0.85)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '20px',
      }}
    >
      <div
        className="glass-panel-elevated animate-fade-in"
        style={{
          width: '100%',
          maxWidth: '820px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--bg-surface-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: isCompleted ? 'rgba(16, 185, 129, 0.2)' : 'var(--accent-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {isCompleted ? (
                <CheckCircle2 size={20} color="#34d399" />
              ) : (
                <Loader2 size={18} color="#ffffff" className="animate-spin" />
              )}
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>
                {isSending ? 'Sending Bulk Emails (Real-Time)...' : 'Campaign Delivery Report'}
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {isSending
                  ? 'Streaming live per-row delivery via Gmail API'
                  : `Completed sending to ${total} recipients`}
              </p>
            </div>
          </div>

          {!isSending && (
            <button
              onClick={onClose}
              className="btn btn-secondary btn-sm"
              style={{ padding: '6px', borderRadius: '50%' }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {/* Progress Section */}
          <div style={{ marginBottom: '24px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '8px',
                fontSize: '13px',
              }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>
                {isSending ? 'Real-Time Progress:' : 'Final Status:'}
              </span>
              <strong style={{ color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                {processed} / {total} ({percent}%)
              </strong>
            </div>

            <div className="progress-bar-bg" style={{ height: '12px' }}>
              <div
                className="progress-bar-fill"
                style={{
                  width: `${percent}%`,
                  background: failed > 0 && sent === 0 ? '#f43f5e' : 'var(--accent-gradient)',
                }}
              />
            </div>
          </div>

          {/* Stats Badges Row */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '12px',
              marginBottom: '24px',
            }}
          >
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--bg-surface-border)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                textAlign: 'center',
              }}
            >
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Total Emails
              </span>
              <div style={{ fontSize: '22px', fontWeight: '800', marginTop: '2px' }}>{total}</div>
            </div>

            <div
              style={{
                background: 'rgba(16, 185, 129, 0.08)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                textAlign: 'center',
              }}
            >
              <span style={{ fontSize: '11px', color: '#34d399', textTransform: 'uppercase' }}>
                Successfully Sent
              </span>
              <div style={{ fontSize: '22px', fontWeight: '800', color: '#34d399', marginTop: '2px' }}>
                {sent}
              </div>
            </div>

            <div
              style={{
                background: 'rgba(244, 63, 94, 0.08)',
                border: '1px solid rgba(244, 63, 94, 0.25)',
                borderRadius: 'var(--radius-md)',
                padding: '12px 16px',
                textAlign: 'center',
              }}
            >
              <span style={{ fontSize: '11px', color: '#fb7185', textTransform: 'uppercase' }}>
                Failed / Invalid
              </span>
              <div style={{ fontSize: '22px', fontWeight: '800', color: '#fb7185', marginTop: '2px' }}>
                {failed}
              </div>
            </div>
          </div>

          {/* Results Table */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '12px',
              }}
            >
              <span style={{ fontSize: '13px', fontWeight: '700' }}>
                {isSending ? 'Live Sending Stream:' : 'Individual Recipient Log:'}
              </span>
              <button
                onClick={handleExportCSV}
                disabled={displayResults.length === 0}
                className="btn btn-secondary btn-sm"
              >
                <Download size={13} />
                <span>Export CSV</span>
              </button>
            </div>

            <div ref={logContainerRef} className="custom-table-container" style={{ maxHeight: '280px' }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th style={{ width: '40px' }}>#</th>
                    <th>Recipient Email</th>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Details / Error</th>
                  </tr>
                </thead>
                <tbody>
                  {displayResults.length === 0 ? (
                    <tr>
                      <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '24px' }}>
                        {isSending ? 'Connecting to Gmail API and sending row 1...' : 'No email log available.'}
                      </td>
                    </tr>
                  ) : (
                    displayResults.map((item, idx) => {
                      const isSuccess = item.status === 'sent';
                      return (
                        <tr key={idx} className="animate-fade-in">
                          <td style={{ color: 'var(--text-muted)' }}>{item.index}</td>
                          <td style={{ fontFamily: 'var(--font-mono)', fontWeight: '500' }}>{item.email}</td>
                          <td>{item.name || '—'}</td>
                          <td>
                            {isSuccess ? (
                              <span className="badge badge-success">
                                <CheckCircle2 size={12} />
                                Sent
                              </span>
                            ) : (
                              <span className="badge badge-danger">
                                <XCircle size={12} />
                                Failed
                              </span>
                            )}
                          </td>
                          <td style={{ fontSize: '12px', color: isSuccess ? 'var(--text-muted)' : '#fb7185' }}>
                            {item.errorMessage || 'Delivered via Gmail'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--bg-surface-border)',
            background: 'rgba(0, 0, 0, 0.2)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
          }}
        >
          {isCompleted && (
            <button
              onClick={() => {
                onClose();
                onReset();
              }}
              className="btn btn-secondary"
            >
              <RotateCcw size={15} />
              <span>Start New Campaign</span>
            </button>
          )}

          {!isSending && (
            <button onClick={onClose} className="btn btn-primary">
              <span>Done</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
