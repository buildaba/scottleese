import { NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  createAdminSessionToken,
  hasConfiguredAdminPasscode,
  verifyAdminPasscode,
} from '@/lib/adminAuth';

export async function GET() {
  return NextResponse.json({
    magicLinkEnabled: Boolean(process.env.RESEND_API_KEY?.trim()),
    passcodeEnabled:
      hasConfiguredAdminPasscode() || process.env.NODE_ENV !== 'production',
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const submitted = String(body.password || '');

    if (verifyAdminPasscode(submitted)) {
      const token = await createAdminSessionToken();
      const response = NextResponse.json({ success: true });
      response.cookies.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: SESSION_TTL_SECONDS,
        sameSite: 'lax',
      });
      // Clear legacy non-HttpOnly cookie if present
      response.cookies.delete('slc_preview_auth');
      return response;
    }

    return NextResponse.json(
      { success: false, error: 'Invalid access code. Use Email Sign-In Link instead.' },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid request.' },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.delete(SESSION_COOKIE_NAME);
  response.cookies.delete('slc_preview_auth');
  return response;
}
