import { NextResponse } from 'next/server';
import { generateGoogleAuthUrl } from '@/lib/googleAuth';

export async function GET() {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      return NextResponse.json(
        {
          error: 'Missing Google OAuth credentials',
          message: 'Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local',
        },
        { status: 400 }
      );
    }

    const authUrl = generateGoogleAuthUrl();
    return NextResponse.redirect(authUrl);
  } catch (error: unknown) {
    console.error('Error generating Google Auth URL:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to initialize Google Login';
    return NextResponse.json(
      { error: 'Auth Init Failed', details: errorMessage },
      { status: 500 }
    );
  }
}
