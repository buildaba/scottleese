import { NextRequest, NextResponse } from 'next/server';
import { readStore, writeStore } from '@/lib/store';
import { getLeadAlertRecipients, sendInstantLeadAlert } from '@/lib/notify';
import { cancelScheduledEmails } from '@/lib/email';
import { SESSION_COOKIE_NAME, parseAdminSessionToken } from '@/lib/adminAuth';
import { getCapiLedgerStats, isSqliteAnalyticsActive } from '@/lib/analyticsDb';
import { clearIpIntelMemCache } from '@/lib/ipIntelligence';

export async function GET(request: NextRequest) {
  try {
    const store = readStore();
    const session = await parseAdminSessionToken(
      request.cookies.get(SESSION_COOKIE_NAME)?.value
    );
    const sqlite = isSqliteAnalyticsActive();
    const fs = store.funnelSettings;
    return NextResponse.json({
      ...store,
      funnelSettings: {
        vslEmbedUrl: fs?.vslEmbedUrl || process.env.NEXT_PUBLIC_VSL_EMBED_URL?.trim() || '',
        confirmedVideoUrl: fs?.confirmedVideoUrl || '',
        bookingEmbedUrl: fs?.bookingEmbedUrl || process.env.NEXT_PUBLIC_BOOKING_URL?.trim() || '',
        leadWebhookUrl: fs?.leadWebhookUrl || process.env.LEAD_WEBHOOK_URL?.trim() || '',
        clarityProjectId: fs?.clarityProjectId || process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim() || '',
        ipinfoToken: fs?.ipinfoToken || '',
        rb2bKey: fs?.rb2bKey || process.env.NEXT_PUBLIC_RB2B_KEY?.trim() || '',
        warmlyClientId: fs?.warmlyClientId || process.env.NEXT_PUBLIC_WARMLY_CLIENT_ID?.trim() || '',
        monthlyAdSpend: Number(fs?.monthlyAdSpend || 0),
      },
      currentAdminEmail: session?.email || null,
      systemHealth: {
        sqliteActive: sqlite.active,
        resendConfigured: Boolean(process.env.RESEND_API_KEY?.trim()),
        alertRecipients: getLeadAlertRecipients(),
        bookingUrlConfigured: Boolean(
          fs?.bookingEmbedUrl?.trim() || process.env.NEXT_PUBLIC_BOOKING_URL?.trim()
        ),
        bookingWebhookSecretConfigured: Boolean(process.env.BOOKING_WEBHOOK_SECRET?.trim()),
        cronSecretConfigured: Boolean(process.env.CRON_SECRET?.trim()),
        webhookConfigured: Boolean(
          fs?.leadWebhookUrl?.trim() || process.env.LEAD_WEBHOOK_URL?.trim()
        ),
        ipinfoConfigured: Boolean(
          process.env.IPINFO_TOKEN?.trim() || fs?.ipinfoToken?.trim()
        ),
        rdapFallbackActive: true,
        clarityConfigured: Boolean(
          fs?.clarityProjectId?.trim() || process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID?.trim()
        ),
        rb2bConfigured: Boolean(
          fs?.rb2bKey?.trim() || process.env.NEXT_PUBLIC_RB2B_KEY?.trim()
        ),
        warmlyConfigured: Boolean(
          fs?.warmlyClientId?.trim() || process.env.NEXT_PUBLIC_WARMLY_CLIENT_ID?.trim()
        ),
        metaTestEventCodeSet: Boolean(process.env.META_TEST_EVENT_CODE?.trim()),
        capiLedger: getCapiLedgerStats(),
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to load store' }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { collection, id, status } = body;
    const store = readStore();

    if (collection === 'advisoryLeads') {
      store.advisoryLeads = store.advisoryLeads.map((item) =>
        item.id === id ? { ...item, status } : item
      );
    } else if (collection === 'talentEmployers') {
      store.talentEmployers = store.talentEmployers.map((item) =>
        item.id === id ? { ...item, status } : item
      );
    } else if (collection === 'talentCandidates') {
      store.talentCandidates = store.talentCandidates.map((item) =>
        item.id === id ? { ...item, status } : item
      );
    } else if (collection === 'speakingLeads') {
      store.speakingLeads = store.speakingLeads.map((item) =>
        item.id === id ? { ...item, status } : item
      );
    } else if (collection === 'mediaLeads') {
      store.mediaLeads = store.mediaLeads.map((item) =>
        item.id === id ? { ...item, status } : item
      );
    } else if (collection === 'podcastLeads') {
      store.podcastLeads = store.podcastLeads.map((item) =>
        item.id === id ? { ...item, status } : item
      );
    } else if (collection === 'investLeads') {
      store.investLeads = (store.investLeads || []).map((item) =>
        item.id === id ? { ...item, status } : item
      );
    } else if (collection === 'auditLeads') {
      store.auditLeads = (store.auditLeads || []).map((item) =>
        item.id === id ? { ...item, status } : item
      );
    } else {
      return NextResponse.json({ error: 'Unknown collection' }, { status: 400 });
    }

    writeStore(store);
    return NextResponse.json({ success: true, store });
  } catch {
    return NextResponse.json({ error: 'Failed to update status' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;
    const store = readStore();

    if (action === 'update_funnel_settings') {
      const existingIpinfo = store.funnelSettings?.ipinfoToken || '';
      const nextIpinfo =
        typeof body.ipinfoToken === 'string' ? body.ipinfoToken.trim() : existingIpinfo;
      const rawRb2b = String(body.rb2bKey || '').trim();
      const rawWarmly = String(body.warmlyClientId || '').trim();
      const cleanRb2b = /^[a-zA-Z0-9_-]{6,32}$/.test(rawRb2b) ? rawRb2b : '';
      const cleanWarmly = /^[a-zA-Z0-9_-]{6,64}$/.test(rawWarmly) ? rawWarmly : '';
      store.funnelSettings = {
        vslEmbedUrl: String(body.vslEmbedUrl || '').trim(),
        confirmedVideoUrl: String(body.confirmedVideoUrl || '').trim(),
        bookingEmbedUrl: String(body.bookingEmbedUrl || '').trim(),
        leadWebhookUrl: String(body.leadWebhookUrl || '').trim(),
        clarityProjectId: String(body.clarityProjectId || '').trim(),
        ipinfoToken: nextIpinfo,
        rb2bKey: cleanRb2b,
        warmlyClientId: cleanWarmly,
        excludedIpHashes: store.funnelSettings?.excludedIpHashes || [],
        monthlyAdSpend: Math.max(0, Number(body.monthlyAdSpend || 0) || 0),
      };
      writeStore(store);
      if (nextIpinfo !== existingIpinfo) {
        clearIpIntelMemCache();
      }
      return NextResponse.json({ success: true, store });
    }

    if (action === 'cancel_audit_sequence' || action === 'cancel_lead_sequence') {
      const leadId = String(body.leadId || '').trim();
      const auditLead = (store.auditLeads || []).find((l) => l.id === leadId);
      const advisoryLead = !auditLead
        ? (store.advisoryLeads || []).find((l) => l.id === leadId)
        : undefined;

      if (!auditLead && !advisoryLead) {
        return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
      }

      const target = auditLead || advisoryLead!;
      const idsToCancel = Array.from(
        new Set([
          ...(target.scheduledEmailIds || []),
          ...(target.bookedReminderEmailIds || []),
          ...(target.bookedReminderEmailId ? [target.bookedReminderEmailId] : []),
        ])
      );
      const cancelled = await cancelScheduledEmails(idsToCancel);

      if (auditLead) {
        store.auditLeads = (store.auditLeads || []).map((l) =>
          l.id === leadId
            ? {
                ...l,
                scheduledEmailIds: [],
                bookedReminderEmailId: undefined,
                bookedReminderEmailIds: [],
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelled])
                ),
              }
            : l
        );
      } else {
        store.advisoryLeads = (store.advisoryLeads || []).map((l) =>
          l.id === leadId
            ? {
                ...l,
                scheduledEmailIds: [],
                bookedReminderEmailId: undefined,
                bookedReminderEmailIds: [],
                cancelledEmailIds: Array.from(
                  new Set([...(l.cancelledEmailIds || []), ...cancelled])
                ),
              }
            : l
        );
      }
      writeStore(store);
      return NextResponse.json({ success: true, cancelledCount: cancelled.length, store });
    }

    if (action === 'test_lead_webhook') {
      const ok = await sendInstantLeadAlert({
        event: 'test_ping',
        headline: 'Test Alert — scottleese.com Funnel Connected',
        fields: {
          Status: 'Live instant lead alerts active',
          Recipients: getLeadAlertRecipients().join(', ') || 'None',
          Source: 'Admin Funnel Settings',
        },
      });
      return NextResponse.json({ success: ok });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Failed to process request' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const collection = searchParams.get('collection');
    const id = searchParams.get('id');
    const store = readStore();

    if (collection === 'customArticles') {
      store.customArticles = store.customArticles.filter((a) => a.slug !== id);
    } else if (collection === 'advisoryLeads') {
      store.advisoryLeads = store.advisoryLeads.filter((a) => a.id !== id);
    } else if (collection === 'talentEmployers') {
      store.talentEmployers = store.talentEmployers.filter((a) => a.id !== id);
    } else if (collection === 'talentCandidates') {
      store.talentCandidates = store.talentCandidates.filter((a) => a.id !== id);
    } else if (collection === 'speakingLeads') {
      store.speakingLeads = store.speakingLeads.filter((a) => a.id !== id);
    } else if (collection === 'mediaLeads') {
      store.mediaLeads = store.mediaLeads.filter((a) => a.id !== id);
    } else if (collection === 'podcastLeads') {
      store.podcastLeads = store.podcastLeads.filter((a) => a.id !== id);
    } else if (collection === 'investLeads') {
      store.investLeads = (store.investLeads || []).filter((a) => a.id !== id);
    } else if (collection === 'subscribers') {
      store.subscribers = store.subscribers.filter((a) => a.id !== id);
    } else if (collection === 'auditLeads') {
      store.auditLeads = (store.auditLeads || []).filter((a) => a.id !== id);
    }

    writeStore(store);
    return NextResponse.json({ success: true, store });
  } catch {
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
  }
}
