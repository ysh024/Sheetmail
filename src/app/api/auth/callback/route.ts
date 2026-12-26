import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';
import { getOAuth2Client, saveGoogleTokens } from '@/lib/googleAuth';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin).replace(/\/$/, '');

  if (error || !code) {
    console.error('Google OAuth error or no code received:', error);
    return NextResponse.redirect(`${appUrl}/?auth_error=${encodeURIComponent(error || 'No authorization code provided')}`);
  }

  try {
    const redirectUri = `${appUrl}/api/auth/callback`;
    const oauth2Client = getOAuth2Client(redirectUri);
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Fetch user profile from Google OAuth2
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();

    const userId = userInfo.data.id || userInfo.data.email || 'user_default';
    const email = userInfo.data.email || '';
    const name = userInfo.data.name || '';
    const picture = userInfo.data.picture || '';

    // Persist tokens in Supabase google_tokens table
    if (tokens.access_token) {
      const saved = await saveGoogleTokens({
        userId,
        email,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token || undefined,
        expiryDate: tokens.expiry_date || undefined,
        scope: tokens.scope || undefined,
        tokenType: tokens.token_type || undefined,
      });
      console.log(`[OAuth Callback] Token persisted to Supabase: ${saved ? 'YES' : 'NO'}`);
    }

    // Prepare response redirect
    const response = NextResponse.redirect(`${appUrl}/?auth_success=true`);

    // Set secure session cookies
    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/',
      maxAge: 30 * 24 * 60 * 60, // 30 days
    };

    response.cookies.set('user_id', userId, cookieOptions);
    response.cookies.set('user_email', email, cookieOptions);
    response.cookies.set('user_name', name, cookieOptions);
    response.cookies.set('user_picture', picture, cookieOptions);

    if (tokens.access_token) {
      response.cookies.set('google_access_token', tokens.access_token, cookieOptions);
    }
    if (tokens.refresh_token) {
      response.cookies.set('google_refresh_token', tokens.refresh_token, cookieOptions);
    }
    if (tokens.expiry_date) {
      response.cookies.set('google_token_expiry', String(tokens.expiry_date), cookieOptions);
    }

    return response;
  } catch (err: unknown) {
    console.error('OAuth Callback Exception:', err);
    const msg = err instanceof Error ? err.message : 'Unknown OAuth callback error';
    return NextResponse.redirect(`${appUrl}/?auth_error=${encodeURIComponent(msg)}`);
  }
}
