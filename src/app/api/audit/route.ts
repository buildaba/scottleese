import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore, generateId } from '@/lib/store';
import { sendMetaCapiEvent } from '@/lib/metaCapi';
import { sendInstantLeadAlert } from '@/lib/notify';
import { attachSessionToLead, getCachedIpOrg, setCachedIpOrg } from '@/lib/analyticsDb';
import {
  extractClientIp,
  resolveIpIntelligence,
  signVisitorToken,
} from '@/lib/ipIntelligence';
import { buildLeadDossier } from '@/lib/leadDossier';
import {
  sendAndScheduleQualifiedSequence,
  sendAndScheduleNurtureSequence,
  type SequenceResult,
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

    // Invisible bot honeypot: silently accept without saving or firing any Meta CAPI events
    if (String(body.website_url || '').trim().length > 0) {
      return NextResponse.json({
        success: true,
        qualifiedForCalendar: false,
        isJobSeeker: false,
        isEarlyStage: true,
      });
    }

    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const phone = String(body.phone || '').trim();
    const company = String(body.company || '').trim();
    const rawWebsite = String(body.companyWebsite || '').trim();
    const websiteUrl = rawWebsite
      ? /^https?:\/\//i.test(rawWebsite)
        ? rawWebsite
        : `https://${rawWebsite}`
      : '';
    const rawLinkedin = String(body.linkedinUrl || '').trim();
    const linkedinUrl = rawLinkedin
      ? /^https?:\/\//i.test(rawLinkedin)
        ? rawLinkedin
        : rawLinkedin.toLowerCase().includes('linkedin.com')
        ? `https://${rawLinkedin}`
        : `https://www.linkedin.com/in/${rawLinkedin.replace(/^@/, '')}`
      : '';
    const role = String(body.role || 'Founder / CEO').trim();
    const arr = String(body.arr || '$500K – $2M ARR').trim();
    const primaryBottleneck = String(body.primaryBottleneck || '').trim();
    const notes = String(body.notes || body.bottleneck || '').trim();
    const sourceFunnel = String(body.sourceFunnel || '/audit').trim();
    const diagnosticScore =
      typeof body.diagnosticScore === 'number' && Number.isFinite(body.diagnosticScore)
        ? Math.max(0, Math.min(100, Math.round(body.diagnosticScore)))
        : undefined;
    const rawPillars = body.diagnosticPillars;
    const diagnosticPillars =
      rawPillars &&
      typeof rawPillars === 'object' &&
      typeof rawPillars.playbooks === 'number' &&
      typeof rawPillars.revops === 'number' &&
      typeof rawPillars.hiring === 'number'
        ? {
            playbooks: Math.max(0, Math.min(100, Math.round(rawPillars.playbooks))),
            revops: Math.max(0, Math.min(100, Math.round(rawPillars.revops))),
            hiring: Math.max(0, Math.min(100, Math.round(rawPillars.hiring))),
          }
        : undefined;
    const diagnosticFixes = Array.isArray(body.diagnosticFixes)
      ? body.diagnosticFixes
          .map((item: unknown) => String(item || '').trim())
          .filter(Boolean)
          .slice(0, 3)
      : undefined;
    const eventId = String(body.eventId || generateId('evt_lead')).trim();
    const sourcePageUrl = 'https://www.scottleese.com/audit';

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Name and work email are required.' },
        { status: 400 }
      );
    }

    // Prefer last-touch paid UTMs/fbc for accurate ad attribution while preserving first-touch context
    const firstTouch = parseAttrCookie(request.cookies.get('slc_attr_first')?.value);
    const lastTouch = parseAttrCookie(request.cookies.get('slc_attr_last')?.value);

    const utmSource = String(
      lastTouch.utm_source || body.utmSource || firstTouch.utm_source || 'direct'
    ).trim();
    const utmMedium = String(
      lastTouch.utm_medium || firstTouch.utm_medium || ''
    ).trim();
    const utmCampaign = String(
      lastTouch.utm_campaign || body.utmCampaign || firstTouch.utm_campaign || 'organic'
    ).trim();
    const utmContent = String(
      lastTouch.utm_content || firstTouch.utm_content || ''
    ).trim();
    const referrerHost = String(
      lastTouch.referrerHost || firstTouch.referrerHost || ''
    ).trim() || undefined;
    const selfReportedSource = String(body.selfReportedSource || '').trim() || undefined;
    const firstTouchSource = String(firstTouch.utm_source || '').trim() || undefined;
    const firstTouchCampaign = String(firstTouch.utm_campaign || '').trim() || undefined;
    const firstLandingPath = String(firstTouch.landingPath || sourceFunnel || '/audit');

    const clientIp = extractClientIp(request.headers) || undefined;
    const userAgent = request.headers.get('user-agent') || undefined;
    // Never fabricate _fbp; only pass genuine Meta Pixel _fbp cookie when present
    const fbp = request.cookies.get('_fbp')?.value || body.fbp || undefined;
    // Prefer server-captured HttpOnly slc_fbc and last-touch fbc over stale first-touch
    const fbc =
      request.cookies.get('slc_fbc')?.value ||
      lastTouch.fbc ||
      request.cookies.get('_fbc')?.value ||
      body.fbc ||
      firstTouch.fbc ||
      undefined;

    const isJobSeeker =
      role.toLowerCase().includes('looking for') || role.toLowerCase().includes('candidate');
    const isEarlyStage = arr.includes('Under $500K') || arr.includes('$0 – $500K');
    const qualifiedForCalendar = !isJobSeeker && !isEarlyStage;

    // Exact ARR tier matching (avoid "$500K – $2M ARR".includes("$2M") misclassification)
    const isHighArrTier =
      arr.startsWith('$2M') || arr.startsWith('$10M') || arr.startsWith('$5M');
    const requestedScope = String(body.recommendedTier || '').trim();
    const recommendedTier = requestedScope
      ? requestedScope
      : isHighArrTier
      ? 'Complete ($10K/mo)'
      : 'Advisory / RevOps ($3K–$5K/mo)';

    // Calibrated expected funnel values (prevents Meta ROAS over-inflation vs real $9K/$15K/$60K Purchases)
    const capiValue =
      recommendedTier.includes('$10K') || isHighArrTier
        ? 900
        : 500;

    const leadId = generateId('audit');
    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim().slice(0, 80) : undefined;
    const capiEventsSent: string[] = [];

    // Stitch prior anonymous pageviews & diagnostic steps in this session to this lead
    if (sessionId) {
      attachSessionToLead(sessionId, leadId);
    }

    // Resolve IP geo (0ms via Cloudflare headers / cache) + public site executive dossier in parallel
    const [ipIntelRes, dossierRes] = await Promise.allSettled([
      resolveIpIntelligence(clientIp || '', request.headers, {
        read: getCachedIpOrg,
        write: setCachedIpOrg,
      }),
      qualifiedForCalendar
        ? buildLeadDossier({
            company: company || 'Your Team',
            websiteUrl,
            email,
            role,
            arr,
            primaryBottleneck,
            notes,
          })
        : Promise.resolve(undefined),
    ]);
    const ipIntel = ipIntelRes.status === 'fulfilled' ? ipIntelRes.value : null;
    const dossier = dossierRes.status === 'fulfilled' ? dossierRes.value : undefined;

    // Run CAPI events + Track 1 Resend 5-email scheduled sequence in parallel
    let speedToLeadEmailSent = false;
    let scheduledEmailIds: string[] = [];
    const store = readStore();

    if (qualifiedForCalendar) {
      const baseCapi = {
        email,
        phone,
        name,
        externalId: leadId,
        company,
        role,
        arr,
        recommendedTier,
        sourceUrl: sourcePageUrl,
        actionSource: 'website' as const,
        clientIp,
        userAgent,
        city: ipIntel?.city,
        region: ipIntel?.region,
        countryCode: ipIntel?.countryCode,
        fbp,
        fbc,
      };

      const tasks: [
        Promise<{ sent: boolean; eventId: string }>,
        Promise<{ sent: boolean; eventId: string }>,
        Promise<{ sent: boolean; eventId: string } | null>,
        Promise<SequenceResult>
      ] = [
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
          value: capiValue,
        }),
        sourceFunnel === '/diagnostic'
          ? sendMetaCapiEvent({
              ...baseCapi,
              eventName: 'DiagnosticComplete',
              eventId: `diag_${leadId}`,
              value: 250,
            })
          : Promise.resolve(null),
        sendAndScheduleQualifiedSequence({
          leadId,
          toEmail: email,
          name,
          company: company || 'your team',
          websiteUrl,
          primaryBottleneck,
          diagnosticScore,
          diagnosticPillars,
          diagnosticFixes,
          notes,
          arr,
          // Delay Email 1.1 by +12m on /audit so prospects actively booking on the inline Cal.com embed never receive an "if you closed the page" email
          delayFirstTouchMs: sourceFunnel === '/audit' ? 12 * 60 * 1000 : undefined,
        }),
      ];

      const [leadRes, qualRes, diagRes, emailRes] = await Promise.allSettled(tasks);

      const leadSent = leadRes.status === 'fulfilled' && leadRes.value.sent;
      capiEventsSent.push(leadSent ? 'Lead (Sent)' : 'Lead (Queued)');

      const qualSent = qualRes.status === 'fulfilled' && qualRes.value.sent;
      capiEventsSent.push(
        qualSent ? `QualifiedLead ($${capiValue})` : `QualifiedLead ($${capiValue} Ready)`
      );

      if (sourceFunnel === '/diagnostic' && diagRes.status === 'fulfilled' && diagRes.value) {
        capiEventsSent.push(
          diagRes.value.sent ? 'DiagnosticComplete (Sent)' : 'DiagnosticComplete (Queued)'
        );
      }

      if (emailRes.status === 'fulfilled') {
        speedToLeadEmailSent = emailRes.value.immediateSent;
        scheduledEmailIds = emailRes.value.scheduledEmailIds;
      }
    } else if (isEarlyStage && !isJobSeeker) {
      // Track <$500K volume cleanly under EarlyStageLead and trigger Track 3 checklist + 18-day nurture
      const normalizedEmail = email.toLowerCase();
      const alreadySub = store.subscribers.some(
        (s) => s.email.toLowerCase() === normalizedEmail
      );

      const [earlyCapiRes, nurtureRes] = await Promise.allSettled([
        sendMetaCapiEvent({
          eventName: 'EarlyStageLead',
          eventId: `early_${leadId}`,
          email,
          phone,
          name,
          externalId: leadId,
          company,
          role,
          arr,
          recommendedTier: 'Self-Serve (Books / Essays)',
          value: 0,
          sourceUrl: sourcePageUrl,
          actionSource: 'website',
          clientIp,
          userAgent,
          city: ipIntel?.city,
          region: ipIntel?.region,
          countryCode: ipIntel?.countryCode,
          fbp,
          fbc,
        }),
        sendAndScheduleNurtureSequence(normalizedEmail, 'early_stage_checklist', !alreadySub, {
          leadId,
          name,
          company,
          diagnosticScore,
          diagnosticPillars,
          diagnosticFixes,
        }),
      ]);

      const earlySent = earlyCapiRes.status === 'fulfilled' && earlyCapiRes.value.sent;
      capiEventsSent.push(earlySent ? 'EarlyStageLead (Sent)' : 'EarlyStageLead (Logged)');

      if (nurtureRes.status === 'fulfilled') {
        speedToLeadEmailSent = nurtureRes.value.immediateSent;
        scheduledEmailIds = nurtureRes.value.scheduledEmailIds;
      }

      if (!alreadySub) {
        store.subscribers.unshift({
          id: generateId('sub'),
          email: normalizedEmail,
          source: `early_stage_${sourceFunnel.replace('/', '') || 'audit'}`,
          scheduledEmailIds,
          createdAt: new Date().toISOString(),
        });
      }
    }

    const newAudit = {
      id: leadId,
      name,
      email,
      phone,
      company: company || 'Not provided',
      websiteUrl: websiteUrl || undefined,
      linkedinUrl: linkedinUrl || undefined,
      role,
      arr,
      teamSize: '',
      primaryBottleneck: primaryBottleneck || undefined,
      bottleneck: notes || primaryBottleneck || 'General GTM / RevOps inquiry',
      crmMaturity: '',
      sourceFunnel,
      diagnosticScore,
      diagnosticPillars,
      diagnosticFixes,
      recommendedTier,
      qualifiedForCapi: qualifiedForCalendar,
      capiValue: qualifiedForCalendar ? capiValue : 0,
      eventId,
      fbp,
      fbc,
      sessionId,
      clientIp,
      userAgent,
      city: ipIntel?.city || undefined,
      region: ipIntel?.region || undefined,
      countryCode: ipIntel?.countryCode || undefined,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      referrerHost,
      selfReportedSource,
      firstTouchSource,
      firstTouchCampaign,
      firstLandingPath,
      capiEventsSent,
      speedToLeadEmailSent,
      scheduledEmailIds: scheduledEmailIds.length ? scheduledEmailIds : undefined,
      dossier,
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };

    store.auditLeads = [newAudit, ...(store.auditLeads || [])];

    writeStore(store);

    const briefToken = qualifiedForCalendar ? signVisitorToken(leadId) : undefined;

    await sendInstantLeadAlert({
      event: qualifiedForCalendar ? 'qualified_founder_lead' : 'audit_lead',
      headline: qualifiedForCalendar
        ? `QUALIFIED FOUNDER (${sourceFunnel}${typeof diagnosticScore === 'number' ? ` ${diagnosticScore}/100` : ''}): ${name} — ${company} (${arr})`
        : `New ${sourceFunnel} Lead: ${name} — ${company} (${arr})`,
      fields: {
        Funnel: sourceFunnel,
        ...(typeof diagnosticScore === 'number' ? { 'GTM Score': `${diagnosticScore}/100` } : {}),
        Role: role,
        ARR: arr,
        'Primary Bottleneck': primaryBottleneck || 'Not specified',
        Website: websiteUrl || dossier?.domain || 'Not provided',
        ...(linkedinUrl ? { LinkedIn: linkedinUrl } : {}),
        ...(dossier?.siteTitle ? { 'Site Snapshot': dossier.siteTitle } : {}),
        ...(dossier?.detectedStack?.length
          ? { 'Public Stack': dossier.detectedStack.join(', ') }
          : {}),
        ...(dossier?.hasCareersSignal ? { 'Hiring Signal': 'Active careers / ATS link detected on site' } : {}),
        ...(dossier?.hypotheses?.[0] ? { 'Call Hypothesis': dossier.hypotheses[0] } : {}),
        ...(dossier?.linkedinLeadersSearchUrl
          ? { 'LinkedIn Leaders': dossier.linkedinLeadersSearchUrl }
          : {}),
        Note: notes || 'None',
        Email: email,
        Phone: phone || 'Not provided',
        Attribution: `${utmSource}${utmMedium ? ` (${utmMedium})` : ''} / ${utmCampaign}${utmContent ? ` / ${utmContent}` : ''}${referrerHost ? ` • ref: ${referrerHost}` : ''}`,
        ...(selfReportedSource ? { 'How Found': selfReportedSource } : {}),
        'Email Sequence': speedToLeadEmailSent
          ? sourceFunnel === '/audit'
            ? `Armed (+12m if unbooked, ${scheduledEmailIds.length} scheduled total)`
            : `Sent T+0 + ${scheduledEmailIds.length} scheduled`
          : 'Set RESEND_API_KEY to automate',
      },
    });

    return NextResponse.json({
      success: true,
      audit: newAudit,
      briefToken,
      qualifiedForCalendar,
      isJobSeeker,
      isEarlyStage,
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to submit right now. Please try again.' },
      { status: 500 }
    );
  }
}
