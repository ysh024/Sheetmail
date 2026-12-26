import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import { replaceTemplateVariables } from './templateUtils';

export { replaceTemplateVariables };

export interface EmailPayload {
  to: string;
  from?: string;
  subject: string;
  htmlBody: string;
  textBody?: string;
}

/**
 * Encode unicode strings to base64url format for Gmail API
 */
function toBase64Url(str: string): string {
  return Buffer.from(str, 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/**
 * Build RFC 2822 compliant MIME message string
 */
export function buildMimeMessage(payload: EmailPayload): string {
  const { to, from, subject, htmlBody, textBody } = payload;
  const boundary = `__boundary_${Date.now()}__`;

  // Encode subject in UTF-8
  const utf8Subject = `=?utf-8?B?${Buffer.from(subject, 'utf-8').toString('base64')}?=`;

  const headers: string[] = [
    `To: ${to}`,
    from ? `From: ${from}` : '',
    `Subject: ${utf8Subject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ].filter(Boolean);

  const plainText = textBody || htmlBody.replace(/<[^>]*>?/gm, '');

  const messageParts = [
    headers.join('\r\n'),
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(plainText, 'utf-8').toString('base64'),
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(htmlBody, 'utf-8').toString('base64'),
    '',
    `--${boundary}--`,
  ];

  return toBase64Url(messageParts.join('\r\n'));
}

/**
 * Send an email via Google Gmail API
 */
export async function sendGmailMessage(
  authClient: OAuth2Client,
  payload: EmailPayload
): Promise<{ id?: string; threadId?: string }> {
  const gmail = google.gmail({ version: 'v1', auth: authClient });
  const rawMessage = buildMimeMessage(payload);

  const res = await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: rawMessage,
    },
  });

  return {
    id: res.data.id || undefined,
    threadId: res.data.threadId || undefined,
  };
}
