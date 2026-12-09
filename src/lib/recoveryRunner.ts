import { readStore, writeStore } from '@/lib/store';
import { sendLongTermRecoveryTouch } from '@/lib/email';
import { retryPendingCapiEvents } from '@/lib/metaCapi';

const DAY_MS = 24 * 60 * 60 * 1000;

export interface RecoveryRunResult {
  sentCount: number;
  sent: Array<{ email: string; touch: 'day45' | 'day60'; source: 'audit' | 'advisory' }>;
  capiRetry: { processed: number; succeeded: number; failed: number };
}

// Disabled by default so Track 1 ends cleanly at Email 5 (Day 14: "I won't keep filling up your inbox").
const LONG_TERM_RECOVERY_ENABLED = false;

let inFlightRun: Promise<RecoveryRunResult> | null = null;

export async function runCapiRetrySweep(): Promise<{
  processed: number;
  succeeded: number;
  failed: number;
}> {
  return retryPendingCapiEvents();
}

/**
 * Idempotent runner for Meta CAPI failed-event retries + optional Day 45 & Day 60
 * unbooked ICP lead recovery emails (paused via `LONG_TERM_RECOVERY_ENABLED = false`).
 */
export async function runLongTermLeadRecovery(): Promise<RecoveryRunResult> {
  if (inFlightRun) return inFlightRun;

  inFlightRun = (async () => {
    const capiRetry = await retryPendingCapiEvents();

    if (!LONG_TERM_RECOVERY_ENABLED) {
      return { sentCount: 0, sent: [], capiRetry };
    }

    const store = readStore();
    const now = Date.now();
    const bookedEmails = new Set(
      (store.auditLeads || [])
        .filter((l) =>
          ['booked_call', 'showed', 'closed_won', 'disqualified', 'archived'].includes(l.status)
        )
        .map((l) => l.email.trim().toLowerCase())
    );

    const sentThisRun: RecoveryRunResult['sent'] = [];
    const handledEmails = new Set<string>();
    let mutated = false;

    for (const lead of store.auditLeads || []) {
      const email = lead.email.trim().toLowerCase();
      if (!email || !lead.qualifiedForCapi) continue;
      if (
        !['new', 'contacted'].includes(lead.status) ||
        bookedEmails.has(email) ||
        handledEmails.has(email)
      ) {
        continue;
      }

      const ageDays = (now - new Date(lead.createdAt).getTime()) / DAY_MS;
      if (!Number.isFinite(ageDays) || ageDays < 45) continue;

      const sent = new Set(lead.recoveryTouchesSent || []);
      const nextTouch: 'day45' | 'day60' | null =
        ageDays >= 60 && !sent.has('day60')
          ? 'day60'
          : ageDays >= 45 && !sent.has('day45')
          ? 'day45'
          : null;

      if (!nextTouch) continue;
      handledEmails.add(email);

      const ok = await sendLongTermRecoveryTouch(
        { toEmail: lead.email, name: lead.name, company: lead.company },
        nextTouch
      );
      if (ok) {
        lead.recoveryTouchesSent = [...sent, nextTouch];
        sentThisRun.push({ email, touch: nextTouch, source: 'audit' });
        mutated = true;
      }
    }

    for (const adv of store.advisoryLeads || []) {
      const email = adv.email.trim().toLowerCase();
      if (!email || adv.arr.includes('Under $500K')) continue;
      if (
        !['new', 'contacted'].includes(adv.status) ||
        bookedEmails.has(email) ||
        handledEmails.has(email)
      ) {
        continue;
      }

      const ageDays = (now - new Date(adv.createdAt).getTime()) / DAY_MS;
      if (!Number.isFinite(ageDays) || ageDays < 45) continue;

      const sent = new Set(adv.recoveryTouchesSent || []);
      const nextTouch: 'day45' | 'day60' | null =
        ageDays >= 60 && !sent.has('day60')
          ? 'day60'
          : ageDays >= 45 && !sent.has('day45')
          ? 'day45'
          : null;

      if (!nextTouch) continue;
      handledEmails.add(email);

      const ok = await sendLongTermRecoveryTouch(
        { toEmail: adv.email, name: adv.name, company: adv.company },
        nextTouch
      );
      if (ok) {
        adv.recoveryTouchesSent = [...sent, nextTouch];
        sentThisRun.push({ email, touch: nextTouch, source: 'advisory' });
        mutated = true;
      }
    }

    if (mutated) {
      writeStore(store);
    }

    return {
      sentCount: sentThisRun.length,
      sent: sentThisRun,
      capiRetry,
    };
  })();

  try {
    return await inFlightRun;
  } finally {
    inFlightRun = null;
  }
}
