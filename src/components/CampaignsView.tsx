'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  RefreshCw,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  Search,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  Send,
  Users,
} from 'lucide-react';
import { CampaignRecord, EmailLogRecord } from '@/lib/types';

interface CampaignsViewProps {
  onStartNewCampaign: () => void;
}

export const CampaignsView: React.FC<CampaignsViewProps> = ({ onStartNewCampaign }) => {
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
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
    fetchCampaigns();
  }, []);

  const totalCampaigns = campaigns.length;
  const totalSent = campaigns.reduce((acc, c) => acc + (c.sent_count || 0), 0);
  const totalFailed = campaigns.reduce((acc, c) => acc + (c.failed_count || 0), 0);
  const totalRecipients = campaigns.reduce((acc, c) => acc + (c.total_recipients || 0), 0);
  const deliveryRate = totalRecipients > 0 ? Math.round((totalSent / totalRecipients) * 100) : 100;

  const filteredCampaigns = campaigns.filter(
    (c) =>
      c.spreadsheet_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.subject_template?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleExportLogs = (camp: CampaignRecord) => {
    if (logs.length === 0) return;
    const headers = ['Recipient Email', 'Status', 'Sent At', 'Error Message'];
    const rows = logs.map((l) => [
      `"${l.to_email}"`,
      l.status,
      `"${l.sent_at}"`,
      `"${(l.error_message || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `campaign_${camp.id}_logs.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Analytics Overview Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
        }}
      >
        <div className="glass-panel" style={{ padding: '20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' }}>Total Campaigns</span>
            <BarChart3 size={18} color="var(--accent-primary)" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '8px', color: '#ffffff' }}>
            {totalCampaigns}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Recorded in Supabase
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' }}>Emails Delivered</span>
            <CheckCircle2 size={18} color="#10b981" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '8px', color: '#34d399' }}>
            {totalSent}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            {deliveryRate}% overall success rate
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' }}>Failed / Invalid</span>
            <XCircle size={18} color="#f43f5e" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '8px', color: '#fb7185' }}>
            {totalFailed}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Bounced or bad syntax
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px 22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' }}>Total Target Pool</span>
            <Users size={18} color="#a855f7" />
          </div>
          <div style={{ fontSize: '28px', fontWeight: '800', marginTop: '8px', color: '#ffffff' }}>
            {totalRecipients}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Across all spreadsheets
          </div>
        </div>
      </div>

      {/* Campaigns List Card */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '20px',
            paddingBottom: '16px',
            borderBottom: '1px solid var(--bg-surface-border)',
          }}
        >
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BarChart3 size={20} color="var(--accent-primary)" />
              <span>Historical Campaigns</span>
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Track email delivery status and view detailed per-recipient event logs
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={fetchCampaigns} disabled={loading} className="btn btn-secondary btn-sm">
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            <button onClick={onStartNewCampaign} className="btn btn-primary btn-sm">
              <Send size={14} />
              <span>New Campaign</span>
            </button>
          </div>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '16px' }}>
          <Search
            size={16}
            color="var(--text-muted)"
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            className="input-field"
            placeholder="Search campaigns by spreadsheet name or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '38px' }}
          />
        </div>

        {/* List */}
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 12px' }} />
            <p style={{ fontSize: '14px' }}>Loading historical campaigns from Supabase...</p>
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div
            style={{
              padding: '40px',
              textAlign: 'center',
              background: 'rgba(255, 255, 255, 0.02)',
              borderRadius: 'var(--radius-md)',
              border: '1px dashed var(--bg-surface-border)',
            }}
          >
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
              {searchQuery ? 'No campaigns matched your search.' : 'No campaigns recorded yet.'}
            </p>
            <button onClick={onStartNewCampaign} className="btn btn-primary btn-sm">
              Launch Your First Campaign
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredCampaigns.map((camp) => {
              const isSelected = selectedCampaignId === camp.id;
              const rate = camp.total_recipients > 0 ? Math.round((camp.sent_count / camp.total_recipients) * 100) : 100;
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
                      padding: '16px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      transition: 'background 0.15s ease',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '10px',
                          background: 'rgba(99, 102, 241, 0.15)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#818cf8',
                          flexShrink: 0,
                        }}
                      >
                        <FileSpreadsheet size={18} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '15px', fontWeight: '700', color: '#ffffff' }}>
                          {camp.spreadsheet_name}
                        </div>
                        <div
                          style={{
                            fontSize: '12px',
                            color: 'var(--text-muted)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            marginTop: '2px',
                          }}
                        >
                          <Clock size={12} />
                          <span>{new Date(camp.created_at).toLocaleString()}</span>
                          <span>•</span>
                          <span style={{ color: '#c7d2fe' }}>Subject: &quot;{camp.subject_template}&quot;</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <span className="badge badge-success" style={{ fontSize: '12px' }}>
                          {camp.sent_count} / {camp.total_recipients} sent ({rate}%)
                        </span>
                        {camp.failed_count > 0 && (
                          <span className="badge badge-danger" style={{ fontSize: '12px' }}>
                            {camp.failed_count} failed
                          </span>
                        )}
                      </div>
                      {isSelected ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </div>
                  </div>

                  {/* Expandable Logs Detail */}
                  {isSelected && (
                    <div
                      style={{
                        padding: '18px 20px',
                        borderTop: '1px solid var(--bg-surface-border)',
                        background: 'rgba(0, 0, 0, 0.3)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: '12px',
                        }}
                      >
                        <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                          Recipient Delivery Logs ({logs.length})
                        </h4>
                        {logs.length > 0 && (
                          <button onClick={() => handleExportLogs(camp)} className="btn btn-secondary btn-sm">
                            <Download size={13} />
                            <span>Export CSV</span>
                          </button>
                        )}
                      </div>

                      {loadingLogs ? (
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Loading recipient records...</p>
                      ) : logs.length === 0 ? (
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>No detailed logs stored for this campaign.</p>
                      ) : (
                        <div className="custom-table-container" style={{ maxHeight: '240px' }}>
                          <table className="custom-table">
                            <thead>
                              <tr>
                                <th>Recipient Email</th>
                                <th>Name</th>
                                <th>Status</th>
                                <th>Sent At</th>
                                <th>Error Reason</th>
                              </tr>
                            </thead>
                            <tbody>
                              {logs.map((log) => (
                                <tr key={log.id}>
                                  <td style={{ fontFamily: 'var(--font-mono)' }}>{log.to_email}</td>
                                  <td>{log.recipient_name || '—'}</td>
                                  <td>
                                    {log.status === 'sent' ? (
                                      <span className="badge badge-success" style={{ fontSize: '11px' }}>
                                        Sent
                                      </span>
                                    ) : (
                                      <span className="badge badge-danger" style={{ fontSize: '11px' }}>
                                        Failed
                                      </span>
                                    )}
                                  </td>
                                  <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                    {new Date(log.sent_at).toLocaleTimeString()}
                                  </td>
                                  <td style={{ fontSize: '12px', color: '#fb7185' }}>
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
    </div>
  );
};
