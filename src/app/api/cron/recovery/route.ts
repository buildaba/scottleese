import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore } from '@/lib/store';
import { sendLongTermRecoveryTouch } from '@/lib/email';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Daily Railway cron endpoint for Day 45 & Day 60 unbooked ICP lead recovery
 * (Resend native `scheduled_at` caps at 30 days).
 *
 * Trigger with: POST /api/cron/recovery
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

  const store = readStore();
  const now = Date.now();
  const bookedEmails = new Set(
    (store.auditLeads || [])
      .filter((l) =>
        ['booked_call', 'showed', 'closed_won', 'disqualified', 'archived'].includes(l.status)
      )
      .map((l) => l.email.trim().toLowerCase())
  );

  const sentThisRun: Array<{ email: string; touch: 'day45' | 'day60'; source: 'audit' | 'advisory' }> = [];
  const handledEmails = new Set<string>();
  let mutated = false;

  for (const lead of store.auditLeads || []) {
    const email = lead.email.trim().toLowerCase();
    if (!email || !lead.qualifiedForCapi) continue;
    if (!['new', 'contacted'].includes(lead.status) || bookedEmails.has(email) || handledEmails.has(email)) {
      continue;
    }

    const ageDays = (now - new Date(lead.createdAt).getTime()) / DAY_MS;
    if (!Number.isFinite(ageDays) || ageDays < 45) continue;

    const sent = new Set(lead.recoveryTouchesSent || []);
    const nextTouch: 'day45' | 'day60' | null =
      ageDays >= 60 && !sent.has('day60')
        ? 'day60'
        : ageDays >= 45 && !sent.has('day45')
        ? 'day45'
        : null;

    if (!nextTouch) continue;
    handledEmails.add(email);

    const ok = await sendLongTermRecoveryTouch(
      { toEmail: lead.email, name: lead.name, company: lead.company },
      nextTouch
    );
    if (ok) {
      lead.recoveryTouchesSent = [...sent, nextTouch];
      sentThisRun.push({ email, touch: nextTouch, source: 'audit' });
      mutated = true;
    }
  }

  for (const adv of store.advisoryLeads || []) {
    const email = adv.email.trim().toLowerCase();
    if (!email || adv.arr.includes('Under $500K')) continue;
    if (!['new', 'contacted'].includes(adv.status) || bookedEmails.has(email) || handledEmails.has(email)) {
      continue;
    }

    const ageDays = (now - new Date(adv.createdAt).getTime()) / DAY_MS;
    if (!Number.isFinite(ageDays) || ageDays < 45) continue;

    const sent = new Set(adv.recoveryTouchesSent || []);
    const nextTouch: 'day45' | 'day60' | null =
      ageDays >= 60 && !sent.has('day60')
        ? 'day60'
        : ageDays >= 45 && !sent.has('day45')
        ? 'day45'
        : null;

    if (!nextTouch) continue;
    handledEmails.add(email);

    const ok = await sendLongTermRecoveryTouch(
      { toEmail: adv.email, name: adv.name, company: adv.company },
      nextTouch
    );
    if (ok) {
      adv.recoveryTouchesSent = [...sent, nextTouch];
      sentThisRun.push({ email, touch: nextTouch, source: 'advisory' });
      mutated = true;
    }
  }

  if (mutated) {
    writeStore(store);
  }

  return NextResponse.json({
    ok: true,
    sentCount: sentThisRun.length,
    sent: sentThisRun,
  });
}
