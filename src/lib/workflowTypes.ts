export type WorkflowNodeType =
  | 'trigger_sheet'
  | 'trigger_webhook'
  | 'filter_condition'
  | 'transform_data'
  | 'action_gmail'
  | 'action_webhook'
  | 'action_discord_slack'
  | 'action_sheet_update'
  | 'action_ai_prompt';

export interface FilterCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'starts_with' | 'ends_with' | 'is_empty' | 'is_not_empty';
  value: string;
}

export interface HeaderPair {
  key: string;
  value: string;
  enabled?: boolean;
}

export interface QueryParamPair {
  key: string;
  value: string;
  enabled?: boolean;
}

export type AuthType = 'none' | 'bearer' | 'api_key' | 'basic';

export interface WorkflowNodeConfig {
  // Trigger Sheet config
  spreadsheetId?: string;
  spreadsheetName?: string;
  sheetTabName?: string;
  emailColumn?: string;
  nameColumn?: string;

  // Filter config
  filterConditions?: FilterCondition[];
  filterMatchMode?: 'all' | 'any'; // AND vs OR

  // Formatter config
  transformType?: 'capitalize_name' | 'trim_whitespace' | 'fallback_value';
  transformField?: string;
  transformFallback?: string;

  // Gmail config
  subjectTemplate?: string;
  bodyTemplate?: string;
  replyTo?: string;

  // External API / Webhook config
  httpMethod?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  webhookUrl?: string;
  authType?: AuthType;
  authToken?: string;
  authHeaderName?: string;
  authApiKeyLocation?: 'header' | 'query';
  authUsername?: string;
  authPassword?: string;
  headers?: HeaderPair[];
  queryParams?: QueryParamPair[];
  bodyType?: 'json' | 'form_data' | 'raw';
  jsonBodyTemplate?: string;
  timeoutMs?: number;

  // Discord / Slack config
  channelWebhookUrl?: string;
  notificationMessage?: string;
  embedColor?: string;

  // AI Prompt config
  aiPromptTemplate?: string;
  aiOutputField?: string;

  // Sheet update config
  statusColumnName?: string;
  successStatusValue?: string;
}

export interface WorkflowNode {
  id: string;
  type: WorkflowNodeType;
  title: string;
  subtitle: string;
  icon: string;
  isEnabled: boolean;
  config: WorkflowNodeConfig;
  position?: { x: number; y: number };
}

export interface WorkflowConnection {
  id: string;
  from: string;
  to: string;
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  nodes: WorkflowNode[];
  connections?: WorkflowConnection[];
  delayMs: number;
}

export interface StepExecutionResult {
  nodeId: string;
  nodeType: WorkflowNodeType;
  nodeTitle: string;
  status: 'passed' | 'failed' | 'skipped' | 'filtered';
  message?: string;
  responseStatus?: number;
  responseBody?: unknown;
  durationMs?: number;
}

export interface RowExecutionLog {
  rowIndex: number;
  recipientEmail: string;
  recipientName: string;
  status: 'completed' | 'failed' | 'filtered';
  steps: StepExecutionResult[];
  error?: string;
  timestamp: string;
}

export interface WorkflowExecutionSummary {
  workflowId: string;
  totalRows: number;
  completed: number;
  filtered: number;
  failed: number;
  logs: RowExecutionLog[];
}
