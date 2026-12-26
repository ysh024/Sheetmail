import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { getAuthenticatedClient } from '@/lib/googleAuth';
import { getSupabaseServerClient } from '@/lib/supabase';
import { replaceTemplateVariables, sendGmailMessage } from '@/lib/emailSender';
import {
  WorkflowDefinition,
  WorkflowNode,
  FilterCondition,
  RowExecutionLog,
  StepExecutionResult,
} from '@/lib/workflowTypes';

export async function POST(req: NextRequest) {
  try {
    const isStream =
      req.nextUrl.searchParams.get('stream') === 'true' ||
      req.headers.get('accept')?.includes('text/event-stream');

    const payload: { workflow: WorkflowDefinition; testRowOnly?: boolean } = await req.json();
    const { workflow, testRowOnly } = payload;

    if (!workflow || !workflow.nodes || workflow.nodes.length === 0) {
      return NextResponse.json({ error: 'Workflow definition with nodes is required' }, { status: 400 });
    }

    const triggerNode = workflow.nodes.find((n) => n.type === 'trigger_sheet' || n.type === 'trigger_webhook');
    if (!triggerNode || !triggerNode.config.spreadsheetId) {
      return NextResponse.json({ error: 'Data Source Trigger (Google Sheet) is not configured' }, { status: 400 });
    }

    const userId = req.cookies.get('user_id')?.value || 'anonymous_user';
    const userEmail = req.cookies.get('user_email')?.value || '';
    const accessToken = req.cookies.get('google_access_token')?.value;
    const refreshToken = req.cookies.get('google_refresh_token')?.value;

    const authClient = await getAuthenticatedClient({
      userId,
      accessToken,
      refreshToken,
    });

    const spreadsheetId = triggerNode.config.spreadsheetId;
    const tabName = triggerNode.config.sheetTabName;
    const emailCol = triggerNode.config.emailColumn || 'Email';
    const nameCol = triggerNode.config.nameColumn || 'Name';

    // 1. Fetch live rows from sheet
    const sheetsApi = google.sheets({ version: 'v4', auth: authClient });
    const safeTab = tabName ? `'${tabName.replace(/'/g, "''")}'!A1:ZZ` : 'A1:ZZ';
    const sheetRes = await sheetsApi.spreadsheets.values.get({
      spreadsheetId,
      range: safeTab,
    });

    const rawRows = sheetRes.data.values || [];
    if (rawRows.length < 2) {
      return NextResponse.json({ error: 'No data rows found in the selected sheet tab' }, { status: 400 });
    }

    const headers: string[] = (rawRows[0] || []).map((h: string, i: number) =>
      h && h.trim() ? h.trim() : `Column ${i + 1}`
    );

    let dataRows = rawRows.slice(1);
    if (testRowOnly) {
      dataRows = dataRows.slice(0, 1);
    }

    // Convert rows to key-value objects
    const rowObjects = dataRows.map((r: any[]) => {
      const obj: Record<string, string> = {};
      headers.forEach((h: string, idx: number) => {
        obj[h] = r[idx] !== undefined ? String(r[idx]).trim() : '';
      });
      return obj;
    });

    // 2. Initialize Supabase Campaign Record
    const supabase = getSupabaseServerClient();
    let campaignId = `camp_wf_${Date.now()}`;

    if (supabase) {
      try {
        const { data: campaignData, error: campaignError } = await supabase
          .from('campaigns')
          .insert({
            user_id: userId,
            spreadsheet_id: spreadsheetId,
            spreadsheet_name: triggerNode.config.spreadsheetName || 'Automation Workflow',
            subject_template: workflow.name || 'Automation Workflow',
            body_template: `Nodes executed: ${workflow.nodes.map((n) => n.title).join(' -> ')}`,
            total_recipients: rowObjects.length,
            sent_count: 0,
            failed_count: 0,
            status: 'sending',
          })
          .select('id')
          .single();

        if (!campaignError && campaignData) {
          campaignId = campaignData.id;
        }
      } catch (err) {
        console.warn('[Supabase] Campaign creation failed:', err);
      }
    }

    // 3. Prepare Execution Stream / Batch Processor following connection graph
    let activeNodes: WorkflowNode[] = [];
    if (workflow.connections && workflow.connections.length > 0) {
      const nodeMap = new Map<string, WorkflowNode>();
      workflow.nodes.forEach((n) => nodeMap.set(n.id, n));

      const visited = new Set<string>();
      const queue: string[] = [triggerNode.id];
      visited.add(triggerNode.id);

      while (queue.length > 0) {
        const currId = queue.shift()!;
        const node = nodeMap.get(currId);
        if (node && node.isEnabled) {
          activeNodes.push(node);
        }
        const nextConns = workflow.connections.filter((c) => c.from === currId);
        for (const conn of nextConns) {
          if (!visited.has(conn.to)) {
            visited.add(conn.to);
            queue.push(conn.to);
          }
        }
      }
    } else {
      activeNodes = workflow.nodes.filter((n) => n.isEnabled);
    }

    const delayMs = Math.max(workflow.delayMs || 1000, 300);

    const executeWorkflow = async (onProgress?: (event: string, data: any) => void) => {
      let completedCount = 0;
      let failedCount = 0;
      let filteredCount = 0;
      const allRowLogs: RowExecutionLog[] = [];

      onProgress?.('start', {
        workflowName: workflow.name,
        total: rowObjects.length,
        nodesCount: activeNodes.length,
        campaignId,
      });

      for (let i = 0; i < rowObjects.length; i++) {
        const rawRow = { ...rowObjects[i] };
        const recipientEmail = rawRow[emailCol] || rawRow.Email || rawRow.email || '';
        const recipientName = rawRow[nameCol] || rawRow.Name || rawRow.name || (recipientEmail.split('@')[0] || 'Recipient');

        const rowLog: RowExecutionLog = {
          rowIndex: i + 1,
          recipientEmail,
          recipientName,
          status: 'completed',
          steps: [],
          timestamp: new Date().toISOString(),
        };

        let rowFiltered = false;
        let rowFailed = false;
        const currentData = { ...rawRow };

        for (const node of activeNodes) {
          if (rowFiltered || rowFailed) break;

          const stepStartTime = Date.now();

          try {
            // STEP: Filter Condition Node
            if (node.type === 'filter_condition') {
              const conditions = node.config.filterConditions || [];
              if (conditions.length > 0) {
                const results = conditions.map((cond: FilterCondition) => {
                  const val = String(currentData[cond.field] || '').toLowerCase();
                  const target = cond.value.toLowerCase();
                  switch (cond.operator) {
                    case 'equals': return val === target;
                    case 'not_equals': return val !== target;
                    case 'contains': return val.includes(target);
                    case 'not_contains': return !val.includes(target);
                    case 'starts_with': return val.startsWith(target);
                    case 'ends_with': return val.endsWith(target);
                    case 'is_empty': return !val.trim();
                    case 'is_not_empty': return Boolean(val.trim());
                    default: return true;
                  }
                });

                const mode = node.config.filterMatchMode || 'all';
                const passed = mode === 'all' ? results.every(Boolean) : results.some(Boolean);

                if (!passed) {
                  rowFiltered = true;
                  rowLog.status = 'filtered';
                  rowLog.steps.push({
                    nodeId: node.id,
                    nodeType: node.type,
                    nodeTitle: node.title,
                    status: 'filtered',
                    message: `Filtered out by conditions`,
                    durationMs: Date.now() - stepStartTime,
                  });
                  break;
                }
              }

              rowLog.steps.push({
                nodeId: node.id,
                nodeType: node.type,
                nodeTitle: node.title,
                status: 'passed',
                message: 'Filter conditions matched',
                durationMs: Date.now() - stepStartTime,
              });
            }

            // STEP: Data Transform Node
            else if (node.type === 'transform_data') {
              const field = node.config.transformField || nameCol;
              const type = node.config.transformType || 'capitalize_name';

              if (type === 'capitalize_name' && currentData[field]) {
                currentData[field] = currentData[field].charAt(0).toUpperCase() + currentData[field].slice(1);
              } else if (type === 'fallback_value' && (!currentData[field] || !currentData[field].trim())) {
                currentData[field] = node.config.transformFallback || 'Valued Customer';
              }

              rowLog.steps.push({
                nodeId: node.id,
                nodeType: node.type,
                nodeTitle: node.title,
                status: 'passed',
                message: `Transformed field [${field}]`,
                durationMs: Date.now() - stepStartTime,
              });
            }

            // STEP: Gmail Action Node
            else if (node.type === 'action_gmail') {
              if (!recipientEmail || !recipientEmail.includes('@')) {
                throw new Error(`Invalid email address: "${recipientEmail}"`);
              }

              const subject = replaceTemplateVariables(node.config.subjectTemplate || 'Update for {{Name}}', currentData);
              const rawHtml = replaceTemplateVariables(node.config.bodyTemplate || 'Hello {{Name}}', currentData);
              const htmlBody = rawHtml.includes('<') && rawHtml.includes('>')
                ? rawHtml
                : `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b;">${rawHtml.replace(/\n/g, '<br/>')}</div>`;

              await sendGmailMessage(authClient, {
                to: recipientEmail,
                from: userEmail || undefined,
                subject,
                htmlBody,
              });

              // Log to Supabase email_logs
              if (supabase && campaignId) {
                await supabase.from('email_logs').insert({
                  campaign_id: campaignId,
                  to_email: recipientEmail,
                  recipient_name: recipientName,
                  subject,
                  status: 'sent',
                  sent_at: new Date().toISOString(),
                });
              }

              rowLog.steps.push({
                nodeId: node.id,
                nodeType: node.type,
                nodeTitle: node.title,
                status: 'passed',
                message: `Email dispatched to ${recipientEmail}`,
                durationMs: Date.now() - stepStartTime,
              });
            }

            // STEP: External API / Webhook Action Node
            else if (node.type === 'action_webhook') {
              if (node.config.webhookUrl) {
                let targetUrl = replaceTemplateVariables(node.config.webhookUrl, currentData);
                const method = node.config.httpMethod || 'POST';

                // Query parameters
                if (node.config.queryParams && Array.isArray(node.config.queryParams)) {
                  try {
                    const urlObj = new URL(targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`);
                    for (const q of node.config.queryParams) {
                      if (q.key && q.key.trim() && q.enabled !== false) {
                        urlObj.searchParams.append(q.key.trim(), replaceTemplateVariables(q.value || '', currentData));
                      }
                    }
                    targetUrl = urlObj.toString();
                  } catch (e) {
                    console.warn('URL query params append error:', e);
                  }
                }

                const headers: Record<string, string> = {
                  'Content-Type': 'application/json',
                  'User-Agent': 'SheetMail-Automation-Engine/2.0',
                };

                // Apply Auth
                if (node.config.authType === 'bearer' && node.config.authToken) {
                  headers['Authorization'] = `Bearer ${replaceTemplateVariables(node.config.authToken, currentData)}`;
                } else if (node.config.authType === 'api_key' && node.config.authToken) {
                  const headerName = node.config.authHeaderName || 'X-API-Key';
                  if (node.config.authApiKeyLocation === 'query') {
                    const urlObj = new URL(targetUrl);
                    urlObj.searchParams.append(headerName, replaceTemplateVariables(node.config.authToken, currentData));
                    targetUrl = urlObj.toString();
                  } else {
                    headers[headerName] = replaceTemplateVariables(node.config.authToken, currentData);
                  }
                } else if (node.config.authType === 'basic' && node.config.authUsername) {
                  const user = replaceTemplateVariables(node.config.authUsername, currentData);
                  const pass = replaceTemplateVariables(node.config.authPassword || '', currentData);
                  const encoded = Buffer.from(`${user}:${pass}`).toString('base64');
                  headers['Authorization'] = `Basic ${encoded}`;
                }

                if (node.config.headers) {
                  for (const h of node.config.headers) {
                    if (h.key && h.key.trim() && h.enabled !== false) {
                      headers[h.key.trim()] = replaceTemplateVariables(h.value || '', currentData);
                    }
                  }
                }

                let body: string | undefined;
                if (['POST', 'PUT', 'PATCH'].includes(method)) {
                  body = node.config.jsonBodyTemplate
                    ? replaceTemplateVariables(node.config.jsonBodyTemplate, currentData)
                    : JSON.stringify({
                        event: 'workflow_row_processed',
                        workflowId: workflow.id,
                        workflowName: workflow.name,
                        recipient: { email: recipientEmail, name: recipientName },
                        data: currentData,
                        timestamp: new Date().toISOString(),
                      });
                }

                const res = await fetch(targetUrl, {
                  method,
                  headers,
                  body,
                  signal: AbortSignal.timeout(node.config.timeoutMs || 8000),
                });

                rowLog.steps.push({
                  nodeId: node.id,
                  nodeType: node.type,
                  nodeTitle: node.title,
                  status: res.ok ? 'passed' : 'failed',
                  responseStatus: res.status,
                  message: `External API ${method} responded HTTP ${res.status}`,
                  durationMs: Date.now() - stepStartTime,
                });
              }
            }

            // STEP: Discord / Slack Webhook Action Node
            else if (node.type === 'action_discord_slack') {
              if (node.config.channelWebhookUrl) {
                const channelUrl = replaceTemplateVariables(node.config.channelWebhookUrl, currentData);
                const msg = replaceTemplateVariables(
                  node.config.notificationMessage || '⚡ SheetMail Automation: Row processed for {{Name}} ({{Email}})',
                  currentData
                );

                const isDiscord = channelUrl.includes('discord.com');
                const isSlack = channelUrl.includes('slack.com');

                const payload = isDiscord
                  ? {
                      content: msg,
                      embeds: [
                        {
                          title: '⚡ Workflow Automation Event',
                          description: `Processed recipient **${recipientName}** (${recipientEmail})`,
                          color: 0x6366f1,
                          timestamp: new Date().toISOString(),
                        },
                      ],
                    }
                  : isSlack
                  ? { text: msg }
                  : { text: msg, data: currentData };

                await fetch(channelUrl, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(payload),
                });

                rowLog.steps.push({
                  nodeId: node.id,
                  nodeType: node.type,
                  nodeTitle: node.title,
                  status: 'passed',
                  message: 'Notification posted to channel',
                  durationMs: Date.now() - stepStartTime,
                });
              }
            }

            // STEP: Trigger / Pass
            else {
              rowLog.steps.push({
                nodeId: node.id,
                nodeType: node.type,
                nodeTitle: node.title,
                status: 'passed',
                durationMs: Date.now() - stepStartTime,
              });
            }
          } catch (stepErr: any) {
            rowFailed = true;
            rowLog.status = 'failed';
            rowLog.error = stepErr.message || 'Error executing step';
            rowLog.steps.push({
              nodeId: node.id,
              nodeType: node.type,
              nodeTitle: node.title,
              status: 'failed',
              message: stepErr.message,
              durationMs: Date.now() - stepStartTime,
            });

            if (supabase && campaignId) {
              await supabase.from('email_logs').insert({
                campaign_id: campaignId,
                to_email: recipientEmail || 'unknown@invalid.local',
                recipient_name: recipientName,
                status: 'failed',
                error_message: stepErr.message,
                sent_at: new Date().toISOString(),
              });
            }
          }
        }

        if (rowFiltered) {
          filteredCount++;
        } else if (rowFailed) {
          failedCount++;
        } else {
          completedCount++;
        }

        allRowLogs.push(rowLog);

        onProgress?.('progress', {
          current: i + 1,
          total: rowObjects.length,
          completed: completedCount,
          failed: failedCount,
          filtered: filteredCount,
          rowLog,
        });

        // Delay between rows to prevent rate limits
        if (i < rowObjects.length - 1 && delayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      }

      // Update Campaign Summary in DB
      if (supabase && campaignId) {
        try {
          await supabase
            .from('campaigns')
            .update({
              sent_count: completedCount,
              failed_count: failedCount,
              status: failedCount === 0 ? 'completed' : completedCount === 0 ? 'failed' : 'partially_failed',
            })
            .eq('id', campaignId);
        } catch (err) {
          console.warn('Failed to update campaign status:', err);
        }
      }

      const summary = {
        success: failedCount === 0,
        campaignId,
        workflowId: workflow.id,
        total: rowObjects.length,
        completed: completedCount,
        failed: failedCount,
        filtered: filteredCount,
        logs: allRowLogs,
      };

      onProgress?.('done', summary);
      return summary;
    };

    // If SSE streaming requested:
    if (isStream) {
      const stream = new TransformStream();
      const writer = stream.writable.getWriter();
      const encoder = new TextEncoder();

      const sendSse = async (event: string, data: any) => {
        const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
        await writer.write(encoder.encode(message));
      };

      (async () => {
        try {
          await executeWorkflow(sendSse);
        } catch (err: any) {
          await sendSse('error', { error: err.message || 'Workflow execution error' });
        } finally {
          await writer.close();
        }
      })();

      return new NextResponse(stream.readable, {
        headers: {
          'Content-Type': 'text/event-stream; charset=utf-8',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        },
      });
    }

    // Otherwise standard JSON response
    const summary = await executeWorkflow();
    return NextResponse.json(summary);
  } catch (err: any) {
    console.error('Workflow Execute Error:', err);
    return NextResponse.json({ error: err.message || 'Failed to execute workflow' }, { status: 500 });
  }
}
