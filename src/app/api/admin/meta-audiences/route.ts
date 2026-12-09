import { NextRequest, NextResponse } from 'next/server';
import { readStore } from '@/lib/store';

interface MetaAudienceRow {
  email: string;
  fn: string;
  ln: string;
  phone: string;
  ct: string;
  st: string;
  country: string;
}

function splitName(fullName?: string): { fn: string; ln: string } {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  return {
    fn: (parts[0] || '').toLowerCase(),
    ln: parts.slice(1).join(' ').toLowerCase(),
  };
}

function normalizePhoneForMeta(raw?: string): string {
  if (!raw || /https?:\/\/|linkedin\.com|www\./i.test(raw)) return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `1${digits}`;
  if (digits.length >= 11 && digits.length <= 15) return digits;
  return '';
}

function csvEscape(val: string): string {
  const safe = /^[=+\-@\t\r]/.test(val) ? `'${val}` : val;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function pushUniqueRow(
  map: Map<string, MetaAudienceRow>,
  candidate: {
    email?: string;
    name?: string;
    phone?: string;
    city?: string;
    region?: string;
    countryCode?: string;
  }
) {
  const email = (candidate.email || '').trim().toLowerCase();
  if (!email || !email.includes('@')) return;

  const { fn, ln } = splitName(candidate.name);
  const phone = normalizePhoneForMeta(candidate.phone);
  const ct = (candidate.city || '').trim().toLowerCase();
  const st = (candidate.region || '').trim().toLowerCase();
  const country = (candidate.countryCode || '').trim().toLowerCase();

  const existing = map.get(email);
  if (!existing) {
    map.set(email, { email, fn, ln, phone, ct, st, country });
  } else {
    map.set(email, {
      email,
      fn: existing.fn || fn,
      ln: existing.ln || ln,
      phone: existing.phone || phone,
      ct: existing.ct || ct,
      st: existing.st || st,
      country: existing.country || country,
    });
  }
}

/**
 * Protected by /api/admin session middleware in src/proxy.ts.
 * Exports ready-to-upload Meta Ads Manager Custom Audience CSVs (`email,fn,ln,phone,ct,st,country`).
 *
 * Segments:
 * - `exclusions`: All converted/submitted leads, early-stage (<$500K), disqualified, and job seekers (prevents wasted retargeting spend)
 * - `qualified_seed`: Qualified $500K+ executive leads, booked/showed/closed-won accounts, and recruiting employers (Lookalike seed)
 * - `newsletter_seed`: All The Leese Effect newsletter subscribers
 */
export async function GET(request: NextRequest) {
  const segment = (request.nextUrl.searchParams.get('segment') || 'exclusions').trim().toLowerCase();
  if (!['exclusions', 'qualified_seed', 'newsletter_seed'].includes(segment)) {
    return NextResponse.json(
      { error: 'Invalid segment. Use exclusions, qualified_seed, or newsletter_seed.' },
      { status: 400 }
    );
  }

  const store = readStore();
  const rows = new Map<string, MetaAudienceRow>();

  if (segment === 'exclusions') {
    for (const l of store.auditLeads || []) {
      pushUniqueRow(rows, l);
    }
    for (const l of store.advisoryLeads || []) {
      pushUniqueRow(rows, l);
    }
    for (const c of store.talentCandidates || []) {
      pushUniqueRow(rows, { email: c.email, name: c.name });
    }
    for (const e of store.talentEmployers || []) {
      pushUniqueRow(rows, { email: e.email, name: e.name });
    }
  } else if (segment === 'qualified_seed') {
    for (const l of store.auditLeads || []) {
      if (
        (l.qualifiedForCapi || l.status === 'closed_won' || l.status === 'showed') &&
        l.status !== 'disqualified'
      ) {
        pushUniqueRow(rows, l);
      }
    }
    for (const l of store.advisoryLeads || []) {
      if (
        (!l.arr.includes('Under $500K') || l.status === 'closed_won' || l.status === 'showed') &&
        l.status !== 'disqualified'
      ) {
        pushUniqueRow(rows, l);
      }
    }
    for (const e of store.talentEmployers || []) {
      pushUniqueRow(rows, { email: e.email, name: e.name });
    }
  } else if (segment === 'newsletter_seed') {
    for (const s of store.subscribers || []) {
      pushUniqueRow(rows, { email: s.email });
    }
  }

  const headers = ['email', 'fn', 'ln', 'phone', 'ct', 'st', 'country'];
  const lines = [
    headers.join(','),
    ...Array.from(rows.values()).map((r) =>
      [r.email, r.fn, r.ln, r.phone, r.ct, r.st, r.country].map(csvEscape).join(',')
    ),
  ];

  const today = new Date().toISOString().slice(0, 10);
  return new NextResponse(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="meta-audience-${segment}-${today}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
