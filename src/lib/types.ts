export interface GoogleTokens {
  id?: string;
  user_id: string;
  email?: string;
  access_token: string;
  refresh_token?: string;
  expiry_date?: number;
  token_type?: string;
  scope?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UserSession {
  userId: string;
  email: string;
  name?: string;
  picture?: string;
  isAuthenticated: boolean;
  hasRefreshToken: boolean;
}

export interface GoogleSheetFile {
  id: string;
  name: string;
  modifiedTime?: string;
  iconUrl?: string;
  webViewLink?: string;
}

export interface SheetTab {
  sheetId: number;
  title: string;
  index: number;
}

export interface SheetDataResponse {
  spreadsheetId: string;
  spreadsheetTitle: string;
  sheets: SheetTab[];
  selectedSheet: string;
  headers: string[];
  sampleRows: Record<string, string>[];
  totalRows: number;
}

export interface ColumnMapping {
  emailColumn: string;
  nameColumn: string;
}

export interface CampaignRecord {
  id: string;
  user_id: string;
  spreadsheet_id: string;
  spreadsheet_name: string;
  subject_template: string;
  body_template: string;
  total_recipients: number;
  sent_count: number;
  failed_count: number;
  status: 'draft' | 'sending' | 'completed' | 'failed' | 'partially_failed';
  created_at: string;
}

export interface EmailLogRecord {
  id: string;
  campaign_id: string;
  to_email: string;
  recipient_name?: string;
  subject?: string;
  status: 'sent' | 'failed' | 'pending';
  error_message?: string;
  sent_at: string;
}

export interface BulkSendRequest {
  spreadsheetId: string;
  spreadsheetName: string;
  sheetTabName?: string;
  subjectTemplate: string;
  bodyTemplate: string;
  emailColumn: string;
  nameColumn?: string;
  delayMs?: number; // default 1000ms
  previewOnly?: boolean;
  testEmail?: string; // If set, sends one test email to this address with row 1 data
  rowsToProcess?: number[]; // optional subset of indices to send
}

export interface SendEmailResult {
  email: string;
  name: string;
  subject: string;
  status: 'sent' | 'failed';
  errorMessage?: string;
  index: number;
}

export interface BulkSendResponse {
  success: boolean;
  campaignId: string;
  total: number;
  sent: number;
  failed: number;
  results: SendEmailResult[];
  message?: string;
}
