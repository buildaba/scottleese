import { NextRequest, NextResponse } from 'next/server';
import { runLongTermLeadRecovery } from '@/lib/recoveryRunner';

/**
 * Daily cron endpoint for Day 45 & Day 60 unbooked ICP lead recovery
 * (Resend native `scheduled_at` caps at 30 days).
 * Also invoked automatically by `src/instrumentation.ts` in production.
 *
 * Manual trigger: POST /api/cron/recovery
 * Header: Authorization: Bearer <CRON_SECRET> (or x-cron-secret: <CRON_SECRET>)
 */
export async function POST(request: NextRequest) {
  const expected = process.env.CRON_SECRET?.trim();
  if (!expected) {
    return NextResponse.json(
      { error: 'CRON_SECRET is not configured in environment.' },
      { status: 503 }
    );
  }

  const authHeader = request.headers.get('authorization')?.trim() || '';
  const bearer = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const provided = bearer || request.headers.get('x-cron-secret')?.trim() || '';

  if (provided !== expected) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await runLongTermLeadRecovery();

  return NextResponse.json({
    ok: true,
    sentCount: result.sentCount,
    sent: result.sent,
    capiRetry: result.capiRetry,
  });
}
