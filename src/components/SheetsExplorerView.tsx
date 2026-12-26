'use client';

import React, { useState, useEffect } from 'react';
import {
  FileSpreadsheet,
  RefreshCw,
  Search,
  ExternalLink,
  Clock,
  ArrowRight,
  Layers,
  Sparkles,
  Link2,
} from 'lucide-react';
import { GoogleSheetFile, SheetDataResponse } from '@/lib/types';

interface SheetsExplorerViewProps {
  isAuthenticated: boolean;
  onSelectSheetToAutomate: (sheetId: string, sheetTitle: string) => void;
}

export const SheetsExplorerView: React.FC<SheetsExplorerViewProps> = ({
  isAuthenticated,
  onSelectSheetToAutomate,
}) => {
  const [sheets, setSheets] = useState<GoogleSheetFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [previewSheet, setPreviewSheet] = useState<SheetDataResponse | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [activeSheetId, setActiveSheetId] = useState<string | null>(null);

  const fetchSheets = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const res = await fetch('/api/sheets/list');
      const data = await res.json();
      setSheets(data.sheets || []);
    } catch (err) {
      console.error('Failed to list sheets:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPreview = async (sheetId: string) => {
    setActiveSheetId(sheetId);
    setLoadingPreview(true);
    try {
      const res = await fetch(`/api/sheets/data?spreadsheetId=${encodeURIComponent(sheetId)}`);
      const data = await res.json();
      if (res.ok) {
        setPreviewSheet(data);
      }
    } catch (err) {
      console.error('Failed to preview sheet:', err);
    } finally {
      setLoadingPreview(false);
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

  if (!isAuthenticated) {
    return (
      <div className="glass-panel" style={{ padding: '48px 32px', textAlign: 'center' }}>
        <FileSpreadsheet size={40} color="#818cf8" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ fontSize: '22px', fontWeight: '800', marginBottom: '8px' }}>
          Connect Google Account to Browse Spreadsheets
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', maxWidth: '480px', margin: '0 auto 24px' }}>
          Sign in to instantly explore and preview your Google Sheets, view row data, and launch bulk workflows.
        </p>
        <a href="/api/auth/google" className="btn btn-primary">
          Connect Google Drive
        </a>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: previewSheet ? '1fr 1fr' : '1fr', gap: '20px' }}>
      {/* Sheets List Column */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '18px',
          }}
        >
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileSpreadsheet size={20} color="var(--accent-primary)" />
              <span>Google Drive Sheets</span>
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
              Found {sheets.length} spreadsheets in your connected Drive
            </p>
          </div>

          <button onClick={fetchSheets} disabled={loading} className="btn btn-secondary btn-sm">
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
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
            placeholder="Search sheets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '38px', fontSize: '13px' }}
          />
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
            <RefreshCw size={22} className="animate-spin" style={{ margin: '0 auto 10px' }} />
            <p style={{ fontSize: '13px' }}>Scanning Google Drive...</p>
          </div>
        ) : filteredSheets.length === 0 ? (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', textAlign: 'center', padding: '30px' }}>
            No spreadsheets found.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '520px', overflowY: 'auto' }}>
            {filteredSheets.map((sheet) => {
              const isSelected = activeSheetId === sheet.id;
              return (
                <div
                  key={sheet.id}
                  onClick={() => loadPreview(sheet.id)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: isSelected ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                    border: isSelected ? '1px solid var(--accent-primary)' : '1px solid var(--bg-surface-border)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '13.5px', fontWeight: '600', color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {sheet.name}
                    </div>
                    {sheet.modifiedTime && (
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Modified {new Date(sheet.modifiedTime).toLocaleDateString()}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectSheetToAutomate(sheet.id, sheet.name);
                      }}
                      className="btn btn-primary btn-sm"
                      style={{ fontSize: '11px', padding: '4px 8px' }}
                      title="Use in Automation Pipeline"
                    >
                      <span>Automate</span>
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Sheet Preview Inspector Column */}
      {previewSheet && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
              paddingBottom: '14px',
              borderBottom: '1px solid var(--bg-surface-border)',
            }}
          >
            <div>
              <span className="badge badge-primary" style={{ fontSize: '10px' }}>Selected Sheet Inspector</span>
              <h3 style={{ fontSize: '17px', fontWeight: '800', marginTop: '4px' }}>
                {previewSheet.spreadsheetTitle}
              </h3>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {previewSheet.totalRows} data rows • {previewSheet.headers.length} columns detected
              </p>
            </div>

            <button
              onClick={() => onSelectSheetToAutomate(previewSheet.spreadsheetId, previewSheet.spreadsheetTitle)}
              className="btn btn-primary btn-sm"
            >
              <span>Load in Workflow</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {/* Detected Headers */}
          <div style={{ marginBottom: '16px' }}>
            <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Detected Headers (Variables):
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
              {previewSheet.headers.map((h) => (
                <span key={h} className="variable-chip" style={{ fontSize: '11px' }}>
                  {`{{${h}}}`}
                </span>
              ))}
            </div>
          </div>

          {/* Sample Rows Table */}
          <div className="custom-table-container" style={{ maxHeight: '320px' }}>
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: '30px' }}>#</th>
                  {previewSheet.headers.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {previewSheet.sampleRows.map((row, idx) => (
                  <tr key={idx}>
                    <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                    {previewSheet.headers.map((h) => (
                      <td key={h}>{row[h] || '—'}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
