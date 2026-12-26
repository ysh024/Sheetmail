'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  WorkflowDefinition,
  WorkflowNode,
  WorkflowNodeType,
  WorkflowNodeConfig,
  WorkflowConnection,
  RowExecutionLog,
  WorkflowExecutionSummary,
} from '@/lib/workflowTypes';
import { SheetDataResponse, ColumnMapping, UserSession } from '@/lib/types';
import { CircleNode } from './workflow/CircleNode';
import { CanvasConnections } from './workflow/CanvasConnections';
import { CanvasContextMenu, ContextMenuState } from './workflow/CanvasContextMenu';
import { DraggablePalette } from './workflow/DraggablePalette';
import { NodeConfigModal } from './workflow/NodeConfigModal';
import { EnhancedApiConfigDrawer } from './workflow/EnhancedApiConfigDrawer';
import { AddNodeModal } from './workflow/AddNodeModal';
import { WorkflowRunnerModal } from './workflow/WorkflowRunnerModal';
import { SheetSelector } from './SheetSelector';
import {
  Zap,
  Plus,
  Play,
  Sparkles,
  FileSpreadsheet,
  Globe,
  Mail,
  Filter,
  Sliders,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Save,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  LayoutGrid,
  Link,
  X,
} from 'lucide-react';

interface WorkflowCanvasProps {
  currentStep?: number;
  onStepClick?: (step: number) => void;
  session: UserSession | null;
  selectedSheetId: string;
  onSelectSheet: (id: string, title: string, tabName?: string) => void;
  isLoadingSheet: boolean;
  sheetData: SheetDataResponse | null;
  mapping: ColumnMapping;
  onMappingChange: (m: ColumnMapping) => void;
  selectedTabName: string;
  onSelectTab: (tab: string) => void;
  subjectTemplate: string;
  onSubjectChange: (val: string) => void;
  bodyTemplate: string;
  onBodyChange: (val: string) => void;
  onSendBulk: (testEmailOnly?: string) => void;
  isSending: boolean;
}

