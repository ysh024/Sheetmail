import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { getAuthenticatedClient } from '@/lib/googleAuth';
import { getSupabaseServerClient } from '@/lib/supabase';
import { replaceTemplateVariables, sendGmailMessage } from '@/lib/emailSender';
import { BulkSendRequest, BulkSendResponse, SendEmailResult } from '@/lib/types';

// Utility for rate-limit delay
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request: NextRequest) {
  try {
    const isStream = request.headers.get('accept')?.includes('text/event-stream') ||
      request.nextUrl.searchParams.get('stream') === 'true';

    const body: BulkSendRequest = await request.json();
    const {
      spreadsheetId,
      spreadsheetName,
      sheetTabName,
      subjectTemplate,
      bodyTemplate,
      emailColumn,
      nameColumn,
      delayMs = 1000,
      testEmail,
    } = body;

    if (!spreadsheetId || !subjectTemplate || !bodyTemplate || !emailColumn) {
      return NextResponse.json(
        { error: 'Missing required parameters: spreadsheetId, subjectTemplate, bodyTemplate, emailColumn' },
        { status: 400 }
      );
    }

    const userId = request.cookies.get('user_id')?.value || 'anonymous_user';
    const userEmail = request.cookies.get('user_email')?.value || '';
    const accessToken = request.cookies.get('google_access_token')?.value;
    const refreshToken = request.cookies.get('google_refresh_token')?.value;

    const authClient = await getAuthenticatedClient({
      userId,
      accessToken,
      refreshToken,
    });

    const sheetsApi = google.sheets({ version: 'v4', auth: authClient });
    const supabase = getSupabaseServerClient();

    // 1. Fetch entire sheet values
    const safeTab = sheetTabName ? `'${sheetTabName.replace(/'/g, "''")}'!A1:ZZ` : 'A1:ZZ';
    const sheetRes = await sheetsApi.spreadsheets.values.get({
      spreadsheetId,
      range: safeTab,
    });

    const rawRows = sheetRes.data.values || [];
    if (rawRows.length < 2) {
      return NextResponse.json(
        { error: 'No data rows found in this spreadsheet' },
        { status: 400 }
      );
    }

    const headers: string[] = (rawRows[0] || []).map((h: string, i: number) =>
      h && h.trim() ? h.trim() : `Column ${i + 1}`
    );

    const emailColIndex = headers.findIndex(
      (h) => h.toLowerCase() === emailColumn.toLowerCase()
    );

    if (emailColIndex === -1) {
      return NextResponse.json(
        { error: `Email column "${emailColumn}" not found in sheet headers` },
        { status: 400 }
      );
    }

    const nameColIndex = nameColumn
      ? headers.findIndex((h) => h.toLowerCase() === nameColumn.toLowerCase())
      : -1;

    let dataRows = rawRows.slice(1);

    // If testEmail is requested, only test row 0 and redirect recipient to testEmail
    const isTestMode = Boolean(testEmail && testEmail.trim());
    if (isTestMode) {
      dataRows = dataRows.slice(0, 1);
    }

    // 2. Create Campaign record in Supabase
    let campaignId = `camp_${Date.now()}`;
    if (supabase) {
      try {
        const { data: campaignData, error: campError } = await supabase
          .from('campaigns')
          .insert({
            user_id: userId,
            spreadsheet_id: spreadsheetId,
            spreadsheet_name: spreadsheetName || 'Google Sheet',
            subject_template: subjectTemplate,
            body_template: bodyTemplate,
            total_recipients: dataRows.length,
            sent_count: 0,
            failed_count: 0,
            status: 'sending',
          })
          .select('id')
          .single();

        if (campError) {
          console.warn('[Supabase] Could not insert campaign:', campError.message);
        } else if (campaignData) {
          campaignId = campaignData.id;
        }
      } catch (err) {
        console.warn('[Supabase] Exception creating campaign:', err);
      }
    }

    // Handle Streaming Response if SSE requested
    if (isStream) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const sendEvent = (event: string, data: unknown) => {
            controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
          };

          sendEvent('start', { campaignId, total: dataRows.length });

          const results: SendEmailResult[] = [];
          let sentCount = 0;
          let failedCount = 0;

          for (let i = 0; i < dataRows.length; i++) {
            const row = dataRows[i];
            const rowObj: Record<string, string> = {};
            headers.forEach((header, idx) => {
              rowObj[header] = row[idx] !== undefined ? String(row[idx]) : '';
            });

            const rawEmail = isTestMode ? testEmail! : String(row[emailColIndex] || '').trim();
            const recipientName = nameColIndex !== -1 ? String(row[nameColIndex] || '').trim() : '';

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!rawEmail || !emailRegex.test(rawEmail)) {
              failedCount++;
              const failResult: SendEmailResult = {
                email: rawEmail || '(Empty email field)',
                name: recipientName,
                subject: '',
                status: 'failed',
                errorMessage: 'Invalid or missing email address',
                index: i + 1,
              };
              results.push(failResult);
              sendEvent('progress', {
                result: failResult,
                sent: sentCount,
                failed: failedCount,
                total: dataRows.length,
              });

              if (supabase) {
                await supabase.from('email_logs').insert({
                  campaign_id: campaignId,
                  to_email: rawEmail || 'empty@invalid.local',
                  recipient_name: recipientName,
                  subject: '',
                  status: 'failed',
                  error_message: 'Invalid or missing email address',
                  sent_at: new Date().toISOString(),
                });
              }
              continue;
            }

            const personalizedSubject = replaceTemplateVariables(subjectTemplate, rowObj);
            const rawHtmlBody = replaceTemplateVariables(bodyTemplate, rowObj);
            const htmlBody = rawHtmlBody.includes('<') && rawHtmlBody.includes('>')
              ? rawHtmlBody
              : `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b;">${rawHtmlBody.replace(/\n/g, '<br/>')}</div>`;

            try {
              await sendGmailMessage(authClient, {
                to: rawEmail,
                from: userEmail || undefined,
                subject: personalizedSubject,
                htmlBody,
              });

              sentCount++;
              const itemResult: SendEmailResult = {
                email: rawEmail,
                name: recipientName,
                subject: personalizedSubject,
                status: 'sent',
                index: i + 1,
              };
              results.push(itemResult);

              sendEvent('progress', {
                result: itemResult,
                sent: sentCount,
                failed: failedCount,
                total: dataRows.length,
              });

              if (supabase) {
                await supabase.from('email_logs').insert({
                  campaign_id: campaignId,
                  to_email: rawEmail,
                  recipient_name: recipientName,
                  subject: personalizedSubject,
                  status: 'sent',
                  sent_at: new Date().toISOString(),
                });
              }
            } catch (sendError: unknown) {
              failedCount++;
              const errorMsg = sendError instanceof Error ? sendError.message : 'Gmail API delivery error';

              const itemResult: SendEmailResult = {
                email: rawEmail,
                name: recipientName,
                subject: personalizedSubject,
                status: 'failed',
                errorMessage: errorMsg,
                index: i + 1,
              };
              results.push(itemResult);

              sendEvent('progress', {
                result: itemResult,
                sent: sentCount,
                failed: failedCount,
                total: dataRows.length,
              });

              if (supabase) {
                await supabase.from('email_logs').insert({
                  campaign_id: campaignId,
                  to_email: rawEmail,
                  recipient_name: recipientName,
                  subject: personalizedSubject,
                  status: 'failed',
                  error_message: errorMsg,
                  sent_at: new Date().toISOString(),
                });
              }
            }

            if (i < dataRows.length - 1 && delayMs > 0) {
              await sleep(delayMs);
            }
          }

          if (supabase) {
            try {
              await supabase
                .from('campaigns')
                .update({
                  sent_count: sentCount,
                  failed_count: failedCount,
                  status: failedCount === 0 ? 'completed' : sentCount === 0 ? 'failed' : 'partially_failed',
                })
                .eq('id', campaignId);
            } catch (err) {
              console.warn('Failed to update campaign status in DB:', err);
            }
          }

          sendEvent('done', {
            success: true,
            campaignId,
            total: dataRows.length,
            sent: sentCount,
            failed: failedCount,
            results,
            message: `Completed bulk send: ${sentCount} sent, ${failedCount} failed.`,
          });

          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        },
      });
    }

    // Standard Non-Streaming Fallback
    const results: SendEmailResult[] = [];
    let sentCount = 0;
    let failedCount = 0;

    for (let i = 0; i < dataRows.length; i++) {
      const row = dataRows[i];
      const rowObj: Record<string, string> = {};
      headers.forEach((header, idx) => {
        rowObj[header] = row[idx] !== undefined ? String(row[idx]) : '';
      });

      const rawEmail = isTestMode ? testEmail! : String(row[emailColIndex] || '').trim();
      const recipientName = nameColIndex !== -1 ? String(row[nameColIndex] || '').trim() : '';

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!rawEmail || !emailRegex.test(rawEmail)) {
        failedCount++;
        const failureResult: SendEmailResult = {
          email: rawEmail || '(Empty email field)',
          name: recipientName,
          subject: '',
          status: 'failed',
          errorMessage: 'Invalid or missing email address',
          index: i + 1,
        };
        results.push(failureResult);

        if (supabase) {
          await supabase.from('email_logs').insert({
            campaign_id: campaignId,
            to_email: rawEmail || 'empty@invalid.local',
            recipient_name: recipientName,
            subject: '',
            status: 'failed',
            error_message: 'Invalid or missing email address',
            sent_at: new Date().toISOString(),
          });
        }
        continue;
      }

      const personalizedSubject = replaceTemplateVariables(subjectTemplate, rowObj);
      const rawHtmlBody = replaceTemplateVariables(bodyTemplate, rowObj);
      const htmlBody = rawHtmlBody.includes('<') && rawHtmlBody.includes('>')
        ? rawHtmlBody
        : `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: #1e293b;">${rawHtmlBody.replace(/\n/g, '<br/>')}</div>`;

      try {
        await sendGmailMessage(authClient, {
          to: rawEmail,
          from: userEmail || undefined,
          subject: personalizedSubject,
          htmlBody,
        });

        sentCount++;
        results.push({
          email: rawEmail,
          name: recipientName,
          subject: personalizedSubject,
          status: 'sent',
          index: i + 1,
        });

        if (supabase) {
          await supabase.from('email_logs').insert({
            campaign_id: campaignId,
            to_email: rawEmail,
            recipient_name: recipientName,
            subject: personalizedSubject,
            status: 'sent',
            sent_at: new Date().toISOString(),
          });
        }
      } catch (sendError: unknown) {
        failedCount++;
        const errorMsg = sendError instanceof Error ? sendError.message : 'Gmail API delivery error';
        console.error(`Failed to send email to ${rawEmail}:`, errorMsg);

        results.push({
          email: rawEmail,
          name: recipientName,
          subject: personalizedSubject,
          status: 'failed',
          errorMessage: errorMsg,
          index: i + 1,
        });

        if (supabase) {
          await supabase.from('email_logs').insert({
            campaign_id: campaignId,
            to_email: rawEmail,
            recipient_name: recipientName,
            subject: personalizedSubject,
            status: 'failed',
            error_message: errorMsg,
            sent_at: new Date().toISOString(),
          });
        }
      }

      if (i < dataRows.length - 1 && delayMs > 0) {
        await sleep(delayMs);
      }
    }

    if (supabase) {
      try {
        await supabase
          .from('campaigns')
          .update({
            sent_count: sentCount,
            failed_count: failedCount,
            status: failedCount === 0 ? 'completed' : sentCount === 0 ? 'failed' : 'partially_failed',
          })
          .eq('id', campaignId);
      } catch (err) {
        console.warn('Failed to update campaign in DB:', err);
      }
    }

    const responseData: BulkSendResponse = {
      success: true,
      campaignId,
      total: dataRows.length,
      sent: sentCount,
      failed: failedCount,
      results,
      message: isTestMode
        ? `Test email sent successfully to ${testEmail}!`
        : `Completed bulk send: ${sentCount} sent, ${failedCount} failed.`,
    };

    return NextResponse.json(responseData);
  } catch (error: unknown) {
    console.error('Error executing bulk send:', error);
    const msg = error instanceof Error ? error.message : 'Unknown server error';
    return NextResponse.json(
      { error: 'Failed to complete bulk send', details: msg },
      { status: 500 }
    );
  }
}
