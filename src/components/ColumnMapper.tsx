'use client';

import React from 'react';
import {
  SlidersHorizontal,
  Mail,
  User,
  Table as TableIcon,
  Layers,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Info,
} from 'lucide-react';
import { SheetDataResponse, ColumnMapping } from '@/lib/types';

interface ColumnMapperProps {
  sheetData: SheetDataResponse | null;
  mapping: ColumnMapping;
  onMappingChange: (mapping: ColumnMapping) => void;
  selectedTab: string;
  onSelectTab: (tabName: string) => void;
  onNext: () => void;
  onBack: () => void;
}

export const ColumnMapper: React.FC<ColumnMapperProps> = ({
  sheetData,
  mapping,
  onMappingChange,
  selectedTab,
  onSelectTab,
  onNext,
  onBack,
}) => {
  if (!sheetData) {
    return (
      <div className="glass-panel" style={{ padding: '32px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>No spreadsheet data loaded yet.</p>
      </div>
    );
  }

  const { headers, sampleRows, totalRows, sheets, spreadsheetTitle } = sheetData;

  const isEmailMapped = Boolean(mapping.emailColumn && headers.includes(mapping.emailColumn));

  return (
    <div className="glass-panel" style={{ padding: '28px' }}>
      {/* Header & Meta */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid var(--bg-surface-border)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="badge badge-primary">Spreadsheet</span>
            <h2 style={{ fontSize: '20px', fontWeight: '800' }}>{spreadsheetTitle}</h2>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Found <strong style={{ color: '#ffffff' }}>{totalRows} recipient rows</strong> and{' '}
            <strong style={{ color: '#ffffff' }}>{headers.length} columns</strong>
          </p>
        </div>

        {/* Worksheet tab selector */}
        {sheets && sheets.length > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Layers size={16} color="var(--text-muted)" />
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Worksheet:</span>
            <select
              className="input-field"
              value={selectedTab}
              onChange={(e) => onSelectTab(e.target.value)}
              style={{ width: 'auto', padding: '6px 32px 6px 12px', fontSize: '13px' }}
            >
              {sheets.map((s) => (
                <option key={s.sheetId} value={s.title}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Column Mapping Selectors */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '20px',
          marginBottom: '28px',
          background: 'rgba(0, 0, 0, 0.25)',
          padding: '20px',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--bg-surface-border)',
        }}
      >
        {/* Email Column Mapping */}
        <div>
          <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Mail size={15} color="#818cf8" />
            <span>Which column contains the Email Address?</span>
            <span style={{ color: '#f43f5e' }}>*</span>
          </label>
          <select
            className="input-field"
            value={mapping.emailColumn}
            onChange={(e) => onMappingChange({ ...mapping, emailColumn: e.target.value })}
            style={{
              borderColor: isEmailMapped ? 'var(--accent-primary)' : 'var(--bg-surface-border)',
            }}
          >
            <option value="">-- Select Email Column --</option>
            {headers.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
            Required. Used as the destination <code style={{ color: '#c7d2fe' }}>To:</code> email address.
          </p>
        </div>

        {/* Name Column Mapping */}
        <div>
          <label className="input-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <User size={15} color="#34d399" />
            <span>Which column contains the Recipient Name?</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>(Optional)</span>
          </label>
          <select
            className="input-field"
            value={mapping.nameColumn}
            onChange={(e) => onMappingChange({ ...mapping, nameColumn: e.target.value })}
          >
            <option value="">-- None / Custom Column --</option>
            {headers.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '6px' }}>
            Used for greeting placeholders like <code style={{ color: '#c7d2fe' }}>{'{{Name}}'}</code>.
          </p>
        </div>
      </div>

      {/* Preview Table Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <TableIcon size={16} color="var(--accent-primary)" />
          <span style={{ fontSize: '14px', fontWeight: '700' }}>
            Sheet Preview (First {sampleRows.length} Rows)
          </span>
        </div>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          Headers will be available as template variables: <code style={{ color: '#a5b4fc' }}>{'{{Column}}'}</code>
        </span>
      </div>

      {/* Sheet Data Preview Table */}
      <div className="custom-table-container" style={{ marginBottom: '28px', maxHeight: '300px' }}>
        <table className="custom-table">
          <thead>
            <tr>
              <th style={{ width: '40px' }}>#</th>
              {headers.map((header) => {
                const isEmail = mapping.emailColumn === header;
                const isName = mapping.nameColumn === header;
                return (
                  <th key={header}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>{header}</span>
                      {isEmail && <span className="badge badge-primary" style={{ fontSize: '10px' }}>Email</span>}
                      {isName && <span className="badge badge-success" style={{ fontSize: '10px' }}>Name</span>}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sampleRows.map((row, idx) => (
              <tr key={idx}>
                <td style={{ color: 'var(--text-muted)', fontWeight: '600' }}>{idx + 1}</td>
                {headers.map((header) => {
                  const isEmail = mapping.emailColumn === header;
                  return (
                    <td
                      key={header}
                      style={{
                        color: isEmail ? '#a5b4fc' : 'var(--text-primary)',
                        fontFamily: isEmail ? 'var(--font-mono)' : 'inherit',
                      }}
                    >
                      {row[header] || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>—</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Navigation actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={onBack} className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Change Sheet</span>
        </button>

        <button
          onClick={onNext}
          disabled={!isEmailMapped}
          className="btn btn-primary"
          style={{ padding: '12px 24px' }}
        >
          <span>Continue to Compose Email</span>
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};
