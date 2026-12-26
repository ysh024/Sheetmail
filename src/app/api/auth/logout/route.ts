import { NextResponse } from 'next/server';

export async function POST() {
  const response = NextResponse.json({ success: true, message: 'Logged out' });

  const expiredCookie = {
    httpOnly: true,
    path: '/',
    maxAge: 0,
  };

  response.cookies.set('user_id', '', expiredCookie);
  response.cookies.set('user_email', '', expiredCookie);
  response.cookies.set('user_name', '', expiredCookie);
  response.cookies.set('user_picture', '', expiredCookie);
  response.cookies.set('google_access_token', '', expiredCookie);
  response.cookies.set('google_refresh_token', '', expiredCookie);
  response.cookies.set('google_token_expiry', '', expiredCookie);

  return response;
}
