import { NextRequest, NextResponse } from 'next/server';
import { getLeadActivityTimeline } from '@/lib/analyticsDb';

export async function GET(request: NextRequest) {
  try {
    const leadId = request.nextUrl.searchParams.get('leadId')?.trim() || '';
    const sessionId = request.nextUrl.searchParams.get('sessionId')?.trim() || null;

    if (!leadId) {
      return NextResponse.json({ error: 'leadId query param is required' }, { status: 400 });
    }

    const timeline = getLeadActivityTimeline(leadId, sessionId);
    return NextResponse.json(timeline);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load lead timeline' },
      { status: 500 }
    );
  }
}
