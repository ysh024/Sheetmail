import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase';

// Force dynamic execution (never cache status)
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const userId = request.cookies.get('user_id')?.value;
    const email = request.cookies.get('user_email')?.value;
    const name = request.cookies.get('user_name')?.value;
    const picture = request.cookies.get('user_picture')?.value;
    const accessToken = request.cookies.get('google_access_token')?.value;
    const refreshToken = request.cookies.get('google_refresh_token')?.value;

    let isAuthenticated = Boolean(userId && (accessToken || refreshToken));
    let hasRefreshToken = Boolean(refreshToken);

    // Fast check: If cookie already has tokens, return immediately (sub-millisecond)
    if (isAuthenticated) {
      return NextResponse.json({
        isAuthenticated: true,
        user: {
          userId: userId || 'user_default',
          email: email || '',
          name: name || '',
          picture: picture || '',
          hasRefreshToken,
        },
        config: {
          hasGoogleEnv: Boolean(process.env.GOOGLE_CLIENT_ID),
          isSupabaseConfigured: true,
        },
      });
    }

    // If userId exists without token cookie, attempt a fast 800ms DB lookup
    if (userId && !accessToken) {
      try {
        const supabase = getSupabaseServerClient();
        if (supabase) {
          const timeoutPromise = new Promise<{ data: null }>((resolve) =>
            setTimeout(() => resolve({ data: null }), 800)
          );

          const dbPromise = supabase
            .from('google_tokens')
            .select('access_token, refresh_token')
            .eq('user_id', userId)
            .maybeSingle();

          const result = await Promise.race([dbPromise, timeoutPromise]);
          const dbTokens = result?.data;

          if (dbTokens && dbTokens.access_token) {
            isAuthenticated = true;
            hasRefreshToken = Boolean(dbTokens.refresh_token);
          }
        }
      } catch (dbErr) {
        console.warn('Fast DB auth check skipped:', dbErr);
      }
    }

    const hasGoogleEnv = Boolean(
      process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      !process.env.GOOGLE_CLIENT_ID.includes('your_google')
    );

    let supabaseConfigured = false;
    try {
      supabaseConfigured = isSupabaseConfigured();
    } catch {
      supabaseConfigured = false;
    }

    return NextResponse.json({
      isAuthenticated,
      user: isAuthenticated
        ? {
            userId: userId || 'demo_user',
            email: email || '',
            name: name || '',
            picture: picture || '',
            hasRefreshToken,
          }
        : null,
      config: {
        hasGoogleEnv,
        isSupabaseConfigured: supabaseConfigured,
      },
    });
  } catch (err: unknown) {
    console.error('Fast auth check fallback:', err);
    return NextResponse.json({
      isAuthenticated: false,
      user: null,
      config: {
        hasGoogleEnv: Boolean(process.env.GOOGLE_CLIENT_ID),
        isSupabaseConfigured: false,
      },
    });
  }
}
