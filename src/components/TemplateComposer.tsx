'use client';

import React, { useState, useRef } from 'react';
import {
  Send,
  Sparkles,
  Eye,
  MailCheck,
  Tag,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  SendHorizontal,
  FileText,
  AlertTriangle,
  Flame,
} from 'lucide-react';
import { SheetDataResponse, ColumnMapping } from '@/lib/types';
import { replaceTemplateVariables } from '@/lib/templateUtils';

interface TemplateComposerProps {
  sheetData: SheetDataResponse;
  mapping: ColumnMapping;
  subject: string;
  onSubjectChange: (val: string) => void;
  body: string;
  onBodyChange: (val: string) => void;
  onSendBulk: (testEmailOnly?: string) => void;
  onBack: () => void;
  isSending: boolean;
}

const TEMPLATE_PRESETS = [
  {
    name: 'Personalized Greeting',
    subject: 'Important update for {{Name}}',
    body: `Hi {{Name}},\n\nI hope you're having a productive week! I wanted to personally reach out and share a quick update regarding your account.\n\nPlease feel free to reply directly to this email if you have any questions.\n\nBest regards,\nYour Team`,
  },
  {
    name: 'Order / Account Notice',
    subject: 'Information regarding your details - {{Name}}',
    body: `Hello {{Name}},\n\nThank you for being with us! Here is the latest summary of your record:\n\nEmail on file: {{Email}}\n\nIf any information needs adjusting, let us know anytime.\n\nWarm regards,\nSupport Team`,
  },
  {
    name: 'Invitation & Follow-up',
    subject: 'Exclusive Invitation for {{Name}}',
    body: `Hey {{Name}},\n\nWe are hosting an upcoming session and would love to have you join us.\n\nLet us know if this time works for you!\n\nCheers,\nEvent Coordinator`,
  },
];

