import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore, generateId } from '@/lib/store';
import { sendMetaCapiEvent } from '@/lib/metaCapi';
import { sendInstantLeadAlert } from '@/lib/notify';
import { signVisitorToken } from '@/lib/ipIntelligence';
import {
  cancelScheduledEmails,
  scheduleBookedCallReminders,
  sendBookedCallSequence,
} from '@/lib/email';

/**
 * Unified, idempotent calendar webhook handler for both Cal.com and Calendly.
 * - Cal.com events: BOOKING_CREATED, BOOKING_CANCELLED, BOOKING_RESCHEDULED
 * - Calendly events: invitee.created, invitee.canceled
 *
 * Automatically matches the booked prospect by normalized email, updates CRM stage,
 * fires a deterministic deduplicated Meta CAPI `Schedule` event (`schedule:{provider}:{bookingId}`),
 * and alerts Slack/Webhook immediately.
 */
export async function POST(request: NextRequest) {
  try {
    // Require shared-secret guard in production when BOOKING_WEBHOOK_SECRET is configured
    const expectedSecret = process.env.BOOKING_WEBHOOK_SECRET?.trim();
    if (!expectedSecret && process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { error: 'BOOKING_WEBHOOK_SECRET is not configured in environment.' },
        { status: 503 }
      );
    }
    if (expectedSecret) {
      const providedSecret =
        request.headers.get('x-webhook-secret')?.trim() ||
        request.nextUrl.searchParams.get('token')?.trim() ||
        '';
      if (providedSecret !== expectedSecret) {
        return NextResponse.json({ error: 'Unauthorized webhook request' }, { status: 401 });
      }
    }

    const raw = await request.json();

    let provider: 'cal' | 'calendly' = 'cal';
    let eventKind: 'created' | 'cancelled' | 'rescheduled' | 'ignored' = 'ignored';
    let providerBookingId = '';
    let attendeeEmail = '';
    let attendeeName = '';
    let startsAt = '';

    // 1. Parse Cal.com webhook shape
    if (typeof raw?.triggerEvent === 'string') {
      provider = 'cal';
      const trigger = raw.triggerEvent.toUpperCase();
      if (trigger === 'BOOKING_CREATED') eventKind = 'created';
      else if (trigger === 'BOOKING_CANCELLED') eventKind = 'cancelled';
      else if (trigger === 'BOOKING_RESCHEDULED') eventKind = 'rescheduled';

      const payload = raw.payload || {};
      providerBookingId = String(payload.uid || payload.bookingId || payload.id || '');
      startsAt = String(payload.startTime || '');
      const firstAttendee = Array.isArray(payload.attendees) ? payload.attendees[0] : null;
      attendeeEmail = String(firstAttendee?.email || payload.responses?.email?.value || '')
        .trim()
        .toLowerCase();
      attendeeName = String(firstAttendee?.name || payload.responses?.name?.value || '').trim();
    }
    // 2. Parse Calendly webhook shape
    else if (typeof raw?.event === 'string') {
      provider = 'calendly';
      const ev = raw.event.toLowerCase();
      if (ev === 'invitee.created') eventKind = 'created';
      else if (ev === 'invitee.canceled') eventKind = 'cancelled';

      const payload = raw.payload || {};
      providerBookingId = String(payload.uri || payload.event || '').split('/').pop() || '';
      attendeeEmail = String(payload.email || '').trim().toLowerCase();
      attendeeName = String(payload.name || '').trim();
      startsAt = String(payload.scheduled_event?.start_time || '');
    }

    if (eventKind === 'ignored' || !attendeeEmail) {
      return NextResponse.json({ received: true, ignored: true });
    }

    const dedupeKey = `${provider}:${eventKind}:${providerBookingId || attendeeEmail}`;
    const store = readStore();
    const processed = store.processedWebhookIds || [];

    if (processed.includes(dedupeKey)) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    // Match existing /audit lead first, AND check matching /advisory leads so pending recovery emails always cancel
    let matchedLead = (store.auditLeads || []).find(
      (l) => l.email.trim().toLowerCase() === attendeeEmail
    );
    const matchingAdvisories = (store.advisoryLeads || []).filter(
      (l) => l.email.trim().toLowerCase() === attendeeEmail
    );
    const matchedAdvisory = matchingAdvisories[0];
    const advisoryScheduledIds = matchingAdvisories.flatMap((l) => l.scheduledEmailIds || []);

    if (!matchedLead && eventKind === 'created') {
      matchedLead = {
        id: generateId('audit_cal'),
        name: attendeeName || matchedAdvisory?.name || attendeeEmail,
        email: attendeeEmail,
        phone: matchedAdvisory?.phone,
        company: matchedAdvisory?.company || 'Direct Calendar Booking',
        role: matchedAdvisory?.role || 'Executive',
        arr: matchedAdvisory?.arr || 'Booked Directly',
        teamSize: '',
        bottleneck: matchedAdvisory?.message || `Booked via ${provider}`,
        crmMaturity: '',
        recommendedTier: matchedAdvisory?.interests?.join(', ') || 'Advisory / RevOps',
        qualifiedForCapi: true,
        capiValue:
          matchedAdvisory?.arr?.startsWith('$2M') ||
          matchedAdvisory?.arr?.startsWith('$5M') ||
          matchedAdvisory?.arr?.startsWith('$10M')
            ? 900
            : 500,
        fbp: matchedAdvisory?.fbp,
        fbc: matchedAdvisory?.fbc,
        clientIp: matchedAdvisory?.clientIp,
        userAgent: matchedAdvisory?.userAgent,
        city: matchedAdvisory?.city,
        region: matchedAdvisory?.region,
        countryCode: matchedAdvisory?.countryCode,
        websiteUrl: matchedAdvisory?.websiteUrl,
        linkedinUrl: matchedAdvisory?.linkedinUrl,
        dossier: matchedAdvisory?.dossier,
        utmSource: matchedAdvisory?.utmSource || provider,
        utmMedium: matchedAdvisory?.utmMedium,
        utmCampaign: matchedAdvisory?.utmCampaign || 'direct_calendar',
        utmContent: matchedAdvisory?.utmContent,
        referrerHost: matchedAdvisory?.referrerHost,
        selfReportedSource: matchedAdvisory?.selfReportedSource,
        capiEventsSent: [],
        scheduledEmailIds: advisoryScheduledIds.length ? advisoryScheduledIds : undefined,
        status: 'booked_call',
        bookedSlot: startsAt,
        bookingProvider: provider,
        providerBookingId,
        createdAt: new Date().toISOString(),
      };
      store.auditLeads = [matchedLead, ...(store.auditLeads || [])];
    }

    if (matchedLead) {
      if (eventKind === 'created') {
        // Unified deterministic event_id matches /audit/confirmed browser event and /api/meta/capi
        const deterministicEventId = providerBookingId
          ? `schedule:${providerBookingId}`
          : `schedule:lead:${matchedLead.id}`;

        const allPendingEmailIds = Array.from(
          new Set([...(matchedLead.scheduledEmailIds || []), ...advisoryScheduledIds])
        );
        const signedBriefUrl = `https://www.scottleese.com/audit/confirmed?lead=${encodeURIComponent(
          signVisitorToken(matchedLead.id)
        )}`;

        const [capiRes, cancelledIds, bookedEmailRes] = await Promise.all([
          sendMetaCapiEvent({
            eventName: 'Schedule',
            eventId: deterministicEventId,
            email: matchedLead.email,
            phone: matchedLead.phone,
            name: matchedLead.name,
            externalId: matchedLead.id,
            company: matchedLead.company,
            role: matchedLead.role,
            arr: matchedLead.arr,
            recommendedTier: matchedLead.recommendedTier,
            value: 1500,
            sourceUrl: 'https://www.scottleese.com/audit/confirmed',
            actionSource: 'website',
            clientIp: matchedLead.clientIp,
            userAgent: matchedLead.userAgent,
            city: matchedLead.city,
            region: matchedLead.region,
            countryCode: matchedLead.countryCode,
            fbp: matchedLead.fbp,
            fbc: matchedLead.fbc,
          }),
          cancelScheduledEmails(allPendingEmailIds),
          sendBookedCallSequence({
            leadId: matchedLead.id,
            toEmail: matchedLead.email,
            name: matchedLead.name,
            company: matchedLead.company,
            startsAt,
            briefUrl: signedBriefUrl,
            bottleneck: matchedLead.primaryBottleneck || matchedLead.bottleneck,
          }),
        ]);

        const badge = capiRes.sent
          ? `Schedule (${provider} Webhook Sent)`
          : `Schedule (${provider} Webhook Logged)`;

        store.auditLeads = (store.auditLeads || []).map((l) =>
          l.id === matchedLead!.id
            ? {
                ...l,
                status: 'booked_call',
                bookedSlot: startsAt || l.bookedSlot,
                bookingProvider: provider,
                providerBookingId,
                scheduledEmailIds: [],
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelledIds])
                ),
                bookedReminderEmailId: bookedEmailRes.reminderEmailId || l.bookedReminderEmailId,
                bookedReminderEmailIds: bookedEmailRes.reminderEmailIds.length
                  ? bookedEmailRes.reminderEmailIds
                  : l.bookedReminderEmailIds,
                capiEventsSent: Array.from(new Set([...(l.capiEventsSent || []), badge])),
              }
            : l
        );

        if (matchingAdvisories.length > 0) {
          store.advisoryLeads = (store.advisoryLeads || []).map((a) =>
            a.email.trim().toLowerCase() === attendeeEmail
              ? {
                  ...a,
                  status: a.status === 'new' ? 'in_pipeline' : a.status,
                  scheduledEmailIds: [],
                  cancelledEmailIds: Array.from(
                    new Set([...(a.cancelledEmailIds || []), ...cancelledIds])
                  ),
                }
              : a
          );
        }

        await sendInstantLeadAlert({
          event: 'calendar_booked',
          headline: `CALL BOOKED (${provider.toUpperCase()}): ${matchedLead.name} — ${matchedLead.company}`,
          fields: {
            Time: startsAt || 'See calendar',
            ARR: matchedLead.arr,
            Email: matchedLead.email,
            'Meta CAPI Schedule': capiRes.sent ? 'Fired automatically' : 'Queued (awaiting token)',
            'Follow-Up Drip':
              cancelledIds.length > 0
                ? `Auto-cancelled ${cancelledIds.length} pending follow-ups`
                : 'Confirmation + reminder queued',
          },
        });
      } else if (eventKind === 'rescheduled') {
        // Cancel stale T-24h / T-3h reminders from previous slot and arm fresh ones without re-firing Schedule ($1,500)
        const staleReminderIds = Array.from(
          new Set([
            ...(matchedLead.bookedReminderEmailIds || []),
            ...(matchedLead.bookedReminderEmailId ? [matchedLead.bookedReminderEmailId] : []),
          ])
        );
        const signedBriefUrl = `https://www.scottleese.com/audit/confirmed?lead=${encodeURIComponent(
          signVisitorToken(matchedLead.id)
        )}`;
        const [cancelledOld, freshReminders] = await Promise.all([
          staleReminderIds.length ? cancelScheduledEmails(staleReminderIds) : Promise.resolve([]),
          startsAt
            ? scheduleBookedCallReminders({
                leadId: matchedLead.id,
                toEmail: matchedLead.email,
                name: matchedLead.name,
                company: matchedLead.company,
                startsAt,
                briefUrl: signedBriefUrl,
                bottleneck: matchedLead.primaryBottleneck || matchedLead.bottleneck,
              })
            : Promise.resolve({ reminderEmailId: undefined, reminderEmailIds: [] }),
        ]);

        store.auditLeads = (store.auditLeads || []).map((l) =>
          l.id === matchedLead!.id
            ? {
                ...l,
                status: 'booked_call',
                bookedSlot: startsAt || l.bookedSlot,
                bookingProvider: provider,
                providerBookingId: providerBookingId || l.providerBookingId,
                bookedReminderEmailId: freshReminders.reminderEmailId,
                bookedReminderEmailIds: freshReminders.reminderEmailIds,
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelledOld])
                ),
              }
            : l
        );

        await sendInstantLeadAlert({
          event: 'calendar_rescheduled',
          headline: `CALL RESCHEDULED (${provider.toUpperCase()}): ${matchedLead.name} — ${matchedLead.company}`,
          fields: {
            'New Time': startsAt || 'See calendar',
            Email: matchedLead.email,
            Reminders:
              freshReminders.reminderEmailIds.length > 0
                ? `Re-armed ${freshReminders.reminderEmailIds.length} reminder(s)`
                : 'Stale reminders cleared',
          },
        });
      } else if (eventKind === 'cancelled') {
        const staleReminderIds = Array.from(
          new Set([
            ...(matchedLead.bookedReminderEmailIds || []),
            ...(matchedLead.bookedReminderEmailId ? [matchedLead.bookedReminderEmailId] : []),
          ])
        );
        const cancelledReminder = staleReminderIds.length
          ? await cancelScheduledEmails(staleReminderIds)
          : [];

        store.auditLeads = (store.auditLeads || []).map((l) =>
          l.id === matchedLead!.id
            ? {
                ...l,
                status: 'cancelled',
                bookedReminderEmailId: undefined,
                bookedReminderEmailIds: [],
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelledReminder])
                ),
              }
            : l
        );

        await sendInstantLeadAlert({
          event: 'calendar_cancelled',
          headline: `BOOKING CANCELLED: ${matchedLead.name} — ${matchedLead.company}`,
          fields: {
            Email: matchedLead.email,
            Action: 'Open /admin Pipeline to send 1-click rebooking recovery note',
          },
        });
      }
    }

    store.processedWebhookIds = [dedupeKey, ...processed].slice(0, 500);
    writeStore(store);

    return NextResponse.json({ received: true, provider, eventKind });
  } catch {
    return NextResponse.json({ error: 'Webhook processing error' }, { status: 500 });
  }
}
