import { NextRequest, NextResponse } from 'next/server';
import { replaceTemplateVariables } from '@/lib/templateUtils';
import { WorkflowNodeConfig } from '@/lib/workflowTypes';

export async function POST(req: NextRequest) {
  try {
    const { nodeConfig, sampleRow }: { nodeConfig: WorkflowNodeConfig; sampleRow?: Record<string, string> } = await req.json();

    if (!nodeConfig) {
      return NextResponse.json({ error: 'Node configuration is required' }, { status: 400 });
    }

    const row = sampleRow || { Name: 'Alex Morgan', Email: 'alex.morgan@example.com', Company: 'Acme Corp', Status: 'Lead' };

    // 1. Test External Webhook / API Call with Auth & Query Params
    if (nodeConfig.webhookUrl) {
      let interpolatedUrl = replaceTemplateVariables(nodeConfig.webhookUrl, row);
      const method = nodeConfig.httpMethod || 'POST';

      // Attach Query Params
      if (nodeConfig.queryParams && Array.isArray(nodeConfig.queryParams)) {
        const urlObj = new URL(interpolatedUrl.startsWith('http') ? interpolatedUrl : `https://${interpolatedUrl}`);
        for (const q of nodeConfig.queryParams) {
          if (q.key && q.key.trim() && q.enabled !== false) {
            urlObj.searchParams.append(q.key.trim(), replaceTemplateVariables(q.value || '', row));
          }
        }
        interpolatedUrl = urlObj.toString();
      }

      // Build Headers
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'User-Agent': 'SheetMail-Automation-Engine/2.0',
      };

      // Apply Auth
      if (nodeConfig.authType === 'bearer' && nodeConfig.authToken) {
        headers['Authorization'] = `Bearer ${replaceTemplateVariables(nodeConfig.authToken, row)}`;
      } else if (nodeConfig.authType === 'api_key' && nodeConfig.authToken) {
        const headerName = nodeConfig.authHeaderName || 'X-API-Key';
        if (nodeConfig.authApiKeyLocation === 'query') {
          const urlObj = new URL(interpolatedUrl);
          urlObj.searchParams.append(headerName, replaceTemplateVariables(nodeConfig.authToken, row));
          interpolatedUrl = urlObj.toString();
        } else {
          headers[headerName] = replaceTemplateVariables(nodeConfig.authToken, row);
        }
      } else if (nodeConfig.authType === 'basic' && nodeConfig.authUsername) {
        const user = replaceTemplateVariables(nodeConfig.authUsername, row);
        const pass = replaceTemplateVariables(nodeConfig.authPassword || '', row);
        const encoded = Buffer.from(`${user}:${pass}`).toString('base64');
        headers['Authorization'] = `Basic ${encoded}`;
      }

      // Add Custom Headers
      if (nodeConfig.headers && Array.isArray(nodeConfig.headers)) {
        for (const h of nodeConfig.headers) {
          if (h.key && h.key.trim() && h.enabled !== false) {
            headers[h.key.trim()] = replaceTemplateVariables(h.value || '', row);
          }
        }
      }

      // Build Body
      let body: string | undefined = undefined;
      if (['POST', 'PUT', 'PATCH'].includes(method)) {
        if (nodeConfig.jsonBodyTemplate) {
          const processedJson = replaceTemplateVariables(nodeConfig.jsonBodyTemplate, row);
          try {
            JSON.parse(processedJson);
            body = processedJson;
          } catch {
            body = processedJson;
          }
        } else {
          body = JSON.stringify({
            event: 'workflow_trigger',
            timestamp: new Date().toISOString(),
            data: row,
          });
        }
      }

      const startTime = Date.now();
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), nodeConfig.timeoutMs || 10000);

        const response = await fetch(interpolatedUrl, {
          method,
          headers,
          body,
          signal: controller.signal,
        });
        clearTimeout(timeout);

        const durationMs = Date.now() - startTime;
        let responseData: any = null;
        const contentType = response.headers.get('content-type') || '';

        if (contentType.includes('application/json')) {
          responseData = await response.json().catch(() => null);
        } else {
          responseData = await response.text().catch(() => '');
        }

        const resHeaders: Record<string, string> = {};
        response.headers.forEach((val, key) => {
          resHeaders[key] = val;
        });

        return NextResponse.json({
          success: response.ok,
          statusCode: response.status,
          statusText: response.statusText,
          durationMs,
          sentPayload: {
            url: interpolatedUrl,
            method,
            headers,
            body: body ? (typeof body === 'string' && body.startsWith('{') ? JSON.parse(body) : body) : null,
          },
          responseHeaders: resHeaders,
          responseBody: responseData,
        });
      } catch (fetchErr: any) {
        return NextResponse.json({
          success: false,
          error: fetchErr.message || 'Failed to connect to external URL',
          durationMs: Date.now() - startTime,
        }, { status: 500 });
      }
    }

    // 2. Test Discord / Slack Webhook
    if (nodeConfig.channelWebhookUrl) {
      const channelUrl = replaceTemplateVariables(nodeConfig.channelWebhookUrl, row);
      const isDiscord = channelUrl.includes('discord.com');
      const isSlack = channelUrl.includes('slack.com');

      const message = replaceTemplateVariables(
        nodeConfig.notificationMessage || '⚡ SheetMail Automation: Row processed for {{Name}} ({{Email}})',
        row
      );

      let payload: any = {};
      if (isDiscord) {
        payload = {
          content: message,
          embeds: [
            {
              title: '🚀 Automation Trigger Event',
              description: `Processed row for **${row.Name || row.Email || 'Recipient'}**`,
              color: 0x6366f1,
              fields: Object.entries(row).slice(0, 5).map(([k, v]) => ({ name: k, value: String(v) || '-', inline: true })),
              timestamp: new Date().toISOString(),
            },
          ],
        };
      } else if (isSlack) {
        payload = {
          text: message,
          blocks: [
            {
              type: 'section',
              text: { type: 'mrkdwn', text: `*⚡ SheetMail Automation Alert*\n${message}` },
            },
          ],
        };
      } else {
        payload = { text: message, data: row };
      }

      const res = await fetch(channelUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      return NextResponse.json({
        success: res.ok,
        statusCode: res.status,
        statusText: res.statusText,
        sentPayload: payload,
      });
    }

    // 3. Test Filter Condition
    if (nodeConfig.filterConditions && nodeConfig.filterConditions.length > 0) {
      const results = nodeConfig.filterConditions.map((cond) => {
        const fieldValue = String(row[cond.field] || '').toLowerCase();
        const targetValue = cond.value.toLowerCase();
        let passed = false;

        switch (cond.operator) {
          case 'equals':
            passed = fieldValue === targetValue;
            break;
          case 'not_equals':
            passed = fieldValue !== targetValue;
            break;
          case 'contains':
            passed = fieldValue.includes(targetValue);
            break;
          case 'not_contains':
            passed = !fieldValue.includes(targetValue);
            break;
          case 'starts_with':
            passed = fieldValue.startsWith(targetValue);
            break;
          case 'ends_with':
            passed = fieldValue.endsWith(targetValue);
            break;
          case 'is_empty':
            passed = !fieldValue.trim();
            break;
          case 'is_not_empty':
            passed = Boolean(fieldValue.trim());
            break;
        }

        return { condition: cond, fieldValue: row[cond.field] || '', passed };
      });

      const mode = nodeConfig.filterMatchMode || 'all';
      const allPassed = mode === 'all' ? results.every((r) => r.passed) : results.some((r) => r.passed);

      return NextResponse.json({
        success: true,
        passed: allPassed,
        mode,
        details: results,
      });
    }

    return NextResponse.json({ message: 'No executable test action found for node' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
