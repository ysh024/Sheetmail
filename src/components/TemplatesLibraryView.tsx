'use client';

import React, { useState } from 'react';
import {
  BookTemplate,
  Sparkles,
  ArrowRight,
  Copy,
  Check,
  Tag,
  Mail,
  Send,
} from 'lucide-react';

interface TemplateItem {
  id: string;
  name: string;
  category: string;
  subject: string;
  body: string;
  tags: string[];
}

const DEFAULT_TEMPLATES: TemplateItem[] = [
  {
    id: 'welcome_onboarding',
    name: 'Personalized Onboarding Welcome',
    category: 'Onboarding',
    subject: 'Welcome to our platform, {{Name}}!',
    body: `Hi {{Name}},\n\nWe are thrilled to welcome you on board! Your account registered with {{Email}} is now fully active.\n\nHere is what you can explore today:\n• Complete your profile\n• Join our community channel\n• Book your 1-on-1 walkthrough\n\nIf you have any questions, feel free to reply directly to this email.\n\nWarm regards,\nCustomer Success Team`,
    tags: ['Name', 'Email'],
  },
  {
    id: 'event_invitation',
    name: 'Exclusive Webinar / Event Invitation',
    category: 'Marketing',
    subject: 'Special Invitation for {{Name}}: Private Demo Session',
    body: `Hey {{Name}},\n\nWe are hosting an exclusive session next Thursday and reserved a VIP spot for you.\n\nEvent: Product Deep Dive & Live Q&A\nDate: Thursday at 3:00 PM EST\n\nLooking forward to seeing you there!\n\nBest,\nEvents Team`,
    tags: ['Name'],
  },
  {
    id: 'account_update',
    name: 'Important Record / Account Notice',
    category: 'Operations',
    subject: 'Action Required: Update on your details for {{Name}}',
    body: `Hello {{Name}},\n\nThis is a quick verification note regarding your record:\n\nEmail: {{Email}}\nStatus: Active\n\nPlease confirm if your details are up to date by replying to this email.\n\nSincerely,\nOperations Team`,
    tags: ['Name', 'Email'],
  },
  {
    id: 'feedback_request',
    name: 'Client Feedback & Satisfaction Check',
    category: 'Support',
    subject: 'Quick question for you, {{Name}}?',
    body: `Hi {{Name}},\n\nI hope everything has been going smoothly with our services! How was your recent experience?\n\nWe would love to get your honest feedback (just 1 minute by replying to this email).\n\nThank you for your time!\n\nBest,\nSupport Director`,
    tags: ['Name'],
  },
];

interface TemplatesLibraryViewProps {
  onApplyTemplate: (subject: string, body: string) => void;
}

export const TemplatesLibraryView: React.FC<TemplatesLibraryViewProps> = ({ onApplyTemplate }) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="glass-panel" style={{ padding: '28px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
          paddingBottom: '16px',
          borderBottom: '1px solid var(--bg-surface-border)',
        }}
      >
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookTemplate size={22} color="var(--accent-primary)" />
            <span>Pre-Built Template Library</span>
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Choose from professionally crafted templates with auto-adapting variable placeholders
          </p>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '16px',
        }}
      >
        {DEFAULT_TEMPLATES.map((tmpl) => (
          <div
            key={tmpl.id}
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid var(--bg-surface-border)',
              borderRadius: 'var(--radius-md)',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span className="badge badge-primary" style={{ fontSize: '10px' }}>
                  {tmpl.category}
                </span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {tmpl.tags.map((t) => (
                    <span key={t} className="variable-chip" style={{ fontSize: '10px', padding: '2px 6px' }}>
                      {`{{${t}}}`}
                    </span>
                  ))}
                </div>
              </div>

              <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#ffffff', marginBottom: '8px' }}>
                {tmpl.name}
              </h3>

              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                <strong>Subject:</strong> {tmpl.subject}
              </div>

              <div
                style={{
                  fontSize: '12.5px',
                  color: 'var(--text-secondary)',
                  lineHeight: '1.5',
                  background: 'rgba(0, 0, 0, 0.25)',
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  maxHeight: '130px',
                  overflowY: 'auto',
                  whiteSpace: 'pre-wrap',
                  marginBottom: '16px',
                }}
              >
                {tmpl.body}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => handleCopy(tmpl.id, `${tmpl.subject}\n\n${tmpl.body}`)}
                className="btn btn-secondary btn-sm"
              >
                {copiedId === tmpl.id ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
                <span>{copiedId === tmpl.id ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={() => onApplyTemplate(tmpl.subject, tmpl.body)}
                className="btn btn-primary btn-sm"
              >
                <span>Use in Workflow</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
