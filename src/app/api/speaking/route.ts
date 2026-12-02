import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore, generateId } from '@/lib/store';
import { sendInstantLeadAlert } from '@/lib/notify';
import { attachSessionToLead } from '@/lib/analyticsDb';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Invisible anti-bot honeypot
    if (String(body.website_url || body.fax_number || '').trim().length > 0) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const organization = String(body.organization || '').trim();

    if (!name || !email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Name and valid work email are required.' },
        { status: 400 }
      );
    }

    const store = readStore();
    const entry = {
      id: generateId('spk'),
      name,
      email,
      organization,
      eventType: String(body.eventType || '').trim(),
      audienceSize: String(body.audienceSize || '').trim(),
      eventDate: String(body.eventDate || '').trim(),
      budgetRange: String(body.budgetRange || body.budget || '').trim(),
      details: String(body.details || '').trim(),
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };

    const sessionId =
      typeof body.sessionId === 'string' ? body.sessionId.trim().slice(0, 80) : undefined;

    store.speakingLeads.unshift(entry);
    writeStore(store);
    if (sessionId) attachSessionToLead(sessionId, entry.id);

    await sendInstantLeadAlert({
      event: 'speaking_inquiry',
      headline: `NEW SPEAKING / SKO INQUIRY: ${organization || name}`,
      fields: {
        Contact: `${name} (${email})`,
        Type: entry.eventType || 'N/A',
        Date: entry.eventDate || 'TBD',
        Audience: entry.audienceSize || 'N/A',
        Budget: entry.budgetRange || 'N/A',
        Details: entry.details.slice(0, 260) || 'None',
      },
    });

    return NextResponse.json({ success: true, id: entry.id });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
