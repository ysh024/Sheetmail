import { google } from 'googleapis';
import { getSupabaseServerClient } from './supabase';
import { GoogleTokens } from './types';

export const REQUIRED_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
  'https://www.googleapis.com/auth/drive.readonly',
];

export function getOAuth2Client(customRedirectUri?: string) {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  const vercelUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || vercelUrl || 'http://localhost:3000').replace(/\/$/, '');
  const redirectUri = customRedirectUri || `${appUrl}/api/auth/callback`;

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export function generateGoogleAuthUrl(customRedirectUri?: string): string {
  const oauth2Client = getOAuth2Client(customRedirectUri);

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent', // Forces Google to provide a refresh_token every time
    scope: REQUIRED_SCOPES,
    include_granted_scopes: true,
  });
}

/**
 * Save or update tokens in Supabase google_tokens table
 */
export async function saveGoogleTokens(tokens: {
  userId: string;
  email: string;
  accessToken: string;
  refreshToken?: string;
  expiryDate?: number;
  scope?: string;
  tokenType?: string;
}): Promise<boolean> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    console.warn('[Supabase] Client not initialized: skipping DB token persistence');
    return false;
  }

  try {
    const payload: Partial<GoogleTokens> = {
      user_id: tokens.userId,
      email: tokens.email,
      access_token: tokens.accessToken,
      expiry_date: tokens.expiryDate,
      token_type: tokens.tokenType || 'Bearer',
      scope: tokens.scope,
      updated_at: new Date().toISOString(),
    };

    if (tokens.refreshToken) {
      payload.refresh_token = tokens.refreshToken;
    }

    const { data, error } = await supabase
      .from('google_tokens')
      .upsert(payload, { onConflict: 'user_id' })
      .select();

    if (error) {
      console.error('[Supabase Error] Failed saving google_tokens:', error.message, error.details || error.hint);
      return false;
    }

    console.log('[Supabase Success] Stored tokens for user:', tokens.email || tokens.userId);
    return true;
  } catch (err) {
    console.error('[Supabase Exception] in saveGoogleTokens:', err);
    return false;
  }
}

/**
 * Retrieve tokens from Supabase for a given user_id
 */
export async function getGoogleTokensFromDB(userId: string): Promise<GoogleTokens | null> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('google_tokens')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return null;
    return data as GoogleTokens;
  } catch (err) {
    console.error('[Supabase Exception] in getGoogleTokensFromDB:', err);
    return null;
  }
}

/**
 * Gets an authenticated Google OAuth2 Client using access_token and refresh_token
 */
export async function getAuthenticatedClient(params: {
  userId?: string;
  accessToken?: string;
  refreshToken?: string;
  expiryDate?: number;
}) {
  const oauth2Client = getOAuth2Client();

  const { userId } = params;
  let { accessToken, refreshToken, expiryDate } = params;

  // If tokens are missing and we have a userId, fetch from Supabase
  if ((!accessToken || !refreshToken) && userId) {
    const dbTokens = await getGoogleTokensFromDB(userId);
    if (dbTokens) {
      accessToken = accessToken || dbTokens.access_token;
      refreshToken = refreshToken || dbTokens.refresh_token;
      expiryDate = expiryDate || dbTokens.expiry_date;
    }
  }

  if (!accessToken && !refreshToken) {
    throw new Error('No Google authentication tokens found. Please connect your Google account.');
  }

  oauth2Client.setCredentials({
    access_token: accessToken,
    refresh_token: refreshToken,
    expiry_date: expiryDate,
  });

  // Listen for automatic token refreshes
  oauth2Client.on('tokens', async (newTokens) => {
    if (userId && newTokens.access_token) {
      await saveGoogleTokens({
        userId,
        email: '',
        accessToken: newTokens.access_token,
        refreshToken: newTokens.refresh_token || refreshToken,
        expiryDate: newTokens.expiry_date || Date.now() + 3600 * 1000,
      });
    }
  });

  return oauth2Client;
}
