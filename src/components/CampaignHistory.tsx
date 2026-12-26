'use client';

import React, { useState, useEffect } from 'react';
import {
  History,
  X,
  RefreshCw,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CampaignRecord, EmailLogRecord } from '@/lib/types';

interface CampaignHistoryProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CampaignHistory: React.FC<CampaignHistoryProps> = ({ isOpen, onClose }) => {
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);
  const [logs, setLogs] = useState<EmailLogRecord[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/campaigns');
      const data = await res.json();
      setCampaigns(data.campaigns || []);
    } catch (err) {
      console.error('Failed to load campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async (campaignId: string) => {
    if (selectedCampaignId === campaignId) {
      setSelectedCampaignId(null);
      setLogs([]);
      return;
    }

    setSelectedCampaignId(campaignId);
    setLoadingLogs(true);
    try {
      const res = await fetch(`/api/campaigns?campaignId=${campaignId}`);
      const data = await res.json();
      setLogs(data.logs || []);
    } catch (err) {
      console.error('Failed to load logs:', err);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchCampaigns();
    }
  }, [isOpen]);

  if (!isOpen) return null;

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
          maxWidth: '840px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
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
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'var(--accent-gradient-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <History size={18} color="var(--accent-primary)" />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '800' }}>Campaign History</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Past bulk email campaigns stored in Supabase
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={fetchCampaigns} className="btn btn-secondary btn-sm">
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            <button
              onClick={onClose}
              className="btn btn-secondary btn-sm"
              style={{ padding: '6px', borderRadius: '50%' }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 12px' }} />
              <p style={{ fontSize: '14px' }}>Loading campaign records...</p>
            </div>
          ) : campaigns.length === 0 ? (
            <div
              style={{
                padding: '40px',
                textAlign: 'center',
                background: 'rgba(255, 255, 255, 0.02)',
                borderRadius: 'var(--radius-md)',
                border: '1px dashed var(--bg-surface-border)',
              }}
            >
              <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                No past campaigns found in database.
              </p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Your sent campaigns and recipient logs will appear here.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {campaigns.map((camp) => {
                const isSelected = selectedCampaignId === camp.id;
                return (
                  <div
                    key={camp.id}
                    style={{
                      background: 'rgba(255, 255, 255, 0.03)',
                      border: '1px solid var(--bg-surface-border)',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      onClick={() => fetchLogs(camp.id)}
                      style={{
                        padding: '14px 18px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        transition: 'background 0.15s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            background: 'rgba(99, 102, 241, 0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#818cf8',
                            flexShrink: 0,
                          }}
                        >
                          <FileSpreadsheet size={16} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: '14px', fontWeight: '700', color: '#ffffff' }}>
                            {camp.spreadsheet_name}
                          </div>
                          <div
                            style={{
                              fontSize: '12px',
                              color: 'var(--text-muted)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              marginTop: '2px',
                            }}
                          >
                            <Clock size={11} />
                            <span>{new Date(camp.created_at).toLocaleString()}</span>
                            <span>•</span>
                            <span style={{ color: '#c7d2fe' }}>Subj: &quot;{camp.subject_template}&quot;</span>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <span className="badge badge-success" style={{ fontSize: '11px' }}>
                            {camp.sent_count} sent
                          </span>
                          {camp.failed_count > 0 && (
                            <span className="badge badge-danger" style={{ fontSize: '11px' }}>
                              {camp.failed_count} failed
                            </span>
                          )}
                        </div>
                        {isSelected ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                    </div>

                    {/* Expandable Logs Detail */}
                    {isSelected && (
                      <div
                        style={{
                          padding: '16px',
                          borderTop: '1px solid var(--bg-surface-border)',
                          background: 'rgba(0, 0, 0, 0.25)',
                        }}
                      >
                        <h4 style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', marginBottom: '8px', color: 'var(--text-secondary)' }}>
                          Recipient Logs ({logs.length})
                        </h4>

                        {loadingLogs ? (
                          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Loading recipient records...</p>
                        ) : logs.length === 0 ? (
                          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>No detailed logs stored for this campaign.</p>
                        ) : (
                          <div className="custom-table-container" style={{ maxHeight: '200px' }}>
                            <table className="custom-table">
                              <thead>
                                <tr>
                                  <th>Recipient</th>
                                  <th>Status</th>
                                  <th>Sent At</th>
                                  <th>Error</th>
                                </tr>
                              </thead>
                              <tbody>
                                {logs.map((log) => (
                                  <tr key={log.id}>
                                    <td style={{ fontFamily: 'var(--font-mono)' }}>{log.to_email}</td>
                                    <td>
                                      {log.status === 'sent' ? (
                                        <span className="badge badge-success" style={{ fontSize: '10px' }}>
                                          Sent
                                        </span>
                                      ) : (
                                        <span className="badge badge-danger" style={{ fontSize: '10px' }}>
                                          Failed
                                        </span>
                                      )}
                                    </td>
                                    <td style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                                      {new Date(log.sent_at).toLocaleTimeString()}
                                    </td>
                                    <td style={{ fontSize: '11px', color: '#fb7185' }}>
                                      {log.error_message || '—'}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--bg-surface-border)',
            background: 'rgba(0, 0, 0, 0.2)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <button onClick={onClose} className="btn btn-secondary">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
