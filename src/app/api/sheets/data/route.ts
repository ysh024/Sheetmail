import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { getAuthenticatedClient } from '@/lib/googleAuth';
import { SheetDataResponse, SheetTab } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    let spreadsheetId = searchParams.get('spreadsheetId');
    const tabName = searchParams.get('tabName');

    if (!spreadsheetId) {
      return NextResponse.json({ error: 'Missing spreadsheetId parameter' }, { status: 400 });
    }

    // Support full Google Sheets URLs pasted by user: https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit...
    const urlMatch = spreadsheetId.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    if (urlMatch && urlMatch[1]) {
      spreadsheetId = urlMatch[1];
    }

    const userId = request.cookies.get('user_id')?.value;
    const accessToken = request.cookies.get('google_access_token')?.value;
    const refreshToken = request.cookies.get('google_refresh_token')?.value;

    const authClient = await getAuthenticatedClient({
      userId,
      accessToken,
      refreshToken,
    });

    const sheetsApi = google.sheets({ version: 'v4', auth: authClient });

    // 1. Get spreadsheet metadata (title and sheet tabs)
    const metaRes = await sheetsApi.spreadsheets.get({
      spreadsheetId,
      fields: 'properties.title,sheets.properties(sheetId,title,index)',
    });

    const spreadsheetTitle = metaRes.data.properties?.title || 'Google Sheet';
    const sheetTabs: SheetTab[] = (metaRes.data.sheets || []).map((s: { properties?: { sheetId?: number | null; title?: string | null; index?: number | null } }) => ({
      sheetId: s.properties?.sheetId || 0,
      title: s.properties?.title || 'Sheet1',
      index: s.properties?.index || 0,
    }));

    if (sheetTabs.length === 0) {
      return NextResponse.json(
        { error: 'Spreadsheet has no worksheets/tabs available' },
        { status: 400 }
      );
    }

    const selectedTab = tabName || sheetTabs[0].title;
    // Quote sheet name to handle special characters/spaces in sheet name
    const safeTabRange = `'${selectedTab.replace(/'/g, "''")}'!A1:ZZ`;

    // 2. Fetch sheet values
    const dataRes = await sheetsApi.spreadsheets.values.get({
      spreadsheetId,
      range: safeTabRange,
    });

    const rawRows = dataRes.data.values || [];

    if (rawRows.length === 0) {
      return NextResponse.json({
        spreadsheetId,
        spreadsheetTitle,
        sheets: sheetTabs,
        selectedSheet: selectedTab,
        headers: [],
        sampleRows: [],
        totalRows: 0,
      } as SheetDataResponse);
    }

    // First row is headers
    const rawHeaders = rawRows[0] as string[];
    const headers = rawHeaders.map((h, i) => (h && h.trim() ? h.trim() : `Column ${i + 1}`));

    const dataRows = rawRows.slice(1);
    const totalRows = dataRows.length;

    // Convert rows to header-mapped objects
    const sampleRows = (dataRows.slice(0, 10) as (string | number | boolean | null | undefined)[][]).map((row) => {
      const obj: Record<string, string> = {};
      headers.forEach((header, colIndex) => {
        obj[header] = row[colIndex] !== undefined && row[colIndex] !== null ? String(row[colIndex]) : '';
      });
      return obj;
    });

    const result: SheetDataResponse = {
      spreadsheetId,
      spreadsheetTitle,
      sheets: sheetTabs,
      selectedSheet: selectedTab,
      headers,
      sampleRows,
      totalRows,
    };

    return NextResponse.json(result);
  } catch (error: unknown) {
    console.error('Error fetching Google Sheet data:', error);
    const msg = error instanceof Error ? error.message : 'Failed to fetch spreadsheet contents';
    return NextResponse.json(
      { error: 'Failed to read sheet data', details: msg },
      { status: 500 }
    );
  }
}
