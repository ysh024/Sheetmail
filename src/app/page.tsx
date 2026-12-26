'use client';

import React, { useState, useEffect } from 'react';
import { Sidebar, ActiveTabType } from '@/components/Sidebar';
import { WorkflowCanvas } from '@/components/WorkflowCanvas';
import { CampaignsView } from '@/components/CampaignsView';
import { SheetsExplorerView } from '@/components/SheetsExplorerView';
import { TemplatesLibraryView } from '@/components/TemplatesLibraryView';
import { SettingsView } from '@/components/SettingsView';
import { BulkSenderModal } from '@/components/BulkSenderModal';
import { EnvConfigModal } from '@/components/EnvConfigModal';
import { WelcomeLandingPage } from '@/components/WelcomeLandingPage';
import {
  UserSession,
  SheetDataResponse,
  ColumnMapping,
  BulkSendResponse,
  SendEmailResult,
} from '@/lib/types';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<ActiveTabType>('workflow');
  const [session, setSession] = useState<UserSession | null>(null);
  const [config, setConfig] = useState({ hasGoogleEnv: false, isSupabaseConfigured: false });
  const [currentStep, setCurrentStep] = useState(1);

  // Sheet data state
  const [selectedSheetId, setSelectedSheetId] = useState('');
  const [selectedSheetTitle, setSelectedSheetTitle] = useState('');
  const [selectedTabName, setSelectedTabName] = useState('');
  const [sheetData, setSheetData] = useState<SheetDataResponse | null>(null);
  const [isLoadingSheet, setIsLoadingSheet] = useState(false);

  // Mapping state
  const [mapping, setMapping] = useState<ColumnMapping>({
    emailColumn: '',
    nameColumn: '',
  });

  // Template state
  const [subjectTemplate, setSubjectTemplate] = useState('Important update for {{Name}}');
  const [bodyTemplate, setBodyTemplate] = useState(
    'Hi {{Name}},\n\nI hope this email finds you well!\n\nThis is a personalized note sent directly through SheetMail Automation.\n\nBest regards,\nYour Team'
  );

  // Sending state
  const [isSending, setIsSending] = useState(false);
  const [sendProgress, setSendProgress] = useState({ total: 0, sent: 0, failed: 0 });
  const [liveResults, setLiveResults] = useState<SendEmailResult[]>([]);
  const [sendResult, setSendResult] = useState<BulkSendResponse | null>(null);
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);

  // Modals state
  const [isEnvModalOpen, setIsEnvModalOpen] = useState(false);
  const [bannerNotice, setBannerNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // 1. Session verification
  const checkAuthStatus = async () => {
    try {
      const res = await fetch('/api/auth/status', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.isAuthenticated && data.user) {
          setSession({
            userId: data.user.userId,
            email: data.user.email,
            name: data.user.name,
            picture: data.user.picture,
            isAuthenticated: true,
            hasRefreshToken: data.user.hasRefreshToken,
          });
        } else {
          setSession(null);
        }
        if (data.config) {
          setConfig(data.config);
        }
      } else {
        setSession(null);
      }
    } catch (err) {
      console.warn('Session verification fallback:', err);
      setSession(null);
    }
  };

  useEffect(() => {
    checkAuthStatus();

    // Check URL parameters for OAuth status redirects
    const params = new URLSearchParams(window.location.search);
    if (params.get('auth_success')) {
      setBannerNotice({ type: 'success', message: 'Successfully connected Google Workspace with Gmail & Sheets permissions!' });
      window.history.replaceState({}, '', '/');
    } else if (params.get('auth_error')) {
      setBannerNotice({ type: 'error', message: `Authentication Failed: ${params.get('auth_error')}` });
      window.history.replaceState({}, '', '/');
    }
  }, []);

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  // 2. Fetch sheet details when user picks a sheet
  const handleSelectSheet = async (sheetId: string, sheetTitle: string, tabName?: string) => {
    setSelectedSheetId(sheetId);
    setSelectedSheetTitle(sheetTitle);
    setIsLoadingSheet(true);
    setBannerNotice(null);

    try {
      const url = `/api/sheets/data?spreadsheetId=${encodeURIComponent(sheetId)}${tabName ? `&tabName=${encodeURIComponent(tabName)}` : ''}`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.details || data.error || 'Failed to read sheet');
      }

      setSheetData(data);
      setSelectedTabName(data.selectedSheet || '');

      // Auto-detect columns
      const headers = data.headers as string[];
      let detectedEmail = '';
      let detectedName = '';

      headers.forEach((h) => {
        const lower = h.toLowerCase();
        if (!detectedEmail && (lower.includes('email') || lower.includes('mail'))) {
          detectedEmail = h;
        }
        if (!detectedName && (lower.includes('name') || lower.includes('client') || lower.includes('customer'))) {
          detectedName = h;
        }
      });

      if (!detectedEmail && headers.length > 0) {
        detectedEmail = headers[0];
      }

      setMapping({
        emailColumn: detectedEmail,
        nameColumn: detectedName,
      });

      // Switch to Workflow Builder tab and step 2
      setActiveTab('workflow');
      setCurrentStep(2);
    } catch (err: unknown) {
      console.error('Error loading sheet:', err);
      const msg = err instanceof Error ? err.message : 'Failed to load spreadsheet data';
      setBannerNotice({ type: 'error', message: msg });
    } finally {
      setIsLoadingSheet(false);
    }
  };

  // 3. Handle tab switch within sheet
  const handleSelectTab = (tabName: string) => {
    if (selectedSheetId) {
      handleSelectSheet(selectedSheetId, selectedSheetTitle, tabName);
    }
  };

  // 4. Apply template from Template Library
  const handleApplyTemplate = (subject: string, body: string) => {
    setSubjectTemplate(subject);
    setBodyTemplate(body);
    setActiveTab('workflow');
    if (sheetData && mapping.emailColumn) {
      setCurrentStep(3);
    }
    setBannerNotice({ type: 'success', message: 'Applied template to your active workflow!' });
  };

  // 5. Handle bulk send with Real-Time SSE streaming
  const handleSendBulk = async (testEmailOnly?: string) => {
    if (!sheetData || !mapping.emailColumn) return;

    setIsSending(true);
    setLiveResults([]);

    if (!testEmailOnly) {
      setIsSendModalOpen(true);
      setSendProgress({ total: sheetData.totalRows, sent: 0, failed: 0 });
      setSendResult(null);
    }

    try {
      const payload = {
        spreadsheetId: sheetData.spreadsheetId,
        spreadsheetName: sheetData.spreadsheetTitle,
        sheetTabName: selectedTabName,
        subjectTemplate,
        bodyTemplate,
        emailColumn: mapping.emailColumn,
        nameColumn: mapping.nameColumn,
        delayMs: 1000,
        testEmail: testEmailOnly,
      };

      const response = await fetch('/api/send-bulk?stream=true', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.details || errJson.error || 'Failed to start bulk send');
      }

      if (testEmailOnly) {
        setBannerNotice({
          type: 'success',
          message: `Test email sent to ${testEmailOnly}! Check your inbox.`,
        });
        setIsSending(false);
        return;
      }

      // Read SSE stream
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const block of lines) {
            const eventMatch = block.match(/event:\s*([^\n]+)/);
            const dataMatch = block.match(/data:\s*([^\n]+)/);

            if (dataMatch) {
              try {
                const parsedData = JSON.parse(dataMatch[1]);
                const eventType = eventMatch ? eventMatch[1].trim() : 'message';

                if (eventType === 'start') {
                  setSendProgress((prev) => ({ ...prev, total: parsedData.total }));
                } else if (eventType === 'progress') {
                  setSendProgress({
                    total: parsedData.total,
                    sent: parsedData.sent,
                    failed: parsedData.failed,
                  });
                  setLiveResults((prev) => [...prev, parsedData.result]);
                } else if (eventType === 'done') {
                  setSendResult(parsedData);
                }
              } catch (e) {
                console.warn('Error parsing SSE event chunk:', e);
              }
            }
          }
        }
      }
    } catch (err: unknown) {
      console.error('Bulk Send Error:', err);
      const msg = err instanceof Error ? err.message : 'Bulk send failed';
      setBannerNotice({ type: 'error', message: msg });
    } finally {
      setIsSending(false);
    }
  };

  const resetAll = () => {
    setSelectedSheetId('');
    setSelectedSheetTitle('');
    setSheetData(null);
    setMapping({ emailColumn: '', nameColumn: '' });
    setLiveResults([]);
    setSendResult(null);
    setCurrentStep(1);
  };

  // 1. IF NOT LOGGED IN: Render Welcome Landing Page strictly
  if (!session || !session.isAuthenticated) {
    return (
      <>
        <WelcomeLandingPage
          onLogin={handleGoogleLogin}
          config={config}
        />

        {/* Env Setup Guide Modal */}
        <EnvConfigModal
          isOpen={isEnvModalOpen}
          onClose={() => setIsEnvModalOpen(false)}
          config={config}
        />
      </>
    );
  }

  // 2. IF LOGGED IN: Render Full Automation Dashboard
  return (
    <div className="app-layout">
      {/* Professional Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        session={session}
        config={config}
        onOpenEnvModal={() => setIsEnvModalOpen(true)}
      />

      {/* Main App Content Area */}
      <div className="main-content">
        <header
          style={{
            padding: '14px 28px',
            borderBottom: '1px solid var(--bg-surface-border)',
            background: 'rgba(6, 9, 17, 0.75)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            position: 'sticky',
            top: 0,
            zIndex: 30,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: '#10b981',
                boxShadow: '0 0 10px #10b981',
              }}
            />
            <span style={{ fontSize: '14.5px', fontWeight: '800', letterSpacing: '-0.01em', color: 'var(--text-primary)' }}>
              {activeTab === 'workflow' && 'Automation Flow Studio'}
              {activeTab === 'campaigns' && 'Campaign Analytics & History'}
              {activeTab === 'sheets' && 'Google Sheets Data Explorer'}
              {activeTab === 'templates' && 'Pre-Built Templates Library'}
              {activeTab === 'settings' && 'System Configuration & DB'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setIsEnvModalOpen(true)}
              className="btn btn-secondary btn-sm"
              style={{ fontSize: '12px', fontWeight: '600', padding: '6px 14px' }}
            >
              ⚙️ Setup & SQL Schema
            </button>
          </div>
        </header>

        <main style={{ padding: '24px 28px 60px', maxWidth: '1480px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
          {/* Banner notification */}
          {bannerNotice && (
            <div
              className="animate-fade-in"
              style={{
                padding: '14px 18px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background:
                  bannerNotice.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(244, 63, 94, 0.15)',
                border:
                  bannerNotice.type === 'success'
                    ? '1px solid rgba(16, 185, 129, 0.4)'
                    : '1px solid rgba(244, 63, 94, 0.4)',
                color: bannerNotice.type === 'success' ? '#34d399' : '#fb7185',
                fontSize: '13.5px',
                fontWeight: '500',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                {bannerNotice.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                <span>{bannerNotice.message}</span>
              </div>
              <button
                onClick={() => setBannerNotice(null)}
                style={{ background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '18px' }}
              >
                ×
              </button>
            </div>
          )}

          {/* Active Tab Views */}
          {activeTab === 'workflow' && (
            <WorkflowCanvas
              currentStep={currentStep}
              onStepClick={setCurrentStep}
              session={session}
              selectedSheetId={selectedSheetId}
              onSelectSheet={handleSelectSheet}
              isLoadingSheet={isLoadingSheet}
              sheetData={sheetData}
              mapping={mapping}
              onMappingChange={setMapping}
              selectedTabName={selectedTabName}
              onSelectTab={handleSelectTab}
              subjectTemplate={subjectTemplate}
              onSubjectChange={setSubjectTemplate}
              bodyTemplate={bodyTemplate}
              onBodyChange={setBodyTemplate}
              onSendBulk={handleSendBulk}
              isSending={isSending}
            />
          )}

          {activeTab === 'campaigns' && (
            <CampaignsView onStartNewCampaign={() => setActiveTab('workflow')} />
          )}

          {activeTab === 'sheets' && (
            <SheetsExplorerView
              isAuthenticated={Boolean(session?.isAuthenticated)}
              onSelectSheetToAutomate={handleSelectSheet}
            />
          )}

          {activeTab === 'templates' && (
            <TemplatesLibraryView onApplyTemplate={handleApplyTemplate} />
          )}

          {activeTab === 'settings' && (
            <SettingsView session={session} config={config} onRefreshAuth={checkAuthStatus} />
          )}
        </main>
      </div>

      {/* Bulk Send Progress & Live Log Modal */}
      <BulkSenderModal
        isOpen={isSendModalOpen}
        onClose={() => setIsSendModalOpen(false)}
        isSending={isSending}
        progress={sendProgress}
        liveResults={liveResults}
        result={sendResult}
        onReset={resetAll}
      />

      {/* Env Setup Guide Modal */}
      <EnvConfigModal
        isOpen={isEnvModalOpen}
        onClose={() => setIsEnvModalOpen(false)}
        config={config}
      />
    </div>
  );
}
