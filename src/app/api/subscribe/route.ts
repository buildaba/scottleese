import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore, generateId } from '@/lib/store';
import { sendAndScheduleNurtureSequence } from '@/lib/email';
import { attachSessionToLead } from '@/lib/analyticsDb';

function parseAttrCookie(raw?: string): Record<string, string | undefined> {
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Invisible anti-bot honeypot
    if (String(body.website_url || body.fax_number || '').trim().length > 0) {
      return NextResponse.json({ success: true, message: 'Subscribed successfully' });
    }

    const email = String(body.email || '').trim().toLowerCase();
    const source = String(body.source || 'newsletter').trim();

    if (!email || !email.includes('@') || email.length > 254) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }

    const firstTouch = parseAttrCookie(request.cookies.get('slc_attr_first')?.value);
    const lastTouch = parseAttrCookie(request.cookies.get('slc_attr_last')?.value);
    const utmSource = String(lastTouch.utm_source || firstTouch.utm_source || '').trim() || undefined;
    const utmMedium = String(lastTouch.utm_medium || firstTouch.utm_medium || '').trim() || undefined;
    const utmCampaign = String(lastTouch.utm_campaign || firstTouch.utm_campaign || '').trim() || undefined;
    const referrerHost = String(lastTouch.referrerHost || firstTouch.referrerHost || '').trim() || undefined;

    const store = readStore();
    const existingSub = store.subscribers.find((s) => s.email.toLowerCase() === email);
    const exists = Boolean(existingSub);
    const subId = existingSub?.id || generateId('sub');
    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim().slice(0, 80) : undefined;

    if (sessionId) {
      attachSessionToLead(sessionId, subId);
    }

    const seq = await sendAndScheduleNurtureSequence(email, source, !exists, { leadId: subId });

    if (!exists) {
      store.subscribers.unshift({
        id: subId,
        email,
        source,
        utmSource,
        utmMedium,
        utmCampaign,
        referrerHost,
        scheduledEmailIds: seq.scheduledEmailIds.length ? seq.scheduledEmailIds : undefined,
        createdAt: new Date().toISOString(),
      });
      writeStore(store);
    }

    return NextResponse.json({
      success: true,
      welcomeEmailSent: seq.immediateSent,
      scheduledCount: seq.scheduledEmailIds.length,
      message: 'Subscribed successfully',
    });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