const WORKFLOW_PRESETS: {
  id: string;
  name: string;
  desc: string;
  build: (sheetName: string, subject: string, body: string) => { nodes: WorkflowNode[]; connections: WorkflowConnection[] };
}[] = [
  {
    id: 'sheet_gmail_webhook',
    name: 'Sheet ➔ Gmail ➔ External API Webhook',
    desc: 'Send personalized emails and dispatch payloads to external REST APIs.',
    build: (sheetName: string, subject: string, body: string): { nodes: WorkflowNode[]; connections: WorkflowConnection[] } => ({
      nodes: [
        {
          id: 'node-trigger',
          type: 'trigger_sheet' as WorkflowNodeType,
          title: 'Google Sheets',
          subtitle: 'Reads recipient rows from spreadsheet',
          icon: 'FileSpreadsheet',
          isEnabled: true,
          position: { x: 120, y: 240 },
          config: { spreadsheetName: sheetName, emailColumn: 'Email', nameColumn: 'Name' },
        },
        {
          id: 'node-gmail',
          type: 'action_gmail' as WorkflowNodeType,
          title: 'Gmail Dispatch',
          subtitle: 'Personalized HTML/Text email',
          icon: 'Mail',
          isEnabled: true,
          position: { x: 380, y: 240 },
          config: { subjectTemplate: subject, bodyTemplate: body },
        },
        {
          id: 'node-webhook',
          type: 'action_webhook' as WorkflowNodeType,
          title: 'External API Webhook',
          subtitle: 'POST to external REST API endpoint',
          icon: 'Globe',
          isEnabled: true,
          position: { x: 640, y: 240 },
          config: {
            httpMethod: 'POST' as const,
            webhookUrl: 'https://httpbin.org/post',
            authType: 'none' as const,
            headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
            jsonBodyTemplate: '{\n  "email": "{{Email}}",\n  "name": "{{Name}}",\n  "event": "dispatched"\n}',
          },
        },
      ],
      connections: [
        { id: 'c-1', from: 'node-trigger', to: 'node-gmail' },
        { id: 'c-2', from: 'node-gmail', to: 'node-webhook' },
      ],
    }),
  },
  {
    id: 'sheet_filter_gmail_discord',
    name: 'Sheet ➔ Filter Leads ➔ Gmail ➔ Discord Alert',
    desc: 'Filter leads, send emails, and post alerts to Discord.',
    build: (sheetName: string, subject: string, body: string): { nodes: WorkflowNode[]; connections: WorkflowConnection[] } => ({
      nodes: [
        {
          id: 'node-trigger',
          type: 'trigger_sheet' as WorkflowNodeType,
          title: 'Google Sheets',
          subtitle: 'Reads recipient rows from spreadsheet',
          icon: 'FileSpreadsheet',
          isEnabled: true,
          position: { x: 100, y: 240 },
          config: { spreadsheetName: sheetName, emailColumn: 'Email', nameColumn: 'Name' },
        },
        {
          id: 'node-filter',
          type: 'filter_condition' as WorkflowNodeType,
          title: 'Filter Leads',
          subtitle: 'Only continue if row meets criteria',
          icon: 'Filter',
          isEnabled: true,
          position: { x: 320, y: 240 },
          config: {
            filterMatchMode: 'all' as const,
            filterConditions: [{ field: 'Email', operator: 'is_not_empty' as const, value: '' }],
          },
        },
        {
          id: 'node-gmail',
          type: 'action_gmail' as WorkflowNodeType,
          title: 'Gmail Dispatch',
          subtitle: 'Personalized HTML/Text email',
          icon: 'Mail',
          isEnabled: true,
          position: { x: 540, y: 240 },
          config: { subjectTemplate: subject, bodyTemplate: body },
        },
        {
          id: 'node-discord',
          type: 'action_discord_slack' as WorkflowNodeType,
          title: 'Discord Alert',
          subtitle: 'Post notification to channel',
          icon: 'MessageSquare',
          isEnabled: true,
          position: { x: 760, y: 240 },
          config: {
            channelWebhookUrl: '',
            notificationMessage: '⚡ Email dispatched to {{Name}} ({{Email}})',
          },
        },
      ],
      connections: [
        { id: 'c-1', from: 'node-trigger', to: 'node-filter' },
        { id: 'c-2', from: 'node-filter', to: 'node-gmail' },
        { id: 'c-3', from: 'node-gmail', to: 'node-discord' },
      ],
    }),
  },
  {
    id: 'sheet_gmail_direct',
    name: 'Sheet ➔ Gmail Direct',
    desc: 'Direct bulk email personalization and dispatch.',
    build: (sheetName: string, subject: string, body: string): { nodes: WorkflowNode[]; connections: WorkflowConnection[] } => ({
      nodes: [
        {
          id: 'node-trigger',
          type: 'trigger_sheet' as WorkflowNodeType,
          title: 'Google Sheets',
          subtitle: 'Reads recipient rows from spreadsheet',
          icon: 'FileSpreadsheet',
          isEnabled: true,
          position: { x: 160, y: 240 },
          config: { spreadsheetName: sheetName, emailColumn: 'Email', nameColumn: 'Name' },
        },
        {
          id: 'node-gmail',
          type: 'action_gmail' as WorkflowNodeType,
          title: 'Gmail Dispatch',
          subtitle: 'Personalized HTML/Text email',
          icon: 'Mail',
          isEnabled: true,
          position: { x: 440, y: 240 },
          config: { subjectTemplate: subject, bodyTemplate: body },
        },
      ],
      connections: [
        { id: 'c-1', from: 'node-trigger', to: 'node-gmail' },
      ],
    }),
  },
];

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
  session,
  selectedSheetId,
  onSelectSheet,
  isLoadingSheet,
  sheetData,
  mapping,
  selectedTabName,
  subjectTemplate,
  onSubjectChange,
  bodyTemplate,
  onBodyChange,
}) => {
  const [workflow, setWorkflow] = useState<WorkflowDefinition>({
    id: 'wf_' + Date.now(),
    name: 'Google Sheet to Gmail & External API Automation',
    description: 'Trigger from Google Sheets, process variables, dispatch emails, and trigger external webhooks.',
    delayMs: 1000,
    nodes: [
      {
        id: 'node-trigger-1',
        type: 'trigger_sheet',
        title: 'Google Sheets',
        subtitle: 'Reads rows and recipient columns from Google Drive spreadsheet',
        icon: 'FileSpreadsheet',
        isEnabled: true,
        position: { x: 120, y: 240 },
        config: {
          spreadsheetId: selectedSheetId,
          spreadsheetName: sheetData?.spreadsheetTitle || '',
          sheetTabName: selectedTabName,
          emailColumn: mapping.emailColumn || 'Email',
          nameColumn: mapping.nameColumn || 'Name',
        },
      },
      {
        id: 'node-gmail-1',
        type: 'action_gmail',
        title: 'Gmail Dispatch',
        subtitle: 'Personalized HTML/Text email with {{variables}}',
        icon: 'Mail',
        isEnabled: true,
        position: { x: 380, y: 240 },
        config: {
          subjectTemplate: subjectTemplate || 'Important update for {{Name}}',
          bodyTemplate: bodyTemplate || 'Hi {{Name}},\n\nI hope this finds you well!',
        },
      },
      {
        id: 'node-webhook-1',
        type: 'action_webhook',
        title: 'External API',
        subtitle: 'POST request to external CRM / Webhook endpoint',
        icon: 'Globe',
        isEnabled: true,
        position: { x: 640, y: 240 },
        config: {
          httpMethod: 'POST',
          webhookUrl: 'https://httpbin.org/post',
          authType: 'none',
          headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
          jsonBodyTemplate: '{\n  "email": "{{Email}}",\n  "name": "{{Name}}",\n  "source": "SheetMail Automation"\n}',
        },
      },
    ],
    connections: [
      { id: 'c-1-2', from: 'node-trigger-1', to: 'node-gmail-1' },
      { id: 'c-2-3', from: 'node-gmail-1', to: 'node-webhook-1' },
    ],
  });

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Interactive connection state
  const [connectingFromId, setConnectingFromId] = useState<string | null>(null);
  const [mouseCanvasPos, setMouseCanvasPos] = useState<{ x: number; y: number } | null>(null);

  // Add Step modal context
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addNextFromNodeId, setAddNextFromNodeId] = useState<string | null>(null);
  const [insertBetweenPair, setInsertBetweenPair] = useState<{ from: string; to: string } | null>(null);

  // Sync trigger node config when sheet data changes
  useEffect(() => {
    if (selectedSheetId && sheetData) {
      setWorkflow((prev) => {
        const nodes = [...prev.nodes];
        const triggerIndex = nodes.findIndex((n) => n.type === 'trigger_sheet');
        if (triggerIndex !== -1) {
          nodes[triggerIndex] = {
            ...nodes[triggerIndex],
            config: {
              ...nodes[triggerIndex].config,
              spreadsheetId: selectedSheetId,
              spreadsheetName: sheetData.spreadsheetTitle,
              sheetTabName: selectedTabName || sheetData.selectedSheet,
              emailColumn: mapping.emailColumn,
              nameColumn: mapping.nameColumn,
            },
          };
        }
        return { ...prev, nodes };
      });
    }
  }, [selectedSheetId, sheetData, selectedTabName, mapping]);

  // Sync Gmail node config with parent template state
  useEffect(() => {
    setWorkflow((prev) => {
      const nodes = [...prev.nodes];
      const gmailIndex = nodes.findIndex((n) => n.type === 'action_gmail');
      if (gmailIndex !== -1) {
        nodes[gmailIndex] = {
          ...nodes[gmailIndex],
          config: {
            ...nodes[gmailIndex].config,
            subjectTemplate,
            bodyTemplate,
          },
        };
      }
      return { ...prev, nodes };
    });
  }, [subjectTemplate, bodyTemplate]);

  // Modals state
  const [editingNode, setEditingNode] = useState<WorkflowNode | null>(null);
  const [isSheetSelectorOpen, setIsSheetSelectorOpen] = useState(false);

  // Execution state
  const [isRunnerOpen, setIsRunnerOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState({ total: 0, completed: 0, failed: 0, filtered: 0 });
  const [logs, setLogs] = useState<RowExecutionLog[]>([]);
  const [summary, setSummary] = useState<WorkflowExecutionSummary | null>(null);

  // Right-click context menu state
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    isOpen: false,
    x: 0,
    y: 0,
    canvasX: 100,
    canvasY: 200,
    targetNode: null,
  });

  // Track mouse coordinates over canvas for live connecting wire
  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (!connectingFromId || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / zoom;
    const cy = (e.clientY - rect.top) / zoom;
    setMouseCanvasPos({ x: cx, y: cy });
  };

  const handleCanvasClick = () => {
    // If user clicks on empty canvas while in connecting mode, cancel it
    if (connectingFromId) {
      setConnectingFromId(null);
      setMouseCanvasPos(null);
    }
  };

  const handleCanvasContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!canvasRef.current) return;

    // Cancel connecting mode if right clicked
    if (connectingFromId) {
      setConnectingFromId(null);
      setMouseCanvasPos(null);
    }

    const rect = canvasRef.current.getBoundingClientRect();
    const canvasX = Math.round((e.clientX - rect.left) / zoom);
    const canvasY = Math.round((e.clientY - rect.top) / zoom);

    setContextMenu({
      isOpen: true,
      x: e.clientX,
      y: e.clientY,
      canvasX: Math.max(30, canvasX),
      canvasY: Math.max(30, canvasY),
      targetNode: null,
    });
  };

  const handleNodeContextMenu = (e: React.MouseEvent, node: WorkflowNode, index: number) => {
    e.preventDefault();
    e.stopPropagation();

    if (connectingFromId) {
      setConnectingFromId(null);
      setMouseCanvasPos(null);
    }

    setContextMenu({
      isOpen: true,
      x: e.clientX,
      y: e.clientY,
      canvasX: node.position?.x || 100,
      canvasY: node.position?.y || 200,
      targetNode: node,
      targetIndex: index,
    });
  };

  // Node position update handler
  const handlePositionChange = (id: string, newPos: { x: number; y: number }) => {
    setWorkflow((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === id ? { ...n, position: newPos } : n)),
    }));
  };

  // Node Operations
  const handleSaveNodeConfig = (nodeId: string, updatedConfig: WorkflowNodeConfig, updatedTitle?: string) => {
    setWorkflow((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => {
        if (n.id === nodeId) {
          if (n.type === 'action_gmail') {
            if (updatedConfig.subjectTemplate) onSubjectChange(updatedConfig.subjectTemplate);
            if (updatedConfig.bodyTemplate) onBodyChange(updatedConfig.bodyTemplate);
          }
          return {
            ...n,
            title: updatedTitle || n.title,
            config: updatedConfig,
          };
        }
        return n;
      }),
    }));
  };

  const handleToggleNode = (id: string) => {
    setWorkflow((prev) => ({
      ...prev,
      nodes: prev.nodes.map((n) => (n.id === id ? { ...n, isEnabled: !n.isEnabled } : n)),
    }));
  };

  const handleDeleteNode = (id: string) => {
    setWorkflow((prev) => ({
      ...prev,
      nodes: prev.nodes.filter((n) => n.id !== id),
      connections: (prev.connections || []).filter((c) => c.from !== id && c.to !== id),
    }));
  };

  const handleDuplicateNode = (node: WorkflowNode) => {
    const currentPos = node.position || { x: 300, y: 240 };
    const newNode: WorkflowNode = {
      ...node,
      id: `node-${node.type}-${Date.now()}`,
      title: `${node.title} (Copy)`,
      position: { x: currentPos.x + 60, y: currentPos.y + 60 },
      config: JSON.parse(JSON.stringify(node.config)),
    };
    // Duplicate adds as standalone unconnected copy
    setWorkflow((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));
  };

  const createNodeByType = (type: WorkflowNodeType, pos?: { x: number; y: number }): WorkflowNode => {
    const newNodeId = `node-${type}-${Date.now()}`;
    const defaultPos = pos || {
      x: 140 + (workflow.nodes.length % 5) * 180,
      y: 240 + Math.floor(workflow.nodes.length / 5) * 120,
    };

    switch (type) {
      case 'action_webhook':
        return {
          id: newNodeId,
          type: 'action_webhook',
          title: 'External API',
          subtitle: 'POST to external API / Webhook URL',
          icon: 'Globe',
          isEnabled: true,
          position: defaultPos,
          config: {
            httpMethod: 'POST',
            webhookUrl: 'https://httpbin.org/post',
            authType: 'none',
            headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
            jsonBodyTemplate: '{\n  "email": "{{Email}}",\n  "name": "{{Name}}"\n}',
          },
        };
      case 'action_gmail':
        return {
          id: newNodeId,
          type: 'action_gmail',
          title: 'Gmail Dispatch',
          subtitle: 'Personalized HTML/Text email',
          icon: 'Mail',
          isEnabled: true,
          position: defaultPos,
          config: {
            subjectTemplate: 'Update for {{Name}}',
            bodyTemplate: 'Hi {{Name}},\n\nYour message here...',
          },
        };
      case 'filter_condition':
        return {
          id: newNodeId,
          type: 'filter_condition',
          title: 'Filter Rules',
          subtitle: 'Continue only when condition is met',
          icon: 'Filter',
          isEnabled: true,
          position: defaultPos,
          config: {
            filterMatchMode: 'all',
            filterConditions: [{ field: sheetData?.headers?.[0] || 'Email', operator: 'is_not_empty', value: '' }],
          },
        };
      case 'transform_data':
        return {
          id: newNodeId,
          type: 'transform_data',
          title: 'Data Formatter',
          subtitle: 'Format names or fallback defaults',
          icon: 'Sliders',
          isEnabled: true,
          position: defaultPos,
          config: {
            transformType: 'capitalize_name',
            transformField: sheetData?.headers?.[1] || 'Name',
          },
        };
      case 'action_discord_slack':
        return {
          id: newNodeId,
          type: 'action_discord_slack',
          title: 'Discord Alert',
          subtitle: 'Post notification to channel',
          icon: 'MessageSquare',
          isEnabled: true,
          position: defaultPos,
          config: {
            channelWebhookUrl: '',
            notificationMessage: '⚡ Row processed for {{Name}} ({{Email}})',
          },
        };
      default:
        return {
          id: newNodeId,
          type: 'transform_data',
          title: 'Data Formatter',
          subtitle: 'Step action',
          icon: 'Sliders',
          isEnabled: true,
          position: defaultPos,
          config: {},
        };
    }
  };

  // 1. Add standalone node at coordinate (Right-click canvas or palette) - NO automatic connection!
  const handleAddNodeAt = (type: WorkflowNodeType, pos: { x: number; y: number }) => {
    const newNode = createNodeByType(type, pos);
    setWorkflow((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));
  };

  // 2. Add standalone node from left palette - NO automatic connection!
  const handleAddNodeFromPalette = (type: WorkflowNodeType) => {
    const lastNode = workflow.nodes[workflow.nodes.length - 1];
    const lastPos = lastNode?.position || { x: 120, y: 240 };
    const newNode = createNodeByType(type, { x: lastPos.x + 220, y: lastPos.y });

    setWorkflow((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));
  };

  // 3. User initiated add next from a specific node
  const handleTriggerAddNext = (sourceNodeId: string) => {
    setAddNextFromNodeId(sourceNodeId);
    setInsertBetweenPair(null);
    setIsAddModalOpen(true);
  };

  // 4. User initiated insert between two connected nodes
  const handleTriggerInsertBetween = (fromId: string, toId: string) => {
    setInsertBetweenPair({ from: fromId, to: toId });
    setAddNextFromNodeId(null);
    setIsAddModalOpen(true);
  };

  // 5. Select type from AddNodeModal
  const handleSelectModalNodeType = (type: WorkflowNodeType) => {
    // Case A: Inserting between two existing nodes
    if (insertBetweenPair) {
      const fromNode = workflow.nodes.find((n) => n.id === insertBetweenPair.from);
      const toNode = workflow.nodes.find((n) => n.id === insertBetweenPair.to);
      const p1 = fromNode?.position || { x: 120, y: 240 };
      const p2 = toNode?.position || { x: 380, y: 240 };
      const midPos = { x: Math.round((p1.x + p2.x) / 2), y: Math.round((p1.y + p2.y) / 2) };

      const newNode = createNodeByType(type, midPos);
      setWorkflow((prev) => {
        // Remove old direct connection between from & to
        const remainingConns = (prev.connections || []).filter(
          (c) => !(c.from === insertBetweenPair.from && c.to === insertBetweenPair.to)
        );
        return {
          ...prev,
          nodes: [...prev.nodes, newNode],
          connections: [
            ...remainingConns,
            { id: `c_${Date.now()}_1`, from: insertBetweenPair.from, to: newNode.id },
            { id: `c_${Date.now()}_2`, from: newNode.id, to: insertBetweenPair.to },
          ],
        };
      });
      setInsertBetweenPair(null);
    }
    // Case B: Adding connected next step from a specific node
    else if (addNextFromNodeId) {
      const sourceNode = workflow.nodes.find((n) => n.id === addNextFromNodeId);
      const srcPos = sourceNode?.position || { x: 120, y: 240 };
      const newNode = createNodeByType(type, { x: srcPos.x + 220, y: srcPos.y });

      setWorkflow((prev) => ({
        ...prev,
        nodes: [...prev.nodes, newNode],
        connections: [
          ...(prev.connections || []),
          { id: `c_${Date.now()}`, from: addNextFromNodeId, to: newNode.id },
        ],
      }));
      setAddNextFromNodeId(null);
    }
    // Case C: Plain add
    else {
      handleAddNodeFromPalette(type);
    }
    setIsAddModalOpen(false);
  };

  // Connecting two existing nodes
  const handleStartConnecting = (sourceNodeId: string) => {
    setConnectingFromId(sourceNodeId);
  };

  const handleCompleteConnecting = (targetNodeId: string) => {
    if (!connectingFromId || connectingFromId === targetNodeId) {
      setConnectingFromId(null);
      setMouseCanvasPos(null);
      return;
    }

    const fromId = connectingFromId;
    const toId = targetNodeId;

    setWorkflow((prev) => {
      const existing = (prev.connections || []).some((c) => c.from === fromId && c.to === toId);
      if (existing) return prev;
      return {
        ...prev,
        connections: [...(prev.connections || []), { id: `c_${Date.now()}`, from: fromId, to: toId }],
      };
    });

    setConnectingFromId(null);
    setMouseCanvasPos(null);
  };

  const handleDeleteConnection = (connId: string) => {
    setWorkflow((prev) => ({
      ...prev,
      connections: (prev.connections || []).filter((c) => c.id !== connId),
    }));
  };

  const handleCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/workflow-node-type') as WorkflowNodeType;
    if (!type || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const dropX = (e.clientX - rect.left) / zoom;
    const dropY = (e.clientY - rect.top) / zoom;

    const newNode = createNodeByType(type, { x: Math.max(60, dropX), y: Math.max(60, dropY) });
    // Drops are standalone unconnected nodes
    setWorkflow((prev) => ({
      ...prev,
      nodes: [...prev.nodes, newNode],
    }));
  };

  const handleAutoAlign = () => {
    setWorkflow((prev) => ({
      ...prev,
      nodes: prev.nodes.map((node, index) => ({
        ...node,
        position: { x: 140 + index * 220, y: 240 },
      })),
    }));
  };

  const handleLoadPreset = (presetId: string) => {
    const preset = WORKFLOW_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const built = preset.build(sheetData?.spreadsheetTitle || '', subjectTemplate, bodyTemplate);
    if (selectedSheetId && sheetData && built.nodes[0]) {
      built.nodes[0].config = {
        ...built.nodes[0].config,
        spreadsheetId: selectedSheetId,
        spreadsheetName: sheetData.spreadsheetTitle,
        sheetTabName: selectedTabName,
        emailColumn: mapping.emailColumn,
        nameColumn: mapping.nameColumn,
      };
    }
    setWorkflow((prev) => ({
      ...prev,
      name: preset.name,
      description: preset.desc,
      nodes: built.nodes,
      connections: built.connections,
    }));
  };

  // Run Workflow Live via SSE Stream
  const handleStartWorkflowRun = async (testRowOnly = false) => {
    setIsRunning(true);
    setLogs([]);
    setSummary(null);
    setProgress({ total: sheetData?.totalRows || 0, completed: 0, failed: 0, filtered: 0 });

    try {
      const response = await fetch('/api/workflow/execute?stream=true', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({ workflow, testRowOnly }),
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || 'Failed to start workflow execution');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const blocks = buffer.split('\n\n');
          buffer = blocks.pop() || '';

          for (const block of blocks) {
            const eventMatch = block.match(/event:\s*([^\n]+)/);
            const dataMatch = block.match(/data:\s*([^\n]+)/);

            if (dataMatch) {
              try {
                const parsedData = JSON.parse(dataMatch[1]);
                const eventType = eventMatch ? eventMatch[1].trim() : 'message';

                if (eventType === 'start') {
                  setProgress((prev) => ({ ...prev, total: parsedData.total }));
                } else if (eventType === 'progress') {
                  setProgress({
                    total: parsedData.total,
                    completed: parsedData.completed,
                    failed: parsedData.failed,
                    filtered: parsedData.filtered,
                  });
                  if (parsedData.rowLog) {
                    setLogs((prev) => [...prev, parsedData.rowLog]);
                  }
                } else if (eventType === 'done') {
                  setSummary(parsedData);
                }
              } catch (e) {
                console.warn('Error parsing workflow SSE event:', e);
              }
            }
          }
        }
      }
    } catch (err: unknown) {
      console.error('Workflow Run Error:', err);
      const msg = err instanceof Error ? err.message : 'Workflow execution error';
      alert(msg);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* Top Header Controls Bar */}
      <div
        className="glass-panel"
        style={{
          padding: '14px 20px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          background: 'rgba(10, 15, 29, 0.85)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, minWidth: '280px' }}>
          <span className="badge badge-primary" style={{ padding: '4px 10px' }}>
            <Zap size={13} />
            Visual Canvas
          </span>
          <input
            type="text"
            value={workflow.name}
            onChange={(e) => setWorkflow((prev) => ({ ...prev, name: e.target.value }))}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--bg-surface-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '4px 10px',
              fontSize: '14.5px',
              fontWeight: '800',
              color: 'var(--text-primary)',
              outline: 'none',
              maxWidth: '380px',
            }}
            title="Rename workflow"
          />
          <span className="badge badge-secondary" style={{ fontSize: '11px', padding: '3px 8px' }}>
            {workflow.nodes.filter((n) => n.isEnabled).length} Modules • {(workflow.connections || []).length} Wires
          </span>
        </div>

        {/* Action Controls & Preset Loader */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <select
            className="form-input"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '12px', fontWeight: '600' }}
            onChange={(e) => e.target.value && handleLoadPreset(e.target.value)}
            defaultValue=""
          >
            <option value="" disabled>✨ Pipeline Presets...</option>
            {WORKFLOW_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'var(--text-muted)' }}>
            <span>Throttle:</span>
            <select
              className="form-input"
              style={{ width: '82px', padding: '5px 8px', fontSize: '12px' }}
              value={workflow.delayMs}
              onChange={(e) => setWorkflow((prev) => ({ ...prev, delayMs: Number(e.target.value) }))}
            >
              <option value="500">500ms</option>
              <option value="1000">1.0s</option>
              <option value="2000">2.0s</option>
              <option value="3000">3.0s</option>
            </select>
          </div>

          <button
            onClick={() => {
              if (!selectedSheetId) {
                setIsSheetSelectorOpen(true);
                return;
              }
              setIsRunnerOpen(true);
              handleStartWorkflowRun(true);
            }}
            className="btn btn-secondary"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '7px 12px', fontSize: '12px' }}
            title="Dry run the first row only"
          >
            <Sparkles size={13} color="#38bdf8" /> Test Single Row
          </button>

          <button
            onClick={() => {
              if (!selectedSheetId) {
                setIsSheetSelectorOpen(true);
                return;
              }
              setIsRunnerOpen(true);
            }}
            className="btn btn-primary"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 18px', fontWeight: '700' }}
          >
            <Play size={14} fill="currentColor" /> Run Automation
          </button>
        </div>
      </div>

      {/* Main Workspace Area: Left Toolbox Palette + Center 2D Freeform Canvas */}
      <div style={{ display: 'flex', gap: '18px', alignItems: 'flex-start' }}>
        
        {/* Left Palette */}
        <DraggablePalette onAddNode={(type) => handleAddNodeFromPalette(type)} />

        {/* Center Interactive 2D Drag Workspace */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '10px' }}>
          
          {/* Canvas Floating Top Toolbar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '6px 14px',
              background: 'rgba(10, 15, 29, 0.75)',
              backdropFilter: 'blur(10px)',
              border: '1px solid var(--bg-surface-border)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
              {connectingFromId ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontWeight: '700' }}>
                  <span className="animate-pulse">⚡ Connection Mode: Click any module to connect wire</span>
                  <button
                    onClick={() => {
                      setConnectingFromId(null);
                      setMouseCanvasPos(null);
                    }}
                    className="btn btn-secondary btn-sm"
                    style={{ padding: '2px 6px', fontSize: '10px' }}
                  >
                    Cancel (Esc)
                  </button>
                </div>
              ) : (
                <>
                  <span style={{ fontWeight: '700', color: 'var(--text-primary)' }}>Interactive 2D Workspace:</span>
                  <span>Drag bubbles • Hover port to connect • Right-click canvas for menu</span>
                </>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                onClick={handleAutoAlign}
                className="btn btn-secondary btn-sm"
                style={{ padding: '4px 10px', fontSize: '11.5px', gap: '5px' }}
                title="Auto-arrange nodes in a neat flow"
              >
                <LayoutGrid size={13} /> Auto-Align
              </button>

              <button
                onClick={() => setZoom((z) => Math.max(0.6, z - 0.1))}
                className="btn btn-secondary btn-icon"
                style={{ width: '26px', height: '26px', padding: 0 }}
                title="Zoom Out"
              >
                <ZoomOut size={13} />
              </button>

              <button
                onClick={() => setZoom(1)}
                className="btn btn-secondary btn-sm"
                style={{ padding: '4px 8px', fontSize: '11px', minWidth: '46px' }}
                title="Reset Zoom"
              >
                {Math.round(zoom * 100)}%
              </button>

              <button
                onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}
                className="btn btn-secondary btn-icon"
                style={{ width: '26px', height: '26px', padding: 0 }}
                title="Zoom In"
              >
                <ZoomIn size={13} />
              </button>
            </div>
          </div>

          {/* 2D Canvas Workspace Container */}
          <div
            ref={canvasRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleCanvasDrop}
            onMouseMove={handleCanvasMouseMove}
            onClick={handleCanvasClick}
            onContextMenu={handleCanvasContextMenu}
            className="dot-grid-canvas"
            style={{
              width: '100%',
              height: '560px',
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 'var(--radius-xl)',
              background: 'radial-gradient(circle at 50% 50%, rgba(14, 22, 42, 0.95), rgba(6, 10, 20, 0.98))',
              border: '1px solid var(--bg-surface-border)',
              boxShadow: 'inset 0 0 80px rgba(0, 0, 0, 0.6)',
              cursor: connectingFromId ? 'crosshair' : 'default',
            }}
          >
            {/* Sheet Connect Banner if not configured */}
            {!selectedSheetId && (
              <div
                className="card animate-fade-in"
                style={{
                  position: 'absolute',
                  top: '16px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  padding: '10px 18px',
                  border: '1px dashed var(--accent-primary)',
                  background: 'rgba(10, 15, 29, 0.92)',
                  backdropFilter: 'blur(12px)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  zIndex: 25,
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FileSpreadsheet size={18} color="#10B981" />
                  <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)' }}>
                    No Google Sheet Connected
                  </span>
                </div>
                <button
                  onClick={() => setIsSheetSelectorOpen(true)}
                  className="btn btn-primary btn-sm"
                  style={{ padding: '4px 12px', fontSize: '12px' }}
                >
                  Select Spreadsheet
                </button>
              </div>
            )}

            {/* Scalable Canvas Layer */}
            <div
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                transform: `scale(${zoom})`,
                transformOrigin: '0 0',
                transition: 'transform 0.15s ease-out',
              }}
            >
              {/* Dynamic SVG Bezier Connecting Wires based on explicit connections */}
              <CanvasConnections
                nodes={workflow.nodes}
                connections={workflow.connections || []}
                connectingFromId={connectingFromId}
                mouseCanvasPos={mouseCanvasPos}
                onInsertBetween={handleTriggerInsertBetween}
                onDeleteConnection={handleDeleteConnection}
              />

              {/* Interactive Circular Modules */}
              {workflow.nodes.map((node, index) => (
                <CircleNode
                  key={node.id}
                  node={node}
                  index={index}
                  totalNodes={workflow.nodes.length}
                  isSelected={selectedNodeId === node.id}
                  zoom={zoom}
                  canvasRef={canvasRef}
                  isConnectingSource={connectingFromId === node.id}
                  isConnectingTargetCandidate={Boolean(connectingFromId && connectingFromId !== node.id)}
                  onSelect={(n) => {
                    setSelectedNodeId(n.id);
                    setEditingNode(n);
                  }}
                  onPositionChange={handlePositionChange}
                  onToggle={handleToggleNode}
                  onDelete={handleDeleteNode}
                  onDuplicate={handleDuplicateNode}
                  onAddNext={handleTriggerAddNext}
                  onStartConnecting={handleStartConnecting}
                  onCompleteConnecting={handleCompleteConnecting}
                  onContextMenu={handleNodeContextMenu}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sheet Selector Modal */}
      {isSheetSelectorOpen && (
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
              maxWidth: '750px',
              maxHeight: '85vh',
              display: 'flex',
              flexDirection: 'column',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '18px 24px',
                borderBottom: '1px solid var(--bg-surface-border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileSpreadsheet size={20} color="#10B981" />
                <h3 style={{ fontSize: '17px', fontWeight: '800', margin: 0 }}>Select Google Sheet Data Source</h3>
              </div>
              <button
                onClick={() => setIsSheetSelectorOpen(false)}
                className="btn btn-secondary btn-icon"
                style={{ width: '32px', height: '32px', padding: 0 }}
              >
                ✕
              </button>
            </div>
            <div style={{ padding: '24px', overflowY: 'auto' }}>
              <SheetSelector
                isAuthenticated={Boolean(session?.isAuthenticated)}
                selectedSheetId={selectedSheetId}
                onSelectSheet={(id: string, title: string) => {
                  onSelectSheet(id, title);
                  setIsSheetSelectorOpen(false);
                }}
                isLoadingData={isLoadingSheet}
              />
            </div>
          </div>
        </div>
      )}

      {/* Node Config Inspector Drawer / Modal */}
      {editingNode && editingNode.type === 'action_webhook' ? (
        <EnhancedApiConfigDrawer
          node={editingNode}
          sheetData={sheetData}
          onSave={handleSaveNodeConfig}
          onClose={() => setEditingNode(null)}
        />
      ) : editingNode ? (
        <NodeConfigModal
          node={editingNode}
          sheetData={sheetData}
          onSave={handleSaveNodeConfig}
          onClose={() => setEditingNode(null)}
          onOpenSheetSelector={() => setIsSheetSelectorOpen(true)}
        />
      ) : null}

      {/* Add Step Modal */}
      <AddNodeModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setAddNextFromNodeId(null);
          setInsertBetweenPair(null);
        }}
        onSelectType={handleSelectModalNodeType}
      />

      {/* Live Workflow Runner Modal */}
      <WorkflowRunnerModal
        isOpen={isRunnerOpen}
        onClose={() => setIsRunnerOpen(false)}
        workflow={workflow}
        isRunning={isRunning}
        onStartRun={() => handleStartWorkflowRun(false)}
        progress={progress}
        logs={logs}
        summary={summary}
      />

      {/* Right-Click Context Menu for 2D Canvas & Modules */}
      <CanvasContextMenu
        menuState={contextMenu}
        onClose={() => setContextMenu((prev) => ({ ...prev, isOpen: false }))}
        onAddNodeAt={handleAddNodeAt}
        onSelectNode={(n) => {
          setSelectedNodeId(n.id);
          setEditingNode(n);
        }}
        onToggleNode={handleToggleNode}
        onDuplicateNode={handleDuplicateNode}
        onDeleteNode={handleDeleteNode}
        onAutoAlign={handleAutoAlign}
        onResetZoom={() => setZoom(1)}
        onRunWorkflow={() => {
          if (!selectedSheetId) {
            setIsSheetSelectorOpen(true);
            return;
          }
          setIsRunnerOpen(true);
        }}
      />
    </div>
  );
};
