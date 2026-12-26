import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { getAuthenticatedClient } from '@/lib/googleAuth';
import { GoogleSheetFile } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const userId = request.cookies.get('user_id')?.value;
    const accessToken = request.cookies.get('google_access_token')?.value;
    const refreshToken = request.cookies.get('google_refresh_token')?.value;

    if (!userId && !accessToken && !refreshToken) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Please connect your Google Account first.' },
        { status: 401 }
      );
    }

    const authClient = await getAuthenticatedClient({
      userId,
      accessToken,
      refreshToken,
    });

    const drive = google.drive({ version: 'v3', auth: authClient });

    // Fetch spreadsheets from Google Drive
    const response = await drive.files.list({
      q: "mimeType='application/vnd.google-apps.spreadsheet' and trashed=false",
      fields: 'files(id, name, modifiedTime, iconLink, webViewLink)',
      orderBy: 'modifiedTime desc',
      pageSize: 30,
    });

    const files: GoogleSheetFile[] = (response.data.files || []).map((f: { id?: string | null; name?: string | null; modifiedTime?: string | null; iconLink?: string | null; webViewLink?: string | null }) => ({
      id: f.id || '',
      name: f.name || 'Untitled Spreadsheet',
      modifiedTime: f.modifiedTime || undefined,
      iconUrl: f.iconLink || undefined,
      webViewLink: f.webViewLink || undefined,
    }));

    return NextResponse.json({ sheets: files });
  } catch (error: unknown) {
    console.error('Error fetching Google Sheets list:', error);
    const msg = error instanceof Error ? error.message : 'Failed to list Google Sheets';
    return NextResponse.json(
      { error: 'Failed to fetch sheets', details: msg },
      { status: 500 }
    );
  }
}
