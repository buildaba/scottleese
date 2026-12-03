import { NextRequest, NextResponse } from 'next/server';
import {
  BRIEF_COOKIE_NAME,
  BRIEF_SESSION_TTL_SECONDS,
  createBriefSessionToken,
  verifyBriefPasscode,
} from '@/lib/briefAuth';

// Lightweight per-IP rate limiting (15 failed attempts per 15 minutes)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 15;
const failedAttempts = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    'unknown'
  );
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    failedAttempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILED_ATTEMPTS;
}

function recordFailure(ip: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || entry.resetAt <= now) {
    failedAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { success: false, error: 'Too many attempts. Please try again in a few minutes.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const submitted = String(body?.password || '');

    if (verifyBriefPasscode(submitted)) {
      failedAttempts.delete(ip);
      const token = await createBriefSessionToken();
      const response = NextResponse.json({ success: true });
      response.cookies.set(BRIEF_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: BRIEF_SESSION_TTL_SECONDS,
        sameSite: 'lax',
      });
      return response;
    }

    recordFailure(ip);
    return NextResponse.json(
      { success: false, error: 'Incorrect passcode. Please try again.' },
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
  response.cookies.delete(BRIEF_COOKIE_NAME);
  return response;
}