export const TemplateComposer: React.FC<TemplateComposerProps> = ({
  sheetData,
  mapping,
  subject,
  onSubjectChange,
  body,
  onBodyChange,
  onSendBulk,
  onBack,
  isSending,
}) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [previewRowIndex, setPreviewRowIndex] = useState(0);
  const [testEmailInput, setTestEmailInput] = useState('');
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [activeFocus, setActiveFocus] = useState<'subject' | 'body'>('body');

  const subjectInputRef = useRef<HTMLInputElement>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);

  const { headers, sampleRows, totalRows } = sheetData;
  const currentRowData = sampleRows[previewRowIndex] || sampleRows[0] || {};

  // Insert variable tag into the active input at current cursor position
  const insertVariable = (header: string) => {
    const variableTag = `{{${header}}}`;

    if (activeFocus === 'subject') {
      const input = subjectInputRef.current;
      if (input) {
        const start = input.selectionStart || subject.length;
        const end = input.selectionEnd || subject.length;
        const newSubject = subject.slice(0, start) + variableTag + subject.slice(end);
        onSubjectChange(newSubject);
        setTimeout(() => {
          input.focus();
          input.setSelectionRange(start + variableTag.length, start + variableTag.length);
        }, 0);
      } else {
        onSubjectChange(subject + variableTag);
      }
    } else {
      const textarea = bodyTextareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart || body.length;
        const end = textarea.selectionEnd || body.length;
        const newBody = body.slice(0, start) + variableTag + body.slice(end);
        onBodyChange(newBody);
        setTimeout(() => {
          textarea.focus();
          textarea.setSelectionRange(start + variableTag.length, start + variableTag.length);
        }, 0);
      } else {
        onBodyChange(body + variableTag);
      }
    }
  };

  const handleApplyPreset = (preset: (typeof TEMPLATE_PRESETS)[0]) => {
    // Replace 'Name' or 'Email' in preset with actual mapped column names if available
    let s = preset.subject;
    let b = preset.body;

    if (mapping.nameColumn && mapping.nameColumn !== 'Name') {
      s = s.replace(/\{\{Name\}\}/g, `{{${mapping.nameColumn}}}`);
      b = b.replace(/\{\{Name\}\}/g, `{{${mapping.nameColumn}}}`);
    }
    if (mapping.emailColumn && mapping.emailColumn !== 'Email') {
      s = s.replace(/\{\{Email\}\}/g, `{{${mapping.emailColumn}}}`);
      b = b.replace(/\{\{Email\}\}/g, `{{${mapping.emailColumn}}}`);
    }

    onSubjectChange(s);
    onBodyChange(b);
  };

  const handleSendTestEmail = async () => {
    if (!testEmailInput.trim()) return;
    setIsSendingTest(true);
    try {
      await onSendBulk(testEmailInput.trim());
    } finally {
      setIsSendingTest(false);
    }
  };

  const personalizedSubject = replaceTemplateVariables(subject, currentRowData);
  const personalizedBody = replaceTemplateVariables(body, currentRowData);
  const recipientEmail = currentRowData[mapping.emailColumn] || '(No email in row)';

  return (
    <div className="glass-panel" style={{ padding: '28px' }}>
      {/* Title & Tabs */}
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
          <h2 style={{ fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={22} color="var(--accent-primary)" />
            <span>Compose Email Template</span>
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Write one template with dynamic variables and personalize for all{' '}
            <strong style={{ color: '#ffffff' }}>{totalRows} recipients</strong>.
          </p>
        </div>

        {/* View mode toggle */}
        <div
          style={{
            display: 'flex',
            background: 'rgba(0, 0, 0, 0.3)',
            padding: '4px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--bg-surface-border)',
          }}
        >
          <button
            onClick={() => setActiveTab('editor')}
            className={`btn btn-sm ${activeTab === 'editor' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ border: 'none' }}
          >
            <FileText size={14} />
            <span>Editor</span>
          </button>
          <button
            onClick={() => setActiveTab('preview')}
            className={`btn btn-sm ${activeTab === 'preview' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ border: 'none' }}
          >
            <Eye size={14} />
            <span>Live Preview ({sampleRows.length} sample rows)</span>
          </button>
        </div>
      </div>

      {/* Available Variable Badges (Click to insert) */}
      <div
        style={{
          marginBottom: '20px',
          padding: '14px 16px',
          background: 'rgba(99, 102, 241, 0.06)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid rgba(99, 102, 241, 0.2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
          <Tag size={14} color="#818cf8" />
          <span style={{ fontSize: '12px', fontWeight: '700', color: '#c7d2fe', textTransform: 'uppercase' }}>
            Click variables to insert into {activeFocus === 'subject' ? 'Subject' : 'Email Body'}:
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {headers.map((header) => (
            <button
              key={header}
              type="button"
              onClick={() => insertVariable(header)}
              className="variable-chip"
              title={`Insert {{${header}}}`}
            >
              <span>+</span>
              <span>{`{{${header}}}`}</span>
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'editor' ? (
        <div>
          {/* Preset Templates */}
          <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
              Quick Templates:
            </span>
            {TEMPLATE_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => handleApplyPreset(preset)}
                className="btn btn-secondary btn-sm"
                style={{ fontSize: '12px', padding: '4px 10px' }}
              >
                <Sparkles size={12} color="#a855f7" />
                <span>{preset.name}</span>
              </button>
            ))}
          </div>

          {/* Subject Field */}
          <div style={{ marginBottom: '16px' }}>
            <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Email Subject</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Supports variables like <code style={{ color: '#818cf8' }}>{'{{' + (mapping.nameColumn || 'Name') + '}}'}</code>
              </span>
            </label>
            <input
              ref={subjectInputRef}
              type="text"
              className="input-field"
              placeholder="e.g. Special update for {{Name}}"
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
              onFocus={() => setActiveFocus('subject')}
              style={{ fontSize: '15px', fontWeight: '500' }}
            />
          </div>

          {/* Body Field */}
          <div style={{ marginBottom: '24px' }}>
            <label className="input-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Email Body Template</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Plain text or formatted text (line breaks preserved)
              </span>
            </label>
            <textarea
              ref={bodyTextareaRef}
              className="input-field"
              placeholder={`Hi {{${mapping.nameColumn || 'Name'}}},\n\nWe wanted to reach out regarding your recent inquiry...\n\nBest regards,\nYour Team`}
              value={body}
              onChange={(e) => onBodyChange(e.target.value)}
              onFocus={() => setActiveFocus('body')}
              style={{ minHeight: '220px', fontSize: '14px', lineHeight: '1.6' }}
            />
          </div>
        </div>
      ) : (
        /* Live Preview Mode */
        <div style={{ marginBottom: '24px' }}>
          {/* Row navigator */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
              padding: '10px 16px',
              background: 'rgba(0, 0, 0, 0.25)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--bg-surface-border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Previewing Row:</span>
              <strong style={{ color: '#ffffff' }}>
                {previewRowIndex + 1} of {sampleRows.length}
              </strong>
              <span className="badge badge-primary" style={{ fontSize: '11px' }}>
                {recipientEmail}
              </span>
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                type="button"
                onClick={() => setPreviewRowIndex((prev) => Math.max(0, prev - 1))}
                disabled={previewRowIndex === 0}
                className="btn btn-secondary btn-sm"
                style={{ padding: '4px 8px' }}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setPreviewRowIndex((prev) => Math.min(sampleRows.length - 1, prev + 1))}
                disabled={previewRowIndex >= sampleRows.length - 1}
                className="btn btn-secondary btn-sm"
                style={{ padding: '4px 8px' }}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Rendered Email Preview Window */}
          <div
            style={{
              background: '#ffffff',
              color: '#0f172a',
              borderRadius: 'var(--radius-md)',
              padding: '24px',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '14px', marginBottom: '18px' }}>
              <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '4px' }}>
                <strong>To:</strong> {recipientEmail}
              </div>
              <div style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a' }}>
                {personalizedSubject || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>No Subject Specified</span>}
              </div>
            </div>
            <div
              style={{
                fontSize: '14px',
                lineHeight: '1.7',
                whiteSpace: 'pre-wrap',
                color: '#334155',
                minHeight: '120px',
              }}
            >
              {personalizedBody || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Email body is empty...</span>}
            </div>
          </div>
        </div>
      )}

      {/* Test Email Section */}
      <div
        style={{
          padding: '16px 20px',
          background: 'rgba(0, 0, 0, 0.25)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--bg-surface-border)',
          marginBottom: '28px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
        }}
      >
        <div>
          <div style={{ fontSize: '13px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MailCheck size={16} color="#34d399" />
            <span>Send a Single Test Email First (Recommended)</span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Sends row #1 data to your own test address so you can review formatting in your inbox.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', minWidth: '320px' }}>
          <input
            type="email"
            className="input-field"
            placeholder="your-email@gmail.com"
            value={testEmailInput}
            onChange={(e) => setTestEmailInput(e.target.value)}
            style={{ fontSize: '13px', padding: '8px 12px' }}
          />
          <button
            type="button"
            onClick={handleSendTestEmail}
            disabled={!testEmailInput || !subject || !body || isSendingTest}
            className="btn btn-secondary btn-sm"
            style={{ flexShrink: 0 }}
          >
            <SendHorizontal size={14} />
            <span>{isSendingTest ? 'Sending...' : 'Send Test'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button onClick={onBack} className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Mapping</span>
        </button>

        <button
          onClick={() => onSendBulk()}
          disabled={!subject.trim() || !body.trim() || isSending}
          className="btn btn-primary btn-lg"
          style={{ padding: '14px 32px', gap: '10px' }}
        >
          <Send size={18} />
          <span>Send Bulk Emails Now ({totalRows} Recipients)</span>
        </button>
      </div>
    </div>
  );
};
