import { NextRequest, NextResponse } from 'next/server';
import {
  resolveLeadProfileById,
  sanitizePublicPath,
  signVisitorToken,
} from '@/lib/ipIntelligence';
import { generateId, readStore, writeStore } from '@/lib/store';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const rawDest = typeof body.destinationPath === 'string' ? body.destinationPath : '/advisory';
    const cleanDest = sanitizePublicPath(rawDest) || '/advisory';

    const utmSource =
      typeof body.utmSource === 'string'
        ? body.utmSource.trim().replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 64)
        : 'outbound';
    const utmMedium =
      typeof body.utmMedium === 'string'
        ? body.utmMedium.trim().replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 64)
        : 'dm';
    const utmCampaign =
      typeof body.utmCampaign === 'string'
        ? body.utmCampaign.trim().replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 100)
        : '';

    let leadId = typeof body.leadId === 'string' ? body.leadId.trim() : '';
    let profile = leadId ? resolveLeadProfileById(leadId) : null;

    // Allow minting a signed tracking link for a brand-new cold outbound prospect (LinkedIn DM / email)
    if (!profile) {
      const customName = typeof body.customName === 'string' ? body.customName.trim() : '';
      const customCompany = typeof body.customCompany === 'string' ? body.customCompany.trim() : '';
      const customEmail = typeof body.customEmail === 'string' ? body.customEmail.trim() : '';

      if (!customName) {
        return NextResponse.json(
          { error: 'Select an existing lead/subscriber or enter a prospect name.' },
          { status: 400 }
        );
      }

      const store = readStore();
      const newProspect = {
        id: generateId('out'),
        name: customName.slice(0, 120),
        company: customCompany ? customCompany.slice(0, 120) : undefined,
        email: customEmail ? customEmail.slice(0, 180) : undefined,
        createdAt: new Date().toISOString(),
      };
      store.outboundProspects = [newProspect, ...(store.outboundProspects || [])];
      writeStore(store);

      leadId = newProspect.id;
      profile = {
        id: newProspect.id,
        kind: 'outbound',
        name: newProspect.name,
        company: newProspect.company || null,
        email: newProspect.email || null,
        arr: null,
        status: 'outbound',
        funnel: 'outbound_link',
        createdAt: newProspect.createdAt,
      };
    }

    const token = signVisitorToken(leadId);
    const params = new URLSearchParams();
    params.set('vt', token);
    if (utmSource) params.set('utm_source', utmSource);
    if (utmMedium) params.set('utm_medium', utmMedium);
    if (utmCampaign) params.set('utm_campaign', utmCampaign);

    const url = `https://www.scottleese.com${cleanDest}?${params.toString()}`;
    return NextResponse.json({ url, token, profile });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to generate tracking link' },
      { status: 500 }
    );
  }
}
