'use client';

import React, { useState } from 'react';
import {
  WorkflowNode,
  WorkflowNodeConfig,
  FilterCondition,
  HeaderPair,
} from '@/lib/workflowTypes';
import { SheetDataResponse } from '@/lib/types';
import { getAppIcon } from './AppIcons';
import {
  X,
  Plus,
  Trash2,
  Sparkles,
  Play,
  CheckCircle2,
  AlertCircle,
  Clock,
  Settings,
} from 'lucide-react';

interface NodeConfigModalProps {
  node: WorkflowNode | null;
  sheetData: SheetDataResponse | null;
  onSave: (nodeId: string, updatedConfig: WorkflowNodeConfig, updatedTitle?: string) => void;
  onClose: () => void;
  onOpenSheetSelector?: () => void;
}

interface TestStepResult {
  success?: boolean;
  statusCode?: number;
  durationMs?: number;
  error?: string;
  [key: string]: unknown;
}

export const NodeConfigModal: React.FC<NodeConfigModalProps> = ({
  node,
  sheetData,
  onSave,
  onClose,
  onOpenSheetSelector,
}) => {
  const [title, setTitle] = useState(node?.title || '');
  const [config, setConfig] = useState<WorkflowNodeConfig>(() => ({ ...(node?.config || {}) }));
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<TestStepResult | null>(null);

  if (!node) return null;

  const headers = sheetData?.headers || ['Email', 'Name', 'Company', 'Status', 'Phone'];
  const sampleRow = sheetData?.sampleRows?.[0] || {
    Email: 'john.doe@example.com',
    Name: 'John Doe',
    Company: 'Acme Technologies',
    Status: 'Active',
    Phone: '+1-555-0199',
  };

  const handleUpdate = <K extends keyof WorkflowNodeConfig>(key: K, value: WorkflowNodeConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  // Header KV management for External Webhook
  const handleAddHeader = () => {
    const list = config.headers || [];
    setConfig((prev) => ({ ...prev, headers: [...list, { key: '', value: '' }] }));
  };

  const handleUpdateHeader = (index: number, field: 'key' | 'value', val: string) => {
    const list = [...(config.headers || [])];
    list[index][field] = val;
    setConfig((prev) => ({ ...prev, headers: list }));
  };

  const handleRemoveHeader = (index: number) => {
    const list = [...(config.headers || [])];
    list.splice(index, 1);
    setConfig((prev) => ({ ...prev, headers: list }));
  };

  // Filter condition management
  const handleAddFilter = () => {
    const list = config.filterConditions || [];
    const firstField = headers[0] || 'Email';
    setConfig((prev) => ({
      ...prev,
      filterConditions: [...list, { field: firstField, operator: 'contains', value: '' }],
    }));
  };

  const handleUpdateFilter = (index: number, field: keyof FilterCondition, val: any) => {
    const list = [...(config.filterConditions || [])];
    list[index] = { ...list[index], [field]: val };
    setConfig((prev) => ({ ...prev, filterConditions: list }));
  };

  const handleRemoveFilter = (index: number) => {
    const list = [...(config.filterConditions || [])];
    list.splice(index, 1);
    setConfig((prev) => ({ ...prev, filterConditions: list }));
  };

  // Live Test Step action
  const handleTestStep = async () => {
    setTestLoading(true);
    setTestResult(null);
    try {
      const res = await fetch('/api/workflow/test-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeConfig: config, sampleRow }),
      });
      const data = await res.json();
      setTestResult(data);
    } catch (err: any) {
      setTestResult({ success: false, error: err.message || 'Test step failed' });
    } finally {
      setTestLoading(false);
    }
  };

  const insertVariable = (variable: string, targetField: 'subjectTemplate' | 'bodyTemplate' | 'jsonBodyTemplate' | 'webhookUrl') => {
    const token = `{{${variable}}}`;
    const current = String(config[targetField] || '');
    handleUpdate(targetField, current + token);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(3, 7, 18, 0.8)',
        backdropFilter: 'blur(8px)',
        zIndex: 100,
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
          maxWidth: '720px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px rgba(99, 102, 241, 0.2)',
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
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-md)',
                background:
                  node.type === 'action_webhook'
                    ? 'rgba(6, 182, 212, 0.2)'
                    : node.type === 'action_gmail'
                    ? 'rgba(239, 68, 68, 0.2)'
                    : node.type === 'filter_condition'
                    ? 'rgba(245, 158, 11, 0.2)'
                    : 'rgba(99, 102, 241, 0.2)',
                color:
                  node.type === 'action_webhook'
                    ? '#22d3ee'
                    : node.type === 'action_gmail'
                    ? '#f87171'
                    : node.type === 'filter_condition'
                    ? '#fbbf24'
                    : '#818cf8',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {getAppIcon(node.type, 26)}
            </div>

            <div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '18px',
                  fontWeight: '700',
                  color: 'var(--text-primary)',
                  outline: 'none',
                }}
              />
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>
                {node.type === 'action_webhook' && 'Configure custom HTTP REST API request with variables & headers'}
                {node.type === 'action_gmail' && 'Personalized dynamic email dispatch via Gmail API'}
                {node.type === 'filter_condition' && 'Filter out rows that do not match specified rules'}
                {node.type === 'transform_data' && 'Format and clean row field variables'}
                {node.type === 'action_discord_slack' && 'Send instant notifications to Discord or Slack channels'}
                {node.type === 'trigger_sheet' && 'Data source columns and sheet mapping'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="btn btn-secondary btn-icon"
            style={{ width: '34px', height: '34px', padding: 0 }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body / Config Forms */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Available variables badge pill bar */}
          <div>
            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
              AVAILABLE DYNAMIC VARIABLES (CLICK TO COPY/INSERT):
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {headers.map((h) => (
                <span
                  key={h}
                  onClick={() => {
                    if (node.type === 'action_webhook') insertVariable(h, 'webhookUrl');
                    else if (node.type === 'action_gmail') insertVariable(h, 'bodyTemplate');
                  }}
                  className="badge badge-primary"
                  style={{ cursor: 'pointer', userSelect: 'none' }}
                  title={`Sample: ${sampleRow[h] || '-'}`}
                >
                  +{`{{${h}}}`}
                </span>
              ))}
            </div>
          </div>

          {/* ========================================================================= */}
          {/* TYPE: GOOGLE SHEETS TRIGGER CONFIG */}
          {/* ========================================================================= */}
          {node.type === 'trigger_sheet' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                style={{
                  padding: '14px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(16, 185, 129, 0.08)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>
                    {config.spreadsheetName || sheetData?.spreadsheetTitle || 'No Sheet Connected'}
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                    Tab: {config.sheetTabName || sheetData?.selectedSheet || 'Sheet1'} • {sheetData?.totalRows || 0} rows detected
                  </div>
                </div>

                {onOpenSheetSelector && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenSheetSelector();
                    }}
                    className="btn btn-primary btn-sm"
                  >
                    Change Sheet
                  </button>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label className="form-label">Recipient Email Column</label>
                  <select
                    className="form-input"
                    value={config.emailColumn || headers[0]}
                    onChange={(e) => handleUpdate('emailColumn', e.target.value)}
                  >
                    {headers.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="form-label">Recipient Name Column</label>
                  <select
                    className="form-input"
                    value={config.nameColumn || headers[1] || headers[0]}
                    onChange={(e) => handleUpdate('nameColumn', e.target.value)}
                  >
                    {headers.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TYPE: EXTERNAL REST API / WEBHOOK CONFIG */}
          {/* ========================================================================= */}
          {node.type === 'action_webhook' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {/* Method + URL */}
              <div>
                <label className="form-label">HTTP Method & Target Endpoint URL</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <select
                    className="form-input"
                    style={{ width: '120px', fontWeight: '700' }}
                    value={config.httpMethod || 'POST'}
                    onChange={(e) => handleUpdate('httpMethod', e.target.value as any)}
                  >
                    <option value="POST">POST</option>
                    <option value="GET">GET</option>
                    <option value="PUT">PUT</option>
                    <option value="PATCH">PATCH</option>
                    <option value="DELETE">DELETE</option>
                  </select>

                  <input
                    type="text"
                    className="form-input"
                    style={{ flex: 1 }}
                    placeholder="https://api.yourcrm.com/v1/leads or custom Webhook URL"
                    value={config.webhookUrl || ''}
                    onChange={(e) => handleUpdate('webhookUrl', e.target.value)}
                  />
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                  Supports variable tokens e.g. <code style={{ color: 'var(--accent-primary)' }}>https://api.crm.com/leads?email={'{'}{'{'}Email{'}'}{'}'}</code>
                </span>
              </div>

              {/* Custom HTTP Headers */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label className="form-label" style={{ margin: 0 }}>HTTP Request Headers</label>
                  <button onClick={handleAddHeader} className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: '11px' }}>
                    <Plus size={12} /> Add Header
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {(config.headers || []).map((h, i) => (
                    <div key={i} style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Key (e.g. Authorization)"
                        value={h.key}
                        onChange={(e) => handleUpdateHeader(i, 'key', e.target.value)}
                        style={{ flex: 1 }}
                      />
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Value (e.g. Bearer secret_123 or {{ApiKey}})"
                        value={h.value}
                        onChange={(e) => handleUpdateHeader(i, 'value', e.target.value)}
                        style={{ flex: 2 }}
                      />
                      <button
                        onClick={() => handleRemoveHeader(i)}
                        className="btn btn-secondary btn-icon"
                        style={{ padding: '0 8px', color: '#f87171' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  {(!config.headers || config.headers.length === 0) && (
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic', padding: '6px' }}>
                      No custom headers. Defaults to <code style={{ color: '#818cf8' }}>Content-Type: application/json</code>
                    </div>
                  )}
                </div>
              </div>

              {/* JSON Body Payload */}
              {['POST', 'PUT', 'PATCH'].includes(config.httpMethod || 'POST') && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ margin: 0 }}>JSON Body Payload Template</label>
                    <button
                      onClick={() => {
                        const template: Record<string, string> = {};
                        headers.forEach((h) => { template[h.toLowerCase()] = `{{${h}}}`; });
                        handleUpdate('jsonBodyTemplate', JSON.stringify(template, null, 2));
                      }}
                      className="btn btn-secondary btn-sm"
                      style={{ padding: '3px 8px', fontSize: '11px' }}
                    >
                      <Sparkles size={12} /> Auto-Generate JSON
                    </button>
                  </div>
                  <textarea
                    className="form-input"
                    rows={5}
                    style={{ fontFamily: 'monospace', fontSize: '12px', lineHeight: '1.4' }}
                    placeholder={`{\n  "email": "{{Email}}",\n  "name": "{{Name}}",\n  "source": "SheetMail Automation"\n}`}
                    value={config.jsonBodyTemplate || ''}
                    onChange={(e) => handleUpdate('jsonBodyTemplate', e.target.value)}
                  />
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* TYPE: GMAIL ACTION CONFIG */}
          {/* ========================================================================= */}
          {node.type === 'action_gmail' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="form-label">Email Subject</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Important update for {{Name}}"
                  value={config.subjectTemplate || ''}
                  onChange={(e) => handleUpdate('subjectTemplate', e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Email Body (Supports Plaintext & HTML)</label>
                <textarea
                  className="form-input"
                  rows={8}
                  placeholder="Hi {{Name}},\n\nWe wanted to share an update with you..."
                  value={config.bodyTemplate || ''}
                  onChange={(e) => handleUpdate('bodyTemplate', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TYPE: FILTER CONDITION CONFIG */}
          {/* ========================================================================= */}
          {node.type === 'filter_condition' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <label className="form-label" style={{ margin: 0 }}>Match Condition:</label>
                  <select
                    className="form-input"
                    style={{ width: '130px', padding: '4px 8px' }}
                    value={config.filterMatchMode || 'all'}
                    onChange={(e) => handleUpdate('filterMatchMode', e.target.value as any)}
                  >
                    <option value="all">ALL Rules (AND)</option>
                    <option value="any">ANY Rule (OR)</option>
                  </select>
                </div>

                <button onClick={handleAddFilter} className="btn btn-secondary btn-sm" style={{ padding: '4px 10px', fontSize: '11px' }}>
                  <Plus size={12} /> Add Rule
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(config.filterConditions || []).map((c, i) => (
                  <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <select
                      className="form-input"
                      value={c.field}
                      onChange={(e) => handleUpdateFilter(i, 'field', e.target.value)}
                      style={{ flex: 1 }}
                    >
                      {headers.map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>

                    <select
                      className="form-input"
                      value={c.operator}
                      onChange={(e) => handleUpdateFilter(i, 'operator', e.target.value as any)}
                      style={{ width: '140px' }}
                    >
                      <option value="contains">contains</option>
                      <option value="not_contains">does not contain</option>
                      <option value="equals">equals</option>
                      <option value="not_equals">not equal to</option>
                      <option value="starts_with">starts with</option>
                      <option value="is_not_empty">is not empty</option>
                      <option value="is_empty">is empty</option>
                    </select>

                    {!['is_empty', 'is_not_empty'].includes(c.operator) && (
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Value (e.g. @gmail.com or Active)"
                        value={c.value}
                        onChange={(e) => handleUpdateFilter(i, 'value', e.target.value)}
                        style={{ flex: 1 }}
                      />
                    )}

                    <button
                      onClick={() => handleRemoveFilter(i)}
                      className="btn btn-secondary btn-icon"
                      style={{ color: '#f87171' }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}

                {(!config.filterConditions || config.filterConditions.length === 0) && (
                  <div style={{ padding: '16px', textAlign: 'center', background: 'rgba(255, 255, 255, 0.02)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)', fontSize: '13px' }}>
                    No filter rules set. All rows from the trigger will pass through. Click <strong>+ Add Rule</strong> above.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TYPE: DISCORD / SLACK NOTIFICATION */}
          {/* ========================================================================= */}
          {node.type === 'action_discord_slack' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="form-label">Discord / Slack Webhook URL</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://discord.com/api/webhooks/... or https://hooks.slack.com/services/..."
                  value={config.channelWebhookUrl || ''}
                  onChange={(e) => handleUpdate('channelWebhookUrl', e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Notification Message</label>
                <textarea
                  className="form-input"
                  rows={4}
                  placeholder="⚡ SheetMail Automation: Email dispatched to {{Name}} ({{Email}}) - Status: Processed"
                  value={config.notificationMessage || ''}
                  onChange={(e) => handleUpdate('notificationMessage', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TYPE: DATA TRANSFORM */}
          {/* ========================================================================= */}
          {node.type === 'transform_data' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="form-label">Target Field to Format</label>
                <select
                  className="form-input"
                  value={config.transformField || headers[0]}
                  onChange={(e) => handleUpdate('transformField', e.target.value)}
                >
                  {headers.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="form-label">Transformation Rule</label>
                <select
                  className="form-input"
                  value={config.transformType || 'capitalize_name'}
                  onChange={(e) => handleUpdate('transformType', e.target.value as any)}
                >
                  <option value="capitalize_name">Capitalize First Letter (e.g. john -&gt; John)</option>
                  <option value="fallback_value">Fallback Value if Empty (e.g. Valued Customer)</option>
                  <option value="trim_whitespace">Trim Whitespace</option>
                </select>
              </div>

              {config.transformType === 'fallback_value' && (
                <div>
                  <label className="form-label">Fallback Value</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Valued Customer"
                    value={config.transformFallback || ''}
                    onChange={(e) => handleUpdate('transformFallback', e.target.value)}
                  />
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* LIVE TEST STEP RUNNER & RESULTS */}
          {/* ========================================================================= */}
          <div
            style={{
              marginTop: '10px',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(99, 102, 241, 0.05)',
              border: '1px solid rgba(99, 102, 241, 0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: testResult ? '12px' : 0 }}>
              <div>
                <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>
                  ⚡ Test Step with Sample Data
                </span>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', margin: 0 }}>
                  Executes this node with row 1 sample data: <code style={{ color: '#818cf8' }}>{sampleRow.Email || sampleRow.Name || 'Sample'}</code>
                </p>
              </div>

              <button
                type="button"
                onClick={handleTestStep}
                disabled={testLoading}
                className="btn btn-secondary btn-sm"
                style={{ background: 'rgba(99, 102, 241, 0.2)', borderColor: 'var(--accent-primary)', color: '#c7d2fe' }}
              >
                {testLoading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span className="spinner" style={{ width: '12px', height: '12px' }} /> Testing...
                  </span>
                ) : (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Play size={12} fill="currentColor" /> Run Test Step
                  </span>
                )}
              </button>
            </div>

            {testResult && (
              <div
                className="animate-fade-in"
                style={{
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  background: testResult.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                  border: `1px solid ${testResult.success ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                  fontSize: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  {testResult.success ? (
                    <span style={{ color: '#34d399', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CheckCircle2 size={15} /> Test Succeeded
                    </span>
                  ) : (
                    <span style={{ color: '#f87171', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <AlertCircle size={15} /> Test Failed
                    </span>
                  )}
                  {testResult.statusCode && (
                    <span className="badge badge-secondary" style={{ fontSize: '10px' }}>
                      HTTP {testResult.statusCode}
                    </span>
                  )}
                  {testResult.durationMs && (
                    <span style={{ color: 'var(--text-muted)', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Clock size={11} /> {testResult.durationMs}ms
                    </span>
                  )}
                </div>

                <pre
                  style={{
                    maxHeight: '140px',
                    overflowY: 'auto',
                    background: 'rgba(0, 0, 0, 0.4)',
                    padding: '8px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    margin: 0,
                    color: '#e2e8f0',
                  }}
                >
                  {JSON.stringify(testResult, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--bg-surface-border)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '12px',
            background: 'rgba(255, 255, 255, 0.02)',
          }}
        >
          <button onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button
            onClick={() => {
              onSave(node.id, config, title);
              onClose();
            }}
            className="btn btn-primary"
          >
            Save Node Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
