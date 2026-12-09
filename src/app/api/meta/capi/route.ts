import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore } from '@/lib/store';
import { sendMetaCapiEvent } from '@/lib/metaCapi';
import { sendInstantLeadAlert } from '@/lib/notify';
import { cancelScheduledEmails } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, leadId } = body;
    const store = readStore();

    const auditLead = (store.auditLeads || []).find((l) => l.id === leadId);
    const advisoryLead = !auditLead
      ? (store.advisoryLeads || []).find((l) => l.id === leadId)
      : undefined;

    if (!auditLead && !advisoryLead) {
      return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
    }

    const isAudit = Boolean(auditLead);
    const lead = auditLead
      ? {
          id: auditLead.id,
          email: auditLead.email,
          phone: auditLead.phone,
          name: auditLead.name,
          company: auditLead.company,
          role: auditLead.role,
          arr: auditLead.arr,
          recommendedTier: auditLead.recommendedTier,
          bottleneck: auditLead.bottleneck,
          clientIp: auditLead.clientIp,
          userAgent: auditLead.userAgent,
          city: auditLead.city,
          region: auditLead.region,
          countryCode: auditLead.countryCode,
          fbp: auditLead.fbp,
          fbc: auditLead.fbc,
          providerBookingId: auditLead.providerBookingId,
          scheduledEmailIds: auditLead.scheduledEmailIds,
          bookedReminderEmailId: auditLead.bookedReminderEmailId,
          bookedReminderEmailIds: auditLead.bookedReminderEmailIds,
        }
      : {
          id: advisoryLead!.id,
          email: advisoryLead!.email,
          phone: advisoryLead!.phone,
          name: advisoryLead!.name,
          company: advisoryLead!.company,
          role: advisoryLead!.role,
          arr: advisoryLead!.arr,
          recommendedTier: advisoryLead!.interests?.join(', ') || 'Advisory / RevOps',
          bottleneck: advisoryLead!.message || 'Advisory Inquiry',
          clientIp: advisoryLead!.clientIp,
          userAgent: advisoryLead!.userAgent,
          city: advisoryLead!.city,
          region: advisoryLead!.region,
          countryCode: advisoryLead!.countryCode,
          fbp: advisoryLead!.fbp,
          fbc: advisoryLead!.fbc,
          providerBookingId: undefined,
          scheduledEmailIds: advisoryLead!.scheduledEmailIds,
          bookedReminderEmailId: advisoryLead!.bookedReminderEmailId,
          bookedReminderEmailIds: advisoryLead!.bookedReminderEmailIds,
        };

    const allReminderIds = Array.from(
      new Set([
        ...(lead.bookedReminderEmailIds || []),
        ...(lead.bookedReminderEmailId ? [lead.bookedReminderEmailId] : []),
      ])
    );

    // 1. Fire `Schedule` CAPI event (unified deterministic event_id matches /audit/confirmed and /api/webhooks/booking)
    if (action === 'book_call') {
      const bookingEventId = String(
        body.eventId ||
          (lead.providerBookingId
            ? `schedule:${lead.providerBookingId}`
            : `schedule:lead:${lead.id}`)
      );
      const bookedSlot = String(body.bookedSlot || 'Strategy Review Requested').trim();

      const [capiRes, cancelledIds] = await Promise.all([
        sendMetaCapiEvent({
          eventName: 'Schedule',
          eventId: bookingEventId,
          email: lead.email,
          phone: lead.phone,
          name: lead.name,
          externalId: lead.id,
          company: lead.company,
          role: lead.role,
          arr: lead.arr,
          recommendedTier: lead.recommendedTier,
          value: 1500,
          sourceUrl: isAudit
            ? 'https://www.scottleese.com/audit/confirmed'
            : 'https://www.scottleese.com/advisory',
          actionSource: body.fromAdmin ? 'system_generated' : 'website',
          clientIp: lead.clientIp,
          userAgent: lead.userAgent,
          city: lead.city,
          region: lead.region,
          countryCode: lead.countryCode,
          fbp: lead.fbp,
          fbc: lead.fbc,
        }),
        cancelScheduledEmails(lead.scheduledEmailIds),
      ]);

      const badge = capiRes.sent ? 'Schedule ($1,500 Sent)' : 'Schedule ($1,500 Logged)';
      if (isAudit) {
        store.auditLeads = (store.auditLeads || []).map((l) =>
          l.id === lead.id
            ? {
                ...l,
                status: 'booked_call',
                bookedSlot,
                scheduledEmailIds: [],
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelledIds])
                ),
                capiEventsSent: Array.from(new Set([...(l.capiEventsSent || []), badge])),
              }
            : l
        );
      } else {
        store.advisoryLeads = (store.advisoryLeads || []).map((l) =>
          l.id === lead.id
            ? {
                ...l,
                status: 'booked_call',
                bookedSlot,
                scheduledEmailIds: [],
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelledIds])
                ),
                capiEventsSent: Array.from(new Set([...(l.capiEventsSent || []), badge])),
              }
            : l
        );
      }
      writeStore(store);

      if (!body.fromAdmin) {
        await sendInstantLeadAlert({
          event: 'strategy_call_booked',
          headline: `STRATEGY CALL REQUESTED: ${lead.name} — ${lead.company} (${lead.arr})`,
          fields: {
            Window: bookedSlot,
            Tier: lead.recommendedTier,
            Email: lead.email,
            Phone: lead.phone || 'Not provided',
            Bottleneck: lead.bottleneck,
          },
        });
      }

      return NextResponse.json({ success: true, capi: capiRes, store });
    }

    // 1b. Fire `ShowedCall` offline CAPI conversion when a prospect attends their strategy call
    if (action === 'mark_showed') {
      const showedEventId = `showed:${lead.id}`;
      const [capiRes, cancelledIds] = await Promise.all([
        sendMetaCapiEvent({
          eventName: 'ShowedCall',
          eventId: showedEventId,
          email: lead.email,
          phone: lead.phone,
          name: lead.name,
          externalId: lead.id,
          company: lead.company,
          role: lead.role,
          arr: lead.arr,
          recommendedTier: lead.recommendedTier,
          value: 3500,
          sourceUrl: isAudit
            ? 'https://www.scottleese.com/audit/confirmed'
            : 'https://www.scottleese.com/advisory',
          actionSource: 'system_generated',
          clientIp: lead.clientIp,
          userAgent: lead.userAgent,
          city: lead.city,
          region: lead.region,
          countryCode: lead.countryCode,
          fbp: lead.fbp,
          fbc: lead.fbc,
        }),
        cancelScheduledEmails([...(lead.scheduledEmailIds || []), ...allReminderIds]),
      ]);

      const badge = capiRes.sent ? 'ShowedCall ($3,500 Sent)' : 'ShowedCall ($3,500 Logged)';
      if (isAudit) {
        store.auditLeads = (store.auditLeads || []).map((l) =>
          l.id === lead.id
            ? {
                ...l,
                status: 'showed',
                scheduledEmailIds: [],
                bookedReminderEmailId: undefined,
                bookedReminderEmailIds: [],
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelledIds])
                ),
                capiEventsSent: Array.from(new Set([...(l.capiEventsSent || []), badge])),
              }
            : l
        );
      } else {
        store.advisoryLeads = (store.advisoryLeads || []).map((l) =>
          l.id === lead.id
            ? {
                ...l,
                status: 'showed',
                scheduledEmailIds: [],
                bookedReminderEmailId: undefined,
                bookedReminderEmailIds: [],
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelledIds])
                ),
                capiEventsSent: Array.from(new Set([...(l.capiEventsSent || []), badge])),
              }
            : l
        );
      }
      writeStore(store);

      return NextResponse.json({ success: true, capi: capiRes, store });
    }

    // 2. Fire `Purchase` CRM Offline CAPI conversion (real closed-won retainer value: $9K / $15K / $60K)
    if (action === 'close_deal') {
      const contractValue = Number(body.contractValue || 15000);
      const first30DayCash =
        Number(body.first30DayCash) ||
        (contractValue >= 50000 ? 10000 : contractValue >= 15000 ? 5000 : 3000);
      const tierLabel = String(body.tierLabel || lead.recommendedTier);
      const dealEventId = `deal_${lead.id}_${contractValue}`;

      const [capiRes, cancelledIds] = await Promise.all([
        sendMetaCapiEvent({
          eventName: 'Purchase',
          eventId: dealEventId,
          email: lead.email,
          phone: lead.phone,
          name: lead.name,
          externalId: lead.id,
          company: lead.company,
          role: lead.role,
          arr: lead.arr,
          recommendedTier: tierLabel,
          value: contractValue,
          sourceUrl: 'https://www.scottleese.com/advisory',
          actionSource: 'system_generated',
          clientIp: lead.clientIp,
          userAgent: lead.userAgent,
          city: lead.city,
          region: lead.region,
          countryCode: lead.countryCode,
          fbp: lead.fbp,
          fbc: lead.fbc,
        }),
        cancelScheduledEmails([...(lead.scheduledEmailIds || []), ...allReminderIds]),
      ]);

      const badge = capiRes.sent
        ? `Purchase ($${contractValue.toLocaleString()} Sent)`
        : `Purchase ($${contractValue.toLocaleString()} Logged)`;

      if (isAudit) {
        store.auditLeads = (store.auditLeads || []).map((l) =>
          l.id === lead.id
            ? {
                ...l,
                status: 'closed_won',
                closedValue: contractValue,
                first30DayCash,
                scheduledEmailIds: [],
                bookedReminderEmailId: undefined,
                bookedReminderEmailIds: [],
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelledIds])
                ),
                capiEventsSent: Array.from(new Set([...(l.capiEventsSent || []), badge])),
              }
            : l
        );
      } else {
        store.advisoryLeads = (store.advisoryLeads || []).map((l) =>
          l.id === lead.id
            ? {
                ...l,
                status: 'closed_won',
                closedValue: contractValue,
                first30DayCash,
                scheduledEmailIds: [],
                bookedReminderEmailId: undefined,
                bookedReminderEmailIds: [],
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelledIds])
                ),
                capiEventsSent: Array.from(new Set([...(l.capiEventsSent || []), badge])),
              }
            : l
        );
      }
      writeStore(store);

      return NextResponse.json({ success: true, capi: capiRes, store });
    }

    return NextResponse.json({ error: 'Unknown CAPI action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Failed to process CAPI event' }, { status: 500 });
  }
}
