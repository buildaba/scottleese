import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore, type AuditLead, type AdvisoryLead } from '@/lib/store';
import { verifyVisitorToken } from '@/lib/ipIntelligence';
import { sendInstantLeadAlert } from '@/lib/notify';

function firstNameOnly(fullName?: string): string {
  const first = (fullName || '').trim().split(/\s+/)[0];
  return first || '';
}

function findLeadById(
  leadId: string
): { kind: 'audit'; lead: AuditLead } | { kind: 'advisory'; lead: AdvisoryLead } | null {
  const store = readStore();
  const audit = (store.auditLeads || []).find((l) => l.id === leadId);
  if (audit) return { kind: 'audit', lead: audit };
  const adv = (store.advisoryLeads || []).find((l) => l.id === leadId);
  if (adv) return { kind: 'advisory', lead: adv };
  return null;
}

/**
 * Signed, non-PII pre-call executive brief for /audit/confirmed?lead=<token>.
 * Never exposes email, phone, IP, private discovery questions, or internal notes.
 */
export async function GET(request: NextRequest) {
  const token =
    request.nextUrl.searchParams.get('lead')?.trim() ||
    request.nextUrl.searchParams.get('vt')?.trim() ||
    '';

  if (!token) {
    return NextResponse.json({ error: 'Missing brief token.' }, { status: 400 });
  }

  const leadId = verifyVisitorToken(token);
  if (!leadId) {
    return NextResponse.json({ error: 'Invalid or expired brief link.' }, { status: 401 });
  }

  const found = findLeadById(leadId);
  if (!found) {
    return NextResponse.json({ error: 'Brief not found.' }, { status: 404 });
  }

  const { lead } = found;
  const dossier = lead.dossier;
  const primaryBottleneck =
    found.kind === 'audit'
      ? found.lead.primaryBottleneck || null
      : found.lead.interests?.length
      ? found.lead.interests.join(', ')
      : null;

  return NextResponse.json({
    ok: true,
    brief: {
      firstName: firstNameOnly(lead.name),
      company: lead.company && lead.company !== 'Not provided' ? lead.company : null,
      arr: lead.arr || null,
      primaryBottleneck,
      bookedSlot: lead.bookedSlot || null,
      preCallNote: lead.preCallNote || null,
      domain: dossier?.domain || null,
      detectedStack: dossier?.detectedStack || [],
      recommendedCaseStudy: dossier?.recommendedCaseStudy || {
        slug: 'dataflik',
        company: 'DataFlik',
        headline: '$2M to $6.9M ARR trajectory inside 6 months via playbooks, call inspection & CRM discipline',
        reason: 'Our closest benchmark for turning traction into a repeatable, forecastable sales motion.',
      },
      hypotheses: dossier?.hypotheses || [],
    },
  });
}

/**
 * Saves the prospect's 1-line pre-call focus metric ("1 metric you want fixed before we talk")
 * directly onto their lead record and alerts Scott & Ryan immediately.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const token = String(body.token || '').trim();
    const rawNote = String(body.note || '').trim().slice(0, 600);

    if (!token) {
      return NextResponse.json({ error: 'Missing brief token.' }, { status: 400 });
    }
    if (!rawNote || rawNote.length < 3) {
      return NextResponse.json(
        { error: 'Please enter a short note or metric before sending.' },
        { status: 400 }
      );
    }

    const leadId = verifyVisitorToken(token);
    if (!leadId) {
      return NextResponse.json({ error: 'Invalid or expired brief link.' }, { status: 401 });
    }

    const store = readStore();
    const now = new Date().toISOString();
    let matchedName = '';
    let matchedCompany = '';
    let matchedEmail = '';
    let matchedArr = '';
    let updated = false;

    store.auditLeads = (store.auditLeads || []).map((l) => {
      if (l.id !== leadId) return l;
      updated = true;
      matchedName = l.name;
      matchedCompany = l.company;
      matchedEmail = l.email;
      matchedArr = l.arr;
      return { ...l, preCallNote: rawNote, preCallNoteAt: now };
    });

    if (!updated) {
      store.advisoryLeads = (store.advisoryLeads || []).map((l) => {
        if (l.id !== leadId) return l;
        updated = true;
        matchedName = l.name;
        matchedCompany = l.company;
        matchedEmail = l.email;
        matchedArr = l.arr;
        return { ...l, preCallNote: rawNote, preCallNoteAt: now };
      });
    }

    if (!updated) {
      return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
    }

    writeStore(store);

    await sendInstantLeadAlert({
      event: 'prospect_pre_call_note',
      headline: `PRE-CALL PRIORITY NOTE: ${matchedName} — ${matchedCompany || 'Lead'}`,
      fields: {
        Company: matchedCompany || 'Not provided',
        ARR: matchedArr || 'N/A',
        Email: matchedEmail,
        'Metric / Priority to Fix': rawNote,
      },
    });

    return NextResponse.json({ ok: true, preCallNote: rawNote });
  } catch {
    return NextResponse.json({ error: 'Unable to save note right now.' }, { status: 500 });
  }
}
