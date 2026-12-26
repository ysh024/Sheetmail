import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Global Edge Security Middleware
 * Intercepts requests and enforces authentication on protected API endpoints.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Allow public auth endpoints, static assets, and Next.js internal files
  const isPublicRoute =
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') ||
    pathname === '/';

  if (isPublicRoute) {
    return NextResponse.next();
  }

  // 2. Protect sensitive API routes
  const isProtectedApi =
    pathname.startsWith('/api/sheets') ||
    pathname.startsWith('/api/send-bulk') ||
    pathname.startsWith('/api/workflow') ||
    pathname.startsWith('/api/campaigns');

  if (isProtectedApi) {
    const userId = request.cookies.get('user_id')?.value;
    const accessToken = request.cookies.get('google_access_token')?.value;
    const refreshToken = request.cookies.get('google_refresh_token')?.value;

    const hasAuth = Boolean(userId && (accessToken || refreshToken));

    if (!hasAuth) {
      return NextResponse.json(
        {
          error: 'Unauthorized',
          message: 'Valid authentication session required. Please sign in with Google.',
        },
        { status: 401 }
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
