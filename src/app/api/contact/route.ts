import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore, generateId } from '@/lib/store';
import { sendInstantLeadAlert } from '@/lib/notify';
import { sendMetaCapiEvent } from '@/lib/metaCapi';
import { attachSessionToLead, getCachedIpOrg, setCachedIpOrg } from '@/lib/analyticsDb';
import { extractClientIp, resolveIpIntelligence } from '@/lib/ipIntelligence';
import { buildLeadDossier } from '@/lib/leadDossier';
import {
  sendAndScheduleQualifiedSequence,
  sendRecruitingEmployerAck,
  sendMilosLpAck,
  sendMilosFounderAck,
} from '@/lib/email';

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
    if (String(body.fax_number || '').trim().length > 0) {
      return NextResponse.json({ success: true, ignored: true });
    }

    const store = readStore();
    const now = new Date().toISOString();

    const firstTouch = parseAttrCookie(request.cookies.get('slc_attr_first')?.value);
    const lastTouch = parseAttrCookie(request.cookies.get('slc_attr_last')?.value);

    const utmSource = String(
      lastTouch.utm_source || firstTouch.utm_source || 'direct'
    ).trim();
    const utmMedium = String(
      lastTouch.utm_medium || firstTouch.utm_medium || ''
    ).trim() || undefined;
    const utmCampaign = String(
      lastTouch.utm_campaign || firstTouch.utm_campaign || 'organic'
    ).trim();
    const utmContent = String(
      lastTouch.utm_content || firstTouch.utm_content || ''
    ).trim();
    const referrerHost = String(
      lastTouch.referrerHost || firstTouch.referrerHost || ''
    ).trim() || undefined;
    const selfReportedSource = String(body.selfReportedSource || '').trim() || undefined;

    const clientIp = extractClientIp(request.headers) || undefined;
    const userAgent = request.headers.get('user-agent') || undefined;
    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim().slice(0, 80) : undefined;
    const fbp = request.cookies.get('_fbp')?.value || body.fbp || undefined;
    const fbc =
      request.cookies.get('slc_fbc')?.value ||
      lastTouch.fbc ||
      request.cookies.get('_fbc')?.value ||
      body.fbc ||
      firstTouch.fbc ||
      undefined;

    // 1. Recruiting — Employer Hiring Request (attribution + Meta CAPI + Resend speed-to-lead)
    if (body.type === 'slc_talent_bench_employer') {
      const empId = generateId('emp');
      const empEventId = String(body.eventId || generateId('emp_lead')).trim();
      const empEmail = String(body.email || '').trim();
      const empName = String(body.name || '').trim();
      const empCompany = String(body.company || '').trim();
      const empArrStage = String(body.arrStage || '').trim();
      const empRoles = Array.isArray(body.rolesNeeded) ? body.rolesNeeded : [];
      const empCapiEvents: string[] = [];
      let empSpeedToLead = false;

      if (empEmail) {
        const ipIntel = await resolveIpIntelligence(clientIp || '', request.headers, {
          read: getCachedIpOrg,
          write: setCachedIpOrg,
        }).catch(() => null);

        const baseEmpCapi = {
          email: empEmail,
          name: empName,
          externalId: empId,
          company: empCompany,
          role: String(body.linkedin || 'Hiring Leader').trim(),
          arr: empArrStage || 'Recruiting Inquiry',
          recommendedTier: empRoles.join(', ') || 'GTM Recruiting',
          sourceUrl: 'https://www.scottleese.com/talent',
          actionSource: 'website' as const,
          clientIp,
          userAgent,
          city: ipIntel?.city,
          region: ipIntel?.region,
          countryCode: ipIntel?.countryCode,
          fbp,
          fbc,
        };

        const [leadRes, qualRes, ackRes] = await Promise.allSettled([
          sendMetaCapiEvent({ ...baseEmpCapi, eventName: 'Lead', eventId: empEventId, value: 250 }),
          sendMetaCapiEvent({
            ...baseEmpCapi,
            eventName: 'QualifiedLead',
            eventId: `qual_${empId}`,
            value: 750,
          }),
          sendRecruitingEmployerAck({
            toEmail: empEmail,
            name: empName,
            company: empCompany,
            rolesNeeded: empRoles,
          }),
        ]);

        empCapiEvents.push(
          leadRes.status === 'fulfilled' && leadRes.value.sent ? 'Lead (Sent)' : 'Lead (Logged)'
        );
        empCapiEvents.push(
          qualRes.status === 'fulfilled' && qualRes.value.sent
            ? 'QualifiedLead ($750)'
            : 'QualifiedLead ($750 Logged)'
        );
        empSpeedToLead = ackRes.status === 'fulfilled' && Boolean(ackRes.value);
      }

      const entry = {
        id: empId,
        company: empCompany,
        website: String(body.website || '').trim(),
        name: empName,
        email: empEmail,
        linkedin: String(body.linkedin || '').trim(),
        arrStage: empArrStage,
        rolesNeeded: empRoles,
        notes: String(body.notes || '').trim(),
        utmSource,
        utmMedium,
        utmCampaign,
        referrerHost,
        capiEventsSent: empCapiEvents,
        speedToLeadSent: empSpeedToLead,
        status: 'new' as const,
        createdAt: now,
      };
      store.talentEmployers.unshift(entry);
      writeStore(store);
      if (sessionId) attachSessionToLead(sessionId, empId);

      await sendInstantLeadAlert({
        event: 'recruiting_employer_lead',
        headline: `NEW RECRUITING EMPLOYER: ${entry.company} — ${entry.name}`,
        fields: {
          Email: entry.email,
          Stage: entry.arrStage || 'N/A',
          Roles: entry.rolesNeeded.join(', ') || 'General GTM',
          Attribution: `${utmSource}${utmMedium ? ` (${utmMedium})` : ''} / ${utmCampaign}${referrerHost ? ` • ref: ${referrerHost}` : ''}`,
          'Speed-to-Lead Email': empSpeedToLead ? 'Sent (<30s)' : 'Skipped/No RESEND_API_KEY',
          Notes: entry.notes.slice(0, 260),
        },
      });

      return NextResponse.json({ success: true, id: entry.id });
    }

    // 2. Recruiting — Candidate Application
    if (body.type === 'slc_talent_bench_candidate') {
      const candName = String(body.name || '').trim();
      const candEmail = String(body.email || '').trim();
      if (!candName || !candEmail || !candEmail.includes('@')) {
        return NextResponse.json(
          { error: 'Name and valid email are required.' },
          { status: 400 }
        );
      }
      const candId = generateId('cand');
      const entry = {
        id: candId,
        name: candName,
        email: candEmail,
        linkedin: String(body.linkedin || '').trim(),
        roleTrack: String(body.roleTrack || '').trim(),
        acvRange: String(body.acvRange || '').trim(),
        quotaRecord: String(body.quotaRecord || '').trim(),
        compExpectation: String(body.compExpectation || '').trim(),
        status: 'new' as const,
        createdAt: now,
      };
      store.talentCandidates.unshift(entry);
      writeStore(store);
      if (sessionId) attachSessionToLead(sessionId, candId);

      await sendInstantLeadAlert({
        event: 'recruiting_candidate',
        headline: `NEW BENCH CANDIDATE: ${entry.name} (${entry.roleTrack || 'GTM'})`,
        fields: {
          Email: entry.email,
          LinkedIn: entry.linkedin || 'N/A',
          'Stage / ACV': entry.acvRange || 'N/A',
          Comp: entry.compExpectation || 'N/A',
          Track: entry.quotaRecord.slice(0, 260) || 'None',
        },
      });

      return NextResponse.json({ success: true, id: entry.id });
    }

    // 3. Podcast Guest / Story Pitch
    if (body.type === 'podcast_pitch') {
      const podName = String(body.name || '').trim();
      const podEmail = String(body.email || '').trim();
      if (!podName || !podEmail || !podEmail.includes('@')) {
        return NextResponse.json(
          { error: 'Name and valid email are required.' },
          { status: 400 }
        );
      }
      const podId = generateId('pod');
      const entry = {
        id: podId,
        name: podName,
        email: podEmail,
        story: String(body.story || '').trim(),
        status: 'new' as const,
        createdAt: now,
      };
      store.podcastLeads.unshift(entry);
      writeStore(store);
      if (sessionId) attachSessionToLead(sessionId, podId);

      await sendInstantLeadAlert({
        event: 'podcast_pitch',
        headline: `NEW PODCAST PITCH: ${entry.name}`,
        fields: {
          Email: entry.email,
          Pitch: entry.story.slice(0, 320) || 'None',
        },
      });

      return NextResponse.json({ success: true, id: entry.id });
    }

    // 3b. Milos Ventures — Accredited Investor (LP) or Founder Pitch Inbound Funnel
    if (body.type === 'milos_lp' || body.type === 'milos_founder') {
      const track = body.type === 'milos_lp' ? ('lp' as const) : ('founder' as const);
      const invName = String(body.name || '').trim();
      const invEmail = String(body.email || '').trim();
      if (!invName || !invEmail || !invEmail.includes('@')) {
        return NextResponse.json(
          { error: 'Name and valid email are required.' },
          { status: 400 }
        );
      }

      if (track === 'lp' && !body.accreditedConfirmed) {
        return NextResponse.json(
          { error: 'Please confirm accredited investor status to request syndicate access.' },
          { status: 400 }
        );
      }

      const invId = generateId(track === 'lp' ? 'mlp' : 'mfnd');
      const company = String(body.company || '').trim() || undefined;
      const checkSize = String(body.checkSize || '').trim() || undefined;
      const investorType = String(body.investorType || '').trim() || undefined;
      const sector = String(body.sector || '').trim() || undefined;
      const stage = String(body.stage || '').trim() || undefined;
      const arr = String(body.arr || '').trim() || undefined;
      const deckUrl = String(body.deckUrl || '').trim() || undefined;
      const alsoOpenToGtm = Boolean(body.alsoOpenToGtm);
      const notes = String(body.notes || '').trim() || undefined;
      const linkedin = String(body.linkedin || '').trim() || undefined;

      let ackEmailSent = false;
      try {
        ackEmailSent =
          track === 'lp'
            ? await sendMilosLpAck({
                toEmail: invEmail,
                name: invName,
                checkSize,
                investorType,
              })
            : await sendMilosFounderAck({
                toEmail: invEmail,
                name: invName,
                company,
                alsoOpenToGtm,
              });
      } catch {
        ackEmailSent = false;
      }

      const entry = {
        id: invId,
        track,
        name: invName,
        email: invEmail,
        linkedin,
        investorType,
        checkSize,
        accreditedConfirmed: track === 'lp' ? Boolean(body.accreditedConfirmed) : undefined,
        company,
        sector,
        stage,
        arr,
        deckUrl,
        alsoOpenToGtm: track === 'founder' ? alsoOpenToGtm : undefined,
        notes,
        utmSource,
        utmMedium,
        utmCampaign,
        referrerHost,
        sessionId,
        ackEmailSent,
        status: 'new' as const,
        createdAt: now,
      };

      store.investLeads = store.investLeads || [];
      store.investLeads.unshift(entry);
      writeStore(store);
      if (sessionId) attachSessionToLead(sessionId, invId);

      const isPriorityLp =
        track === 'lp' &&
        Boolean(
          checkSize?.includes('50K') ||
            checkSize?.includes('100K') ||
            investorType?.toLowerCase().includes('family') ||
            investorType?.toLowerCase().includes('fund')
        );

      await sendInstantLeadAlert({
        event: track === 'lp' ? 'milos_lp_inquiry' : 'milos_founder_pitch',
        headline:
          track === 'lp'
            ? `${isPriorityLp ? 'HIGH-CHECK ' : ''}MILOS LP INQUIRY: ${invName}${checkSize ? ` (${checkSize})` : ''}`
            : `MILOS FOUNDER DECK: ${company || invName}${alsoOpenToGtm ? ' [+ GTM Advisory Interest]' : ''}`,
        fields:
          track === 'lp'
            ? {
                Email: invEmail,
                Profile: investorType || 'Accredited Investor',
                'Typical Check': checkSize || 'N/A',
                LinkedIn: linkedin || 'N/A',
                Attribution: `${utmSource}${utmMedium ? ` (${utmMedium})` : ''} / ${utmCampaign}${referrerHost ? ` • ref: ${referrerHost}` : ''}`,
                'Auto-Ack Email': ackEmailSent ? 'Sent with AngelList link' : 'Not sent',
                Notes: (notes || 'None').slice(0, 260),
              }
            : {
                Email: invEmail,
                Company: company || 'N/A',
                Sector: sector || 'N/A',
                'Stage / ARR': `${stage || 'N/A'}${arr ? ` • ${arr}` : ''}`,
                'Deck URL': deckUrl || 'N/A',
                'Also Open to GTM Advisory': alsoOpenToGtm ? 'YES — Follow up on Advisory/Recruiting' : 'No',
                Attribution: `${utmSource}${utmMedium ? ` (${utmMedium})` : ''} / ${utmCampaign}${referrerHost ? ` • ref: ${referrerHost}` : ''}`,
                Notes: (notes || 'None').slice(0, 260),
              },
      });

      return NextResponse.json({ success: true, id: entry.id, ackEmailSent });
    }

    // 4. Default: Advisory / Consulting / Retainer Inquiry (full paid/AI/SEO attribution + deduplicated Meta CAPI + cancellable Resend sequence)
    const leadId = generateId('adv');
    const eventId = String(body.eventId || generateId('adv_lead')).trim();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const company = String(body.company || '').trim();
    const arr = String(body.arr || body.website || 'Advisory Inquiry').trim();
    const interests = Array.isArray(body.interests) ? body.interests : [];
    const message = String(body.message || '').trim();
    const isEarlyStage = arr.includes('Under $500K');
    const isHighArr = arr.startsWith('$2M') || arr.startsWith('$10M') || arr.startsWith('$5M');
    const qualValue = isHighArr ? 900 : 500;
    const rawAdvWebsite = String(body.website || '').trim();
    const websiteUrl =
      rawAdvWebsite && /\.[a-z]{2,}/i.test(rawAdvWebsite)
        ? /^https?:\/\//i.test(rawAdvWebsite)
          ? rawAdvWebsite
          : `https://${rawAdvWebsite}`
        : undefined;
    const rawAdvLinkedin = String(body.linkedin || '').trim();
    const linkedinUrl = /linkedin\.com/i.test(rawAdvLinkedin)
      ? /^https?:\/\//i.test(rawAdvLinkedin)
        ? rawAdvLinkedin
        : `https://${rawAdvLinkedin}`
      : undefined;

    const [ipIntelRes, dossierRes] = await Promise.allSettled([
      resolveIpIntelligence(clientIp || '', request.headers, {
        read: getCachedIpOrg,
        write: setCachedIpOrg,
      }),
      !isEarlyStage
        ? buildLeadDossier({
            company: company || 'Your Team',
            websiteUrl,
            email,
            role: String(body.role || body.linkedin || 'Executive').trim(),
            arr,
            primaryBottleneck: interests.join(', '),
            notes: message,
          })
        : Promise.resolve(undefined),
    ]);
    const ipIntel = ipIntelRes.status === 'fulfilled' ? ipIntelRes.value : null;
    const dossier = dossierRes.status === 'fulfilled' ? dossierRes.value : undefined;

    const capiEventsSent: string[] = [];
    let speedToLeadSent = false;
    let scheduledEmailIds: string[] = [];

    if (email && !isEarlyStage) {
      const baseCapi = {
        email,
        phone,
        name,
        externalId: leadId,
        company,
        role: String(body.linkedin || body.role || 'Executive').trim(),
        arr,
        recommendedTier: interests.join(', ') || 'Advisory / RevOps',
        sourceUrl: 'https://www.scottleese.com/advisory',
        actionSource: 'website' as const,
        clientIp,
        userAgent,
        city: ipIntel?.city,
        region: ipIntel?.region,
        countryCode: ipIntel?.countryCode,
        fbp,
        fbc,
      };

      const [leadRes, qualRes, emailRes] = await Promise.allSettled([
        sendMetaCapiEvent({
          ...baseCapi,
          eventName: 'Lead',
          eventId,
          value: 250,
        }),
        sendMetaCapiEvent({
          ...baseCapi,
          eventName: 'QualifiedLead',
          eventId: `qual_${leadId}`,
          value: qualValue,
        }),
        sendAndScheduleQualifiedSequence({
          leadId,
          toEmail: email,
          name: name || 'there',
          company: company || 'your team',
          notes: message,
          arr,
        }),
      ]);

      capiEventsSent.push(
        leadRes.status === 'fulfilled' && leadRes.value.sent ? 'Lead (Sent)' : 'Lead (Logged)'
      );
      capiEventsSent.push(
        qualRes.status === 'fulfilled' && qualRes.value.sent
          ? `QualifiedLead ($${qualValue})`
          : `QualifiedLead ($${qualValue} Logged)`
      );
      if (emailRes.status === 'fulfilled') {
        speedToLeadSent = emailRes.value.immediateSent;
        scheduledEmailIds = emailRes.value.scheduledEmailIds;
      }
    }

    const entry = {
      id: leadId,
      name,
      email,
      phone,
      company,
      websiteUrl,
      linkedinUrl,
      role: String(body.linkedin || body.role || '').trim(),
      arr,
      interests,
      message,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      referrerHost,
      selfReportedSource,
      fbp,
      fbc,
      sessionId,
      clientIp,
      userAgent,
      city: ipIntel?.city || undefined,
      region: ipIntel?.region || undefined,
      countryCode: ipIntel?.countryCode || undefined,
      capiEventsSent,
      scheduledEmailIds: scheduledEmailIds.length ? scheduledEmailIds : undefined,
      dossier,
      status: 'new' as const,
      createdAt: now,
    };

    store.advisoryLeads.unshift(entry);
    writeStore(store);
    if (sessionId) attachSessionToLead(sessionId, leadId);

    await sendInstantLeadAlert({
      event: 'advisory_inquiry',
      headline: `NEW ADVISORY INQUIRY: ${entry.name} — ${entry.company || 'Company N/A'}`,
      fields: {
        Email: entry.email,
        Phone: phone || 'N/A',
        Role: entry.role || 'N/A',
        'Website / ARR': entry.arr || 'N/A',
        Interests: entry.interests.join(', ') || 'General Advisory',
        ...(dossier?.detectedStack?.length
          ? { 'Public Stack': dossier.detectedStack.join(', ') }
          : {}),
        ...(dossier?.siteTitle ? { 'Site Snapshot': dossier.siteTitle } : {}),
        ...(dossier?.linkedinLeadersSearchUrl
          ? { 'LinkedIn Leaders': dossier.linkedinLeadersSearchUrl }
          : {}),
        Attribution: `${utmSource}${utmMedium ? ` (${utmMedium})` : ''} / ${utmCampaign}${utmContent ? ` / ${utmContent}` : ''}${referrerHost ? ` • ref: ${referrerHost}` : ''}`,
        ...(selfReportedSource ? { 'How Found': selfReportedSource } : {}),
        'Speed-to-Lead Email': speedToLeadSent
          ? `Sent T+0 + ${scheduledEmailIds.length} scheduled`
          : 'Set RESEND_API_KEY to automate',
        Message: entry.message.slice(0, 300),
      },
    });

    return NextResponse.json({ success: true, id: entry.id });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
