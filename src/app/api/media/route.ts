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
    const company = String(body.company || '').trim();

    if (!name || !email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Name and valid work email are required.' },
        { status: 400 }
      );
    }

    const store = readStore();
    const entry = {
      id: generateId('med'),
      name,
      email,
      company,
      packageInterest: String(body.packageInterest || '').trim(),
      budgetRange: String(body.budgetRange || body.budget || '').trim(),
      message: String(body.message || '').trim(),
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };

    const sessionId =
      typeof body.sessionId === 'string' ? body.sessionId.trim().slice(0, 80) : undefined;

    store.mediaLeads.unshift(entry);
    writeStore(store);
    if (sessionId) attachSessionToLead(sessionId, entry.id);

    await sendInstantLeadAlert({
      event: 'media_sponsorship_inquiry',
      headline: `NEW MEDIA / SPONSORSHIP INQUIRY: ${company || name}`,
      fields: {
        Contact: `${name} (${email})`,
        Package: entry.packageInterest || 'N/A',
        Budget: entry.budgetRange || 'N/A',
        Message: entry.message.slice(0, 260) || 'None',
      },
    });

    return NextResponse.json({ success: true, id: entry.id });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
