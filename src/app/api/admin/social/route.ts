import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifyAdminSessionToken } from '@/lib/adminAuth';
import {
  buildSocialReachSummary,
  SOCIAL_PLATFORM_ORDER,
  type SocialPlatformId,
} from '@/lib/socialFormat';
import {
  getStoredSocialState,
  syncAllSocialChannels,
  updateSocialChannelManual,
} from '@/lib/socialSync';

export const dynamic = 'force-dynamic';

async function isAuthorized(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export async function GET(request: NextRequest) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const state = getStoredSocialState();
  return NextResponse.json({
    state,
    summary: buildSocialReachSummary(state),
  });
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const out = await syncAllSocialChannels();
    return NextResponse.json({ success: true, ...out });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Social sync failed' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!(await isAuthorized(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      platform?: string;
      followers?: number | string;
    };
    const platform = String(body.platform || '') as SocialPlatformId;
    if (!SOCIAL_PLATFORM_ORDER.includes(platform)) {
      return NextResponse.json({ error: 'Invalid platform' }, { status: 400 });
    }
    const rawNum = Number(String(body.followers ?? '').replace(/,/g, ''));
    if (Number.isNaN(rawNum) || rawNum < 0) {
      return NextResponse.json({ error: 'Invalid follower count' }, { status: 400 });
    }
    const out = updateSocialChannelManual(platform, rawNum);
    return NextResponse.json({ success: true, ...out });
  } catch {
    return NextResponse.json({ error: 'Failed to update social channel' }, { status: 500 });
  }
}
