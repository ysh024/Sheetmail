'use client';

import React, { useState } from 'react';
import {
  WorkflowNode,
  WorkflowNodeConfig,
  HeaderPair,
  QueryParamPair,
  AuthType,
} from '@/lib/workflowTypes';
import { SheetDataResponse } from '@/lib/types';
import { getAppIcon } from './AppIcons';
import {
  X,
  Play,
  Plus,
  Trash2,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Settings,
} from 'lucide-react';

interface EnhancedApiConfigDrawerProps {
  node: WorkflowNode;
  sheetData: SheetDataResponse | null;
  onSave: (nodeId: string, updatedConfig: WorkflowNodeConfig, updatedTitle?: string) => void;
  onClose: () => void;
}

type TabType = 'url' | 'auth' | 'headers' | 'params' | 'body' | 'test';

const PRESETS = [
  {
    name: 'Custom Webhook / REST API',
    method: 'POST' as const,
    url: 'https://httpbin.org/post',
    authType: 'none' as AuthType,
    body: '{\n  "email": "{{Email}}",\n  "name": "{{Name}}",\n  "event": "contact_created"\n}',
  },
  {
    name: 'Generic Outbound Webhook',
    method: 'POST' as const,
    url: 'https://webhook.site/YOUR_CUSTOM_URL_ID',
    authType: 'none' as AuthType,
    body: '{\n  "email": "{{Email}}",\n  "name": "{{Name}}",\n  "source": "SheetMail Automation"\n}',
  },
  {
    name: 'Custom REST API Endpoint',
    method: 'POST' as const,
    url: 'https://api.yourdomain.com/v1/webhook',
    authType: 'none' as AuthType,
    body: '{\n  "email": "{{Email}}",\n  "name": "{{Name}}"\n}',
  },
  {
    name: 'HubSpot CRM Contact API',
    method: 'POST' as const,
    url: 'https://api.hubapi.com/crm/v3/objects/contacts',
    authType: 'bearer' as AuthType,
    headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
    body: '{\n  "properties": {\n    "email": "{{Email}}",\n    "firstname": "{{Name}}"\n  }\n}',
  },
  {
    name: 'Airtable Create Record API',
    method: 'POST' as const,
    url: 'https://api.airtable.com/v0/YOUR_BASE_ID/YOUR_TABLE_NAME',
    authType: 'bearer' as AuthType,
    headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
    body: '{\n  "records": [\n    {\n      "fields": {\n        "Email": "{{Email}}",\n        "Name": "{{Name}}"\n      }\n    }\n  ]\n}',
  },
];

