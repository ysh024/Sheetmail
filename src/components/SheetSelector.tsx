'use client';

import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  Search,
  RefreshCw,
  ExternalLink,
  Link2,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { GoogleSheetFile } from '@/lib/types';

interface SheetSelectorProps {
  isAuthenticated: boolean;
  selectedSheetId: string;
  onSelectSheet: (sheetId: string, sheetTitle: string) => void;
  isLoadingData: boolean;
}

export const SheetSelector: React.FC<SheetSelectorProps> = ({
  isAuthenticated,
  selectedSheetId,
  onSelectSheet,
  isLoadingData,
}) => {
  const [sheets, setSheets] = useState<GoogleSheetFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const fetchSheets = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/sheets/list');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.details || data.error || 'Failed to list sheets');
      }
      setSheets(data.sheets || []);
    } catch (err: unknown) {
      console.error('Error listing sheets:', err);
      const msg = err instanceof Error ? err.message : 'Failed to fetch spreadsheets';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchSheets();
    }
  }, [isAuthenticated]);

  const filteredSheets = sheets.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;

    let id = manualInput.trim();
    // Match Google Sheet URL pattern: https://docs.google.com/spreadsheets/d/ID/...
    const urlMatch = id.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (urlMatch && urlMatch[1]) {
      id = urlMatch[1];
    }

    onSelectSheet(id, 'Custom Google Sheet');
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return '';
    const d = new Date(isoString);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="glass-panel" style={{ padding: '48px 32px', textAlign: 'center' }}>
        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            background: 'var(--accent-gradient-subtle)',
            border: '1px solid rgba(99, 102, 241, 0.3)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '20px',
          }}
        >
          <FileSpreadsheet size={32} color="#818cf8" />
        </div>
        <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '10px' }}>
          Connect Google Account to Begin
        </h2>
        <p
          style={{
            fontSize: '15px',
            color: 'var(--text-secondary)',
            maxWidth: '520px',
            margin: '0 auto 28px',
            lineHeight: 1.6,
          }}
        >
          SheetMail securely connects to your Google Drive to load your Google Sheets and sends personalized emails directly via your own Gmail address.
        </p>
        <a
          href="/api/auth/google"
          className="btn btn-primary btn-lg"
          style={{ display: 'inline-flex', gap: '10px' }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Sign in with Google (Offline Access)</span>
        </a>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '28px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileSpreadsheet color="var(--accent-primary)" size={22} />
            <span>Select Your Google Sheet</span>
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Pick a spreadsheet from your Google Drive or paste a direct link
          </p>
        </div>

        <button
          onClick={fetchSheets}
          disabled={loading}
          className="btn btn-secondary btn-sm"
          title="Refresh sheets list from Drive"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Drive</span>
        </button>
      </div>

      {/* Manual URL Input section */}
      <form
        onSubmit={handleManualSubmit}
        style={{
          marginBottom: '24px',
          padding: '16px',
          background: 'rgba(0, 0, 0, 0.2)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--bg-surface-border)',
        }}
      >
        <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Link2 size={14} />
          <span>Paste Sheet Link / ID (Alternative)</span>
        </label>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            className="input-field"
            placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit..."
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
          />
          <button type="submit" className="btn btn-secondary" style={{ flexShrink: 0 }}>
            <span>Load Sheet</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </form>

      {/* Search Filter */}
      <div style={{ position: 'relative', marginBottom: '16px' }}>
        <Search
          size={16}
          color="var(--text-muted)"
          style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
        />
        <input
          type="text"
          className="input-field"
          placeholder="Search spreadsheets in your Google Drive..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{ paddingLeft: '38px' }}
        />
      </div>

      {/* Error message */}
      {error && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(244, 63, 94, 0.1)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            color: '#fb7185',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            marginBottom: '16px',
          }}
        >
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}

      {/* Sheets Grid */}
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          <RefreshCw size={24} className="animate-spin" style={{ margin: '0 auto 12px' }} />
          <p style={{ fontSize: '14px' }}>Loading spreadsheets from your Google Drive...</p>
        </div>
      ) : filteredSheets.length === 0 ? (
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
            {searchQuery ? 'No spreadsheets matched your search.' : 'No Google Sheets found in your Drive.'}
          </p>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            You can also paste a public or shared Google Sheet URL above.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '12px',
            maxHeight: '360px',
            overflowY: 'auto',
            paddingRight: '4px',
          }}
        >
          {filteredSheets.map((sheet) => {
            const isSelected = selectedSheetId === sheet.id;
            return (
              <div
                key={sheet.id}
                onClick={() => onSelectSheet(sheet.id, sheet.name)}
                style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: isSelected
                    ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.25) 0%, rgba(15, 23, 42, 0.9) 100%)'
                    : 'rgba(255, 255, 255, 0.03)',
                  border: isSelected
                    ? '1px solid var(--accent-primary)'
                    : '1px solid var(--bg-surface-border)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'all 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)';
                    e.currentTarget.style.borderColor = 'var(--bg-surface-border)';
                  }
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                  <div
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '8px',
                      background: isSelected ? 'var(--accent-primary)' : 'rgba(16, 185, 129, 0.15)',
                      color: isSelected ? '#ffffff' : '#34d399',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <FileSpreadsheet size={18} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '14px',
                        fontWeight: '600',
                        color: isSelected ? '#ffffff' : 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {sheet.name}
                    </div>
                    {sheet.modifiedTime && (
                      <div
                        style={{
                          fontSize: '11px',
                          color: 'var(--text-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          marginTop: '2px',
                        }}
                      >
                        <Clock size={11} />
                        <span>Modified {formatDate(sheet.modifiedTime)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {isSelected ? (
                  <CheckCircle2 size={18} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
                ) : (
                  sheet.webViewLink && (
                    <a
                      href={sheet.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      style={{ color: 'var(--text-muted)', padding: '4px' }}
                      title="Open in Google Sheets"
                    >
                      <ExternalLink size={14} />
                    </a>
                  )
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
