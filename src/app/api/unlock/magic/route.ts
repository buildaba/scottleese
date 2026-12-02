import { NextRequest, NextResponse } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  createAdminMagicToken,
  createAdminSessionToken,
  isAuthorizedAdminEmail,
  sanitizeNextPath,
  verifyAdminMagicToken,
} from '@/lib/adminAuth';

const MAGIC_RATE_LIMIT = new Map<string, { count: number; resetAt: number }>();
const MAGIC_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAGIC_MAX_PER_WINDOW = 5;

function checkMagicRateLimit(key: string): boolean {
  const now = Date.now();
  if (MAGIC_RATE_LIMIT.size > 500) {
    for (const [k, v] of MAGIC_RATE_LIMIT.entries()) {
      if (now >= v.resetAt) MAGIC_RATE_LIMIT.delete(k);
    }
  }
  const cur = MAGIC_RATE_LIMIT.get(key);
  if (!cur || now >= cur.resetAt) {
    MAGIC_RATE_LIMIT.set(key, { count: 1, resetAt: now + MAGIC_WINDOW_MS });
    return true;
  }
  if (cur.count >= MAGIC_MAX_PER_WINDOW) return false;
  cur.count += 1;
  return true;
}

function resolveBaseUrl(request: NextRequest): string {
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || '';
  if (host.includes('localhost') || host.includes('127.0.0.1')) {
    return `http://${host}`;
  }
  if (host.endsWith('scottleese.com') || host.endsWith('.railway.app')) {
    return `https://${host}`;
  }
  return 'https://www.scottleese.com';
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const nextPath = sanitizeNextPath(typeof body.next === 'string' ? body.next : '/admin');

    if (!email || !email.includes('@') || email.length > 254) {
      return NextResponse.json({ error: 'Enter a valid admin email address.' }, { status: 400 });
    }

    const clientIp =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (!checkMagicRateLimit(`${clientIp}:${email}`)) {
      return NextResponse.json(
        { error: 'Too many sign-in link requests. Please wait a few minutes and check your inbox.' },
        { status: 429 }
      );
    }

    const genericSuccess = NextResponse.json({
      success: true,
      message: 'If that email is an authorized admin, a 1-click sign-in link has been sent.',
    });

    if (!isAuthorizedAdminEmail(email)) {
      return genericSuccess;
    }

    const apiKey = process.env.RESEND_API_KEY?.trim() || '';
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Email sign-in is not configured (missing RESEND_API_KEY).' },
        { status: 503 }
      );
    }

    const token = await createAdminMagicToken(email, nextPath);
    const baseUrl = resolveBaseUrl(request);
    const magicUrl = `${baseUrl}/api/unlock/magic?token=${encodeURIComponent(token)}`;
    const from = process.env.RESEND_FROM_EMAIL?.trim() || 'Scott Leese <scott@scottleese.com>';

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [email],
        subject: 'Your scottleese.com Admin Sign-In Link',
        text: `Click below to sign in to the scottleese.com Executive Command Center as Full Admin (${email}):\n\n${magicUrl}\n\nThis link expires in 15 minutes and keeps you signed in for 30 days on this browser.\n\nIf you didn't request this, you can safely ignore this email.`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; color: #111111; background: #fcfaf8; border: 1px solid #e5e2dc;">
            <div style="font-size: 11px; letter-spacing: 0.18em; text-transform: uppercase; color: #57534e; font-weight: 600; margin-bottom: 12px;">
              Scott Leese Consulting &bull; Full Admin Access
            </div>
            <h1 style="font-family: Georgia, serif; font-size: 24px; font-weight: 500; margin: 0 0 12px;">
              Sign in to scottleese.com/admin
            </h1>
            <p style="font-size: 14px; line-height: 1.6; color: #444; margin: 0 0 24px;">
              Click the button below to open the Executive Command Center as <strong>${email}</strong>. This link expires in 15 minutes and keeps you signed in for 30 days.
            </p>
            <a href="${magicUrl}" style="display: inline-block; background: #111111; color: #ffffff; text-decoration: none; padding: 14px 26px; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; font-weight: 600;">
              Open Admin Command Center &rarr;
            </a>
            <p style="font-size: 12px; color: #777; margin-top: 24px; line-height: 1.5; word-break: break-all;">
              Or paste this link into your browser:<br />
              <a href="${magicUrl}" style="color: #111111;">${magicUrl}</a>
            </p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error('[admin-magic-link] Resend error:', res.status, errText.slice(0, 200));
      return NextResponse.json(
        { error: 'Unable to send sign-in email right now. Please try again in a moment.' },
        { status: 502 }
      );
    }

    return genericSuccess;
  } catch {
    return NextResponse.json({ error: 'Unable to process sign-in request.' }, { status: 400 });
  }
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token');
  const verified = await verifyAdminMagicToken(token);
  const baseUrl = resolveBaseUrl(request);

  if (!verified) {
    return NextResponse.redirect(`${baseUrl}/unlock?error=expired`);
  }

  const sessionToken = await createAdminSessionToken(verified.email);
  const destination = new URL(verified.nextPath, baseUrl);
  const response = NextResponse.redirect(destination);

  response.cookies.set(SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
    sameSite: 'lax',
  });
  response.cookies.delete('slc_preview_auth');

  return response;
}