export const EnhancedApiConfigDrawer: React.FC<EnhancedApiConfigDrawerProps> = ({
  node,
  sheetData,
  onSave,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('url');
  const [title, setTitle] = useState(node.title);
  const [config, setConfig] = useState<WorkflowNodeConfig>({
    httpMethod: node.config.httpMethod || 'POST',
    webhookUrl: node.config.webhookUrl || '',
    authType: node.config.authType || 'none',
    authToken: node.config.authToken || '',
    authHeaderName: node.config.authHeaderName || 'X-API-Key',
    authApiKeyLocation: node.config.authApiKeyLocation || 'header',
    authUsername: node.config.authUsername || '',
    authPassword: node.config.authPassword || '',
    headers: node.config.headers || [{ key: 'Content-Type', value: 'application/json', enabled: true }],
    queryParams: node.config.queryParams || [],
    bodyType: node.config.bodyType || 'json',
    jsonBodyTemplate: node.config.jsonBodyTemplate || '{\n  "email": "{{Email}}",\n  "name": "{{Name}}"\n}',
    timeoutMs: node.config.timeoutMs || 8000,
    ...node.config,
  });

  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);

  const headers = sheetData?.headers || ['Email', 'Name', 'Company', 'Status', 'Phone'];
  const sampleRow = sheetData?.sampleRows?.[0] || {
    Email: 'john.doe@example.com',
    Name: 'John Doe',
    Company: 'Acme Corp',
    Status: 'Lead',
  };

  const updateConfig = <K extends keyof WorkflowNodeConfig>(key: K, val: WorkflowNodeConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: val }));
  };

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setConfig((prev) => ({
      ...prev,
      httpMethod: preset.method,
      webhookUrl: preset.url,
      authType: preset.authType,
      jsonBodyTemplate: preset.body,
      headers: preset.headers || prev.headers,
    }));
    setTitle(preset.name);
  };

  // Header helpers
  const handleAddHeader = () => {
    setConfig((prev) => ({
      ...prev,
      headers: [...(prev.headers || []), { key: '', value: '', enabled: true }],
    }));
  };

  const handleUpdateHeader = (idx: number, field: keyof HeaderPair, val: any) => {
    const list = [...(config.headers || [])];
    list[idx] = { ...list[idx], [field]: val };
    setConfig((prev) => ({ ...prev, headers: list }));
  };

  const handleRemoveHeader = (idx: number) => {
    const list = [...(config.headers || [])];
    list.splice(idx, 1);
    setConfig((prev) => ({ ...prev, headers: list }));
  };

  // Query Params helpers
  const handleAddParam = () => {
    setConfig((prev) => ({
      ...prev,
      queryParams: [...(prev.queryParams || []), { key: '', value: '', enabled: true }],
    }));
  };

  const handleUpdateParam = (idx: number, field: keyof QueryParamPair, val: any) => {
    const list = [...(config.queryParams || [])];
    list[idx] = { ...list[idx], [field]: val };
    setConfig((prev) => ({ ...prev, queryParams: list }));
  };

  const handleRemoveParam = (idx: number) => {
    const list = [...(config.queryParams || [])];
    list.splice(idx, 1);
    setConfig((prev) => ({ ...prev, queryParams: list }));
  };

  // Live test runner
  const handleRunTest = async () => {
    setTestLoading(true);
    setTestResult(null);
    setActiveTab('test');
    try {
      const res = await fetch('/api/workflow/test-step', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodeConfig: config, sampleRow }),
      });
      const data = await res.json();
      setTestResult(data);
    } catch (err: any) {
      setTestResult({ success: false, error: err.message || 'Test request failed' });
    } finally {
      setTestLoading(false);
    }
  };

  const insertVariable = (token: string, field: 'webhookUrl' | 'jsonBodyTemplate') => {
    const tag = `{{${token}}}`;
    const curr = String(config[field] || '');
    updateConfig(field, curr + tag);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(3, 7, 18, 0.85)',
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
          maxWidth: '820px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 40px rgba(6, 182, 212, 0.25)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '18px 24px',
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
                background: 'rgba(6, 182, 212, 0.2)',
                color: '#22d3ee',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {getAppIcon('action_webhook', 24)}
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="badge" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', fontSize: '10px' }}>
                  EXTERNAL API CONNECTOR
                </span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    fontSize: '17px',
                    fontWeight: '800',
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                />
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>
                Connect custom REST APIs, Webhooks, CRMs, and external endpoints
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={handleRunTest}
              disabled={testLoading || !config.webhookUrl}
              className="btn btn-secondary btn-sm"
              style={{ background: 'rgba(6, 182, 212, 0.15)', borderColor: '#22d3ee', color: '#22d3ee' }}
            >
              {testLoading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="spinner" style={{ width: '12px', height: '12px' }} /> Testing...
                </span>
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Play size={12} fill="currentColor" /> Test Request
                </span>
              )}
            </button>

            <button onClick={onClose} className="btn btn-secondary btn-icon" style={{ width: '32px', height: '32px', padding: 0 }}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Integration Preset Bar */}
        <div
          style={{
            padding: '10px 24px',
            background: 'rgba(0, 0, 0, 0.25)',
            borderBottom: '1px solid var(--bg-surface-border)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            overflowX: 'auto',
          }}
        >
          <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Quick Presets:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => handleApplyPreset(p)}
              className="btn btn-secondary btn-sm"
              style={{ padding: '3px 8px', fontSize: '11px', whiteSpace: 'nowrap' }}
            >
              {p.name}
            </button>
          ))}
        </div>

        {/* Sub Navigation Tabs */}
        <div
          style={{
            padding: '0 24px',
            borderBottom: '1px solid var(--bg-surface-border)',
            display: 'flex',
            gap: '16px',
            background: 'rgba(255, 255, 255, 0.01)',
          }}
        >
          {[
            { id: 'url', label: '1. Method & Endpoint' },
            { id: 'auth', label: '2. Authentication' },
            { id: 'headers', label: `3. Headers (${(config.headers || []).filter((h) => h.enabled !== false).length})` },
            { id: 'params', label: `4. Query Params (${(config.queryParams || []).filter((q) => q.enabled !== false).length})` },
            { id: 'body', label: '5. Body Payload' },
            { id: 'test', label: testResult ? '6. Test Results ✓' : '6. Test Step' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              style={{
                padding: '12px 0',
                background: 'transparent',
                border: 'none',
                borderBottom: activeTab === tab.id ? '2px solid #22d3ee' : '2px solid transparent',
                color: activeTab === tab.id ? '#22d3ee' : 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '18px' }}>
          
          {/* Dynamic Variable Chips */}
          <div>
            <span style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
              CLICK VARIABLE TO INSERT INTO ACTIVE FIELD:
            </span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {headers.map((h) => (
                <span
                  key={h}
                  onClick={() => insertVariable(h, activeTab === 'body' ? 'jsonBodyTemplate' : 'webhookUrl')}
                  className="badge badge-primary"
                  style={{ cursor: 'pointer', userSelect: 'none', background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', borderColor: '#22d3ee40' }}
                  title={`Row 1 Value: ${sampleRow[h] || '-'}`}
                >
                  +{`{{${h}}}`}
                </span>
              ))}
            </div>
          </div>

          {/* TAB 1: Method & Endpoint URL */}
          {activeTab === 'url' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="form-label">HTTP Method & Target Endpoint URL</label>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <select
                    className="form-input"
                    style={{ width: '130px', fontWeight: '800', color: '#22d3ee' }}
                    value={config.httpMethod || 'POST'}
                    onChange={(e) => updateConfig('httpMethod', e.target.value as any)}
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
                    style={{ flex: 1, fontFamily: 'monospace' }}
                    placeholder="https://api.yourcrm.com/v1/leads?email={{Email}}"
                    value={config.webhookUrl || ''}
                    onChange={(e) => updateConfig('webhookUrl', e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Request Timeout (Milliseconds)</label>
                <input
                  type="number"
                  className="form-input"
                  style={{ width: '160px' }}
                  value={config.timeoutMs || 8000}
                  onChange={(e) => updateConfig('timeoutMs', Number(e.target.value))}
                />
              </div>
            </div>
          )}

          {/* TAB 2: Authentication */}
          {activeTab === 'auth' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label className="form-label">Authentication Type</label>
                <select
                  className="form-input"
                  style={{ width: '220px', fontWeight: '700' }}
                  value={config.authType || 'none'}
                  onChange={(e) => updateConfig('authType', e.target.value as AuthType)}
                >
                  <option value="none">No Authentication</option>
                  <option value="bearer">Bearer Token</option>
                  <option value="api_key">API Key</option>
                  <option value="basic">Basic Auth (User / Password)</option>
                </select>
              </div>

              {config.authType === 'bearer' && (
                <div>
                  <label className="form-label">Bearer Token</label>
                  <input
                    type="password"
                    className="form-input"
                    placeholder="eyJhbGciOi... or {{ApiKeyToken}}"
                    value={config.authToken || ''}
                    onChange={(e) => updateConfig('authToken', e.target.value)}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px', display: 'block' }}>
                    Will automatically send <code style={{ color: '#22d3ee' }}>Authorization: Bearer &lt;token&gt;</code> header.
                  </span>
                </div>
              )}

              {config.authType === 'api_key' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                      <label className="form-label">Key Name / Header</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="X-API-Key or api_key"
                        value={config.authHeaderName || 'X-API-Key'}
                        onChange={(e) => updateConfig('authHeaderName', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label">Add To</label>
                      <select
                        className="form-input"
                        value={config.authApiKeyLocation || 'header'}
                        onChange={(e) => updateConfig('authApiKeyLocation', e.target.value as any)}
                      >
                        <option value="header">HTTP Header</option>
                        <option value="query">Query Parameter</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="form-label">API Key Value</label>
                    <input
                      type="password"
                      className="form-input"
                      placeholder="secret_key_123"
                      value={config.authToken || ''}
                      onChange={(e) => updateConfig('authToken', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {config.authType === 'basic' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="form-label">Username</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="admin"
                      value={config.authUsername || ''}
                      onChange={(e) => updateConfig('authUsername', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="form-label">Password</label>
                    <input
                      type="password"
                      className="form-input"
                      placeholder="••••••••"
                      value={config.authPassword || ''}
                      onChange={(e) => updateConfig('authPassword', e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Headers */}
          {activeTab === 'headers' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: '700' }}>Custom HTTP Headers</span>
                <button onClick={handleAddHeader} className="btn btn-secondary btn-sm">
                  <Plus size={12} /> Add Header
                </button>
              </div>

              {(config.headers || []).map((h, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="checkbox"
                    checked={h.enabled !== false}
                    onChange={(e) => handleUpdateHeader(i, 'enabled', e.target.checked)}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Header Key (e.g. Content-Type)"
                    value={h.key}
                    onChange={(e) => handleUpdateHeader(i, 'key', e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Value (e.g. application/json or {{ApiKey}})"
                    value={h.value}
                    onChange={(e) => handleUpdateHeader(i, 'value', e.target.value)}
                    style={{ flex: 2 }}
                  />
                  <button onClick={() => handleRemoveHeader(i)} className="btn btn-secondary btn-icon" style={{ color: '#f87171' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: Query Parameters */}
          {activeTab === 'params' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: '700' }}>URL Query Parameters</span>
                <button onClick={handleAddParam} className="btn btn-secondary btn-sm">
                  <Plus size={12} /> Add Parameter
                </button>
              </div>

              {(config.queryParams || []).map((q, i) => (
                <div key={i} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="checkbox"
                    checked={q.enabled !== false}
                    onChange={(e) => handleUpdateParam(i, 'enabled', e.target.checked)}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Parameter (e.g. status)"
                    value={q.key}
                    onChange={(e) => handleUpdateParam(i, 'key', e.target.value)}
                    style={{ flex: 1 }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Value (e.g. active or {{Status}})"
                    value={q.value}
                    onChange={(e) => handleUpdateParam(i, 'value', e.target.value)}
                    style={{ flex: 2 }}
                  />
                  <button onClick={() => handleRemoveParam(i)} className="btn btn-secondary btn-icon" style={{ color: '#f87171' }}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}

              {(!config.queryParams || config.queryParams.length === 0) && (
                <div style={{ padding: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                  No query parameters configured. Click <strong>+ Add Parameter</strong> to append query key-value pairs.
                </div>
              )}
            </div>
          )}

          {/* TAB 5: Body Payload */}
          {activeTab === 'body' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" style={{ margin: 0 }}>JSON Body Payload Template</label>
                <button
                  onClick={() => {
                    const obj: Record<string, string> = {};
                    headers.forEach((h) => { obj[h.toLowerCase()] = `{{${h}}}`; });
                    updateConfig('jsonBodyTemplate', JSON.stringify(obj, null, 2));
                  }}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: '3px 8px', fontSize: '11px' }}
                >
                  <Sparkles size={12} /> Auto-Generate from Headers
                </button>
              </div>

              <textarea
                className="form-input"
                rows={9}
                style={{ fontFamily: 'monospace', fontSize: '12.5px', lineHeight: '1.45' }}
                value={config.jsonBodyTemplate || ''}
                onChange={(e) => updateConfig('jsonBodyTemplate', e.target.value)}
                placeholder="{\n  &quot;email&quot;: &quot;{{Email}}&quot;,\n  &quot;name&quot;: &quot;{{Name}}&quot;\n}"
              />
            </div>
          )}

          {/* TAB 6: Live Test & Response Schema */}
          {activeTab === 'test' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: '14px', fontWeight: '800' }}>Live API Test Console</span>
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', margin: 0 }}>
                    Executes request with row 1 sample data: <code style={{ color: '#22d3ee' }}>{sampleRow.Email || 'Sample'}</code>
                  </p>
                </div>

                <button
                  onClick={handleRunTest}
                  disabled={testLoading}
                  className="btn btn-primary btn-sm"
                  style={{ background: '#0891b2', borderColor: '#22d3ee' }}
                >
                  {testLoading ? 'Executing...' : 'Run Test Step'}
                </button>
              </div>

              {testResult ? (
                <div
                  className="animate-fade-in"
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    background: testResult.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    border: `1px solid ${testResult.success ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    {testResult.success ? (
                      <span style={{ color: '#34d399', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <CheckCircle2 size={16} /> HTTP {testResult.statusCode} OK
                      </span>
                    ) : (
                      <span style={{ color: '#f87171', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <AlertCircle size={16} /> Request Failed ({testResult.statusCode || 'Error'})
                      </span>
                    )}

                    {testResult.durationMs && (
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                        <Clock size={12} /> {testResult.durationMs}ms
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', marginBottom: '4px' }}>
                    RESPONSE BODY:
                  </div>
                  <pre
                    style={{
                      maxHeight: '180px',
                      overflowY: 'auto',
                      background: 'rgba(0, 0, 0, 0.5)',
                      padding: '10px',
                      borderRadius: '4px',
                      fontSize: '11.5px',
                      fontFamily: 'monospace',
                      color: '#e2e8f0',
                      margin: 0,
                    }}
                  >
                    {JSON.stringify(testResult.responseBody || testResult, null, 2)}
                  </pre>
                </div>
              ) : (
                <div style={{ padding: '30px', textAlign: 'center', background: 'rgba(255, 255, 255, 0.02)', borderRadius: 'var(--radius-md)', color: 'var(--text-muted)', fontSize: '13px' }}>
                  Click <strong>Run Test Step</strong> to verify your external API URL, authentication, and headers.
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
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
            style={{ background: '#0891b2', borderColor: '#22d3ee' }}
          >
            Save API Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
