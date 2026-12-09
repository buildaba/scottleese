import { getCachedFunnelSettings } from './store';
import { appendVisitorTokenToUrl } from './ipIntelligence';

function tagEmailLinks(text: string, leadId?: string): string {
  if (!leadId) return text;
  return text.replace(/https:\/\/(?:www\.)?scottleese\.com[^\s)"']*/g, (matched) =>
    appendVisitorTokenToUrl(matched, leadId)
  );
}

export interface DiagnosticPillarScores {
  playbooks: number;
  revops: number;
  hiring: number;
}

export interface SpeedToLeadEmailInput {
  leadId?: string;
  toEmail: string;
  name: string;
  company: string;
  websiteUrl?: string;
  primaryBottleneck?: string;
  diagnosticScore?: number;
  diagnosticPillars?: DiagnosticPillarScores;
  diagnosticFixes?: string[];
  notes: string;
  arr: string;
  /** Optional Resend `scheduled_at` delay for Email 1.1 (e.g. 12m on /audit so instant Cal.com bookings cancel it). */
  delayFirstTouchMs?: number;
}

export interface NurtureDiagnosticContext {
  leadId?: string;
  name?: string;
  company?: string;
  diagnosticScore?: number;
  diagnosticPillars?: DiagnosticPillarScores;
  diagnosticFixes?: string[];
}

export interface BookedCallEmailInput {
  leadId?: string;
  toEmail: string;
  name: string;
  company: string;
  startsAt?: string;
  briefUrl?: string;
  bottleneck?: string;
}

export interface SequenceResult {
  immediateSent: boolean;
  immediateEmailId?: string;
  scheduledEmailIds: string[];
}

const RESEND_API_BASE = 'https://api.resend.com';
const DEFAULT_FROM = 'Scott Leese <hello@scottleese.com>';
const DEFAULT_REPLY_TO = 'scott@scottleeseconsulting.com';
const FALLBACK_BOOKING_URL = 'https://www.scottleese.com/audit#talk';

function getResendConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM;
  const replyTo = process.env.RESEND_REPLY_TO?.trim() || DEFAULT_REPLY_TO;
  const audienceId = process.env.RESEND_AUDIENCE_ID?.trim() || '';
  return { apiKey, from, replyTo, audienceId };
}

function getBookingUrl(): string {
  const settings = getCachedFunnelSettings();
  return (
    settings.bookingEmbedUrl?.trim() ||
    process.env.NEXT_PUBLIC_BOOKING_URL?.trim() ||
    FALLBACK_BOOKING_URL
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function addMsIso(offsetMs: number): string {
  return new Date(Date.now() + offsetMs).toISOString();
}

function firstNameOf(fullName?: string): string {
  const first = (fullName || '').trim().split(/\s+/)[0];
  if (!first) return 'there';
  const isAllLower = first === first.toLowerCase();
  const isAllUpperLong = first.length >= 3 && first === first.toUpperCase();
  if (isAllLower || isAllUpperLong) {
    return first
      .toLowerCase()
      .replace(/(^|[-'])([a-z])/g, (_, sep: string, ch: string) => `${sep}${ch.toUpperCase()}`);
  }
  return first;
}

const NATURAL_BOTTLENECK_PHRASES: Record<string, string> = {
  'stuck in founder-led sales': 'being stuck in founder-led sales',
  'broken crm & board forecasting': 'fixing your CRM & board forecasting',
  'hiring founding aes or first vp of sales': 'hiring Founding AEs or your first VP of Sales',
  'reps missing quota / no repeatable playbook':
    'reps missing quota and building a repeatable playbook',
  'full-stack gtm + revops overhaul': 'a full-stack GTM + RevOps overhaul',
};

function formatBottleneckPhrase(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  const mapped = NATURAL_BOTTLENECK_PHRASES[trimmed.toLowerCase()];
  if (mapped) return mapped;
  // Preserve leading acronyms / CamelCase brand terms (CRM, GTM, VP, RevOps, HubSpot)
  const firstWord = trimmed.split(/[\s/+&-]+/)[0] || '';
  if (/^[A-Z]{2,}$/.test(firstWord) || /[a-z][A-Z]/.test(firstWord)) {
    return trimmed;
  }
  return trimmed.charAt(0).toLowerCase() + trimmed.slice(1);
}

function cleanCompany(company?: string): string {
  const c = (company || '').trim();
  if (!c || c === 'Not provided' || c === 'Direct Calendar Booking') return 'your team';
  return c;
}

function formatMeetingTime(iso?: string): string {
  if (!iso) return 'our scheduled time';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  try {
    return (
      new Intl.DateTimeFormat('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZone: 'America/Chicago',
      }).format(dt) + ' CT'
    );
  } catch {
    return dt.toUTCString();
  }
}

async function resendPostEmail(payload: {
  to: string;
  subject: string;
  text: string;
  scheduledAt?: string;
}): Promise<{ ok: boolean; id?: string }> {
  const { apiKey, from, replyTo } = getResendConfig();
  if (!apiKey || !payload.to) return { ok: false };

  const body: Record<string, unknown> = {
    from,
    to: [payload.to],
    reply_to: replyTo,
    subject: payload.subject,
    text: payload.text,
  };
  if (payload.scheduledAt) {
    body.scheduled_at = payload.scheduledAt;
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(`${RESEND_API_BASE}/emails`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (res.status === 429 && attempt === 0) {
        const retrySec = Number(res.headers.get('retry-after') || '1');
        await sleep(Math.min(2500, Math.max(500, retrySec * 1000)));
        continue;
      }

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error('[resend] email send failed:', res.status, errText.slice(0, 240));
        return { ok: false };
      }
      const data = (await res.json().catch(() => ({}))) as { id?: string };
      return { ok: true, id: data.id };
    } catch (err) {
      if (attempt === 0) {
        await sleep(400);
        continue;
      }
      console.error('[resend] email request error:', err instanceof Error ? err.message : err);
      return { ok: false };
    }
  }
  return { ok: false };
}

/**
 * Syncs a lead or subscriber to Scott's isolated Resend Audience (when RESEND_AUDIENCE_ID is set).
 * Fails silently so contact sync never blocks transactional emails.
 */
export async function syncContactToResendAudience(input: {
  email: string;
  firstName?: string;
  lastName?: string;
}): Promise<boolean> {
  const { apiKey, audienceId } = getResendConfig();
  if (!apiKey || !audienceId || !input.email) return false;

  try {
    const res = await fetch(`${RESEND_API_BASE}/audiences/${audienceId}/contacts`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: input.email.trim().toLowerCase(),
        first_name: input.firstName?.trim() || undefined,
        last_name: input.lastName?.trim() || undefined,
        unsubscribed: false,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Cancels pending Resend scheduled emails (e.g. immediately when a qualified lead books a call).
 */
export async function cancelScheduledEmails(emailIds?: string[]): Promise<string[]> {
  const { apiKey } = getResendConfig();
  if (!apiKey || !Array.isArray(emailIds) || emailIds.length === 0) return [];

  const cancelled: string[] = [];
  for (const id of emailIds) {
    if (!id) continue;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(`${RESEND_API_BASE}/emails/${encodeURIComponent(id)}/cancel`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        });
        if (res.status === 429 && attempt === 0) {
          await sleep(1000);
          continue;
        }
        if (res.ok) cancelled.push(id);
        break;
      } catch {
        break;
      }
    }
    await sleep(200);
  }
  return cancelled;
}

/**
 * TRACK 1: Qualified Abandoned-Booking Recovery (5 plain-text emails over 14 days).
 * Fires Email 1.1 immediately and schedules Emails 1.2–1.5 via Resend native `scheduled_at`
 * (+24h, +72h, +7d, +14d). Pending IDs are persisted on AuditLead and cancelled automatically
 * the moment /api/webhooks/booking logs a confirmed call.
 */
export async function sendAndScheduleQualifiedSequence(
  input: SpeedToLeadEmailInput
): Promise<SequenceResult> {
  const { apiKey } = getResendConfig();
  if (!apiKey || !input.toEmail) {
    return { immediateSent: false, scheduledEmailIds: [] };
  }

  const firstName = firstNameOf(input.name);
  const lastName = input.name.trim().split(/\s+/).slice(1).join(' ');
  const company = cleanCompany(input.company);
  const bookingUrl = getBookingUrl();
  const hasRealBookingLink = bookingUrl !== FALLBACK_BOOKING_URL;

  const scorePrefix =
    typeof input.diagnosticScore === 'number'
      ? ` (${input.diagnosticScore}/100 GTM Readiness Score)`
      : '';
  const formattedBottleneck = formatBottleneckPhrase(input.primaryBottleneck);
  const bottleneckPrefix = formattedBottleneck ? ` around ${formattedBottleneck}` : '';

  const hasDiagnosticBrief =
    typeof input.diagnosticScore === 'number' &&
    Boolean(input.diagnosticPillars) &&
    Array.isArray(input.diagnosticFixes) &&
    input.diagnosticFixes.length > 0;

  let email1Subject = `Re: ${company} / Scott Leese`;
  let email1Text: string;

  if (hasDiagnosticBrief && input.diagnosticPillars && input.diagnosticFixes) {
    email1Subject = `${company} GTM scorecard (${input.diagnosticScore}/100)`;
    const fixesBlock = input.diagnosticFixes
      .slice(0, 3)
      .map((fix, idx) => `${idx + 1}. ${fix}`)
      .join('\n');
    const bookingParagraph = hasRealBookingLink
      ? `If you want to walk through how to sequence those over the next 90 days, grab 20 minutes on my calendar: ${bookingUrl}\n\nIf nothing there fits your week, just reply with a couple times that work.`
      : `If you want to walk through how to sequence those over the next 90 days, just reply with a couple times that work this week and your timezone.`;

    email1Text = `Hey ${firstName},\n\nHere's the breakdown from your GTM scorecard for ${company} (${input.diagnosticScore}/100):\n\n- Playbooks: ${input.diagnosticPillars.playbooks}/100\n- CRM & RevOps: ${input.diagnosticPillars.revops}/100\n- Hiring & Scale: ${input.diagnosticPillars.hiring}/100\n\nTop three things I'd tackle first:\n${fixesBlock}\n\n${bookingParagraph}\n\n- Scott`;
  } else {
    const dynamicSnippet =
      typeof input.diagnosticScore === 'number'
        ? `Saw your scorecard come through for ${company}${scorePrefix}${bottleneckPrefix}.`
        : input.notes
        ? `Saw what you wrote about ${company}${bottleneckPrefix}: "${input.notes.slice(0, 180)}${
            input.notes.length > 180 ? '...' : ''
          }"`
        : `Saw your note come through for ${company} (${input.arr})${bottleneckPrefix}.`;

    email1Text = hasRealBookingLink
      ? `Hey ${firstName},\n\n${dynamicSnippet}\n\nIf you closed the page before grabbing a time, here's my calendar for a 20-minute call: ${bookingUrl}\n\nWe'll look at where deals are sticking in your sales motion and what I'd fix first.\n\nIf nothing there fits your week, just reply with a couple times that work.\n\n- Scott`
      : `Hey ${firstName},\n\n${dynamicSnippet}\n\nReply with a couple times that work this week and your timezone, and we'll get 20 minutes on the books.\n\nWe'll look at where deals are sticking in your sales motion and what I'd fix first.\n\n- Scott`;
  }

  const scheduledEmailIds: string[] = [];
  const delayFirstMs =
    !hasDiagnosticBrief &&
    typeof input.delayFirstTouchMs === 'number' &&
    input.delayFirstTouchMs >= 60 * 1000
      ? input.delayFirstTouchMs
      : 0;

  const immediate = await resendPostEmail({
    to: input.toEmail,
    subject: email1Subject,
    text: tagEmailLinks(email1Text, input.leadId),
    ...(delayFirstMs > 0 ? { scheduledAt: addMsIso(delayFirstMs) } : {}),
  });

  if (delayFirstMs > 0 && immediate.ok && immediate.id) {
    scheduledEmailIds.push(immediate.id);
  }

  const HOUR = 60 * 60 * 1000;
  const DAY = 24 * HOUR;

  const bookingCta = (withLinkText: string, replyFallbackText: string) =>
    hasRealBookingLink ? `${withLinkText}: ${bookingUrl}` : replyFallbackText;

  const followUps: Array<{ delayMs: number; subject: string; text: string }> = [
    // Email 1.2 (T + 24 hours) — VP of Sales / ICP Foundation Trap
    {
      delayMs: 24 * HOUR,
      subject: `before the next sales hire at ${company}`,
      text: `Hey ${firstName},\n\nVP of Sales tenure at early-stage companies is the lowest in tech.\n\nMost founders assume they hired the wrong person. Usually they handed a good operator an undefined job.\n\nNo documented ICP. No real discovery process. A CRM nobody trusts.\n\nThe VP misses quota. Gets fired inside a year. The company hires the next one and runs the exact same loop.\n\nI've been the VP who walked into that seat. I've also advised 200+ founders on how to build the foundation first so that doesn't happen.\n\n${bookingCta(
        `If you want to talk through where ${company} sits before making the next move, grab 20 minutes here`,
        `If you want to talk through where ${company} sits before making the next move, reply with two times that work this week.`
      )}\n\nOr just reply and tell me what's sticking right now.\n\n- Scott`,
    },
    // Email 1.3 (T + 72 hours) — DataFlik Receipt
    {
      delayMs: 72 * HOUR,
      subject: '$2M to $6.9M in six months',
      text: `Hey ${firstName},\n\nDataFlik came to us at $2M ARR. Pipeline lived in spreadsheets. Sales calls weren't repeatable. The founder was still carrying too much of the weight.\n\nWe cleaned up the CRM stages so the team actually trusted the forecast. We rebuilt discovery and deal inspection. Then we coached the reps live every week until the playbook lived in the team, not just the founder's head.\n\nSix months later, they were on a $6.9M ARR trajectory. Full breakdown here: https://www.scottleese.com/case-studies/dataflik\n\n${bookingCta(
        `If you want to look at what's blocking ${company} from making that same jump, here's my calendar`,
        `If you want to look at what's blocking ${company} from making that same jump, reply with a couple open times this week.`
      )}\n\n- Scott`,
    },
    // Email 1.4 (T + 7 days) — 5 Questions Without 3 Spreadsheets
    {
      delayMs: 7 * DAY,
      subject: `5 questions about ${company}'s pipeline`,
      text: `Hey ${firstName},\n\nCan you answer these five questions about ${company} right now without pulling together three spreadsheets?\n\n1. Where's our pipeline actually coming from?\n2. Which deals are truly likely to close this quarter?\n3. How long does it take a new customer to go from Closed Won to live?\n4. Which customers have renewals coming up in the next 90 days?\n5. Where are our biggest expansion opportunities?\n\nIf two or more of those take half a day to pull together, you probably have an operations problem.\n\nThe default answer is always "we'll hire someone to fix it." That search takes months. The ramp takes more. The problems keep costing you deals the whole time.\n\nMy team builds this inside $1M to $25M revenue orgs every week. The work starts right away.\n\n${bookingCta(
        "I'm still happy to spend 20 minutes walking through it with you",
        'Reply with two open times and your timezone if you want 20 minutes to walk through it.'
      )}\n\n- Scott`,
    },
    // Email 1.5 (T + 14 days) — Clean Pause Note (final touch)
    {
      delayMs: 14 * DAY,
      subject: `${company}`,
      text: `Hey ${firstName},\n\nTiming is half of everything when you're running a team and trying to hit a number at the same time.\n\nI won't keep filling up your inbox.\n\n${bookingCta(
        `Whenever pipeline, playbooks, or CRM work move back to the top of the list for ${company}, my calendar is here`,
        `Whenever pipeline, playbooks, or CRM work move back to the top of the list for ${company}, reply right here and we'll find 20 minutes.`
      )}\n\nGood luck with the rest of the quarter.\n\n- Scott`,
    },
  ];

  for (const item of followUps) {
    await sleep(250);
    const res = await resendPostEmail({
      to: input.toEmail,
      subject: item.subject,
      text: tagEmailLinks(item.text, input.leadId),
      scheduledAt: addMsIso(item.delayMs),
    });
    if (res.ok && res.id) {
      scheduledEmailIds.push(res.id);
    }
  }

  // Sync to Scott's Resend Audience without blocking success
  await syncContactToResendAudience({
    email: input.toEmail,
    firstName,
    lastName,
  });

  return {
    immediateSent: immediate.ok,
    immediateEmailId: immediate.id,
    scheduledEmailIds,
  };
}

/**
 * Schedules the T-24h soft-commitment note and T-3h day-of reminder for a booked call.
 * Reusable on both initial booking and reschedule events.
 */
export async function scheduleBookedCallReminders(input: BookedCallEmailInput): Promise<{
  reminderEmailId?: string;
  reminderEmailIds: string[];
}> {
  const { apiKey } = getResendConfig();
  if (!apiKey || !input.toEmail || !input.startsAt) {
    return { reminderEmailIds: [] };
  }

  const meetingMs = new Date(input.startsAt).getTime();
  if (Number.isNaN(meetingMs)) {
    return { reminderEmailIds: [] };
  }

  const now = Date.now();
  const minLeadMs = 30 * 60 * 1000;
  const maxWindowMs = 29 * 24 * 60 * 60 * 1000;
  const firstName = firstNameOf(input.name);
  const company = cleanCompany(input.company);
  const formattedTime = formatMeetingTime(input.startsAt);
  const formattedBottleneck = formatBottleneckPhrase(input.bottleneck);
  const briefLink = input.briefUrl?.trim() || 'https://www.scottleese.com/audit/confirmed';

  const reminderEmailIds: string[] = [];
  let dayOfReminderId: string | undefined;

  // Email 2.2 — T-24h Soft-Commitment Check-In (if meeting is >25.5h ahead and <=29d)
  const t24Ms = meetingMs - 24 * 60 * 60 * 1000;
  if (t24Ms > now + 90 * 60 * 1000 && t24Ms < now + maxWindowMs) {
    await sleep(250);
    const softConfirm = await resendPostEmail({
      to: input.toEmail,
      subject: `tomorrow (${company})`,
      text: tagEmailLinks(
        `Hey ${firstName},\n\nLooking forward to our 20 minutes tomorrow (${formattedTime}) to dig into ${company}${
          formattedBottleneck ? ` around ${formattedBottleneck}` : ''
        }.\n\nStill good for that time? If there's one metric or deal bottleneck you definitely want us to cover, hit reply or drop it on your pre-call brief here:\n${briefLink}\n\n- Scott`,
        input.leadId
      ),
      scheduledAt: new Date(t24Ms).toISOString(),
    });
    if (softConfirm.ok && softConfirm.id) {
      reminderEmailIds.push(softConfirm.id);
    }
  }

  // Email 2.3 — Day-Of Reminder (T - 3 hours before meeting, if > 3.5 hours ahead and <= 29 days)
  const t3Ms = meetingMs - 3 * 60 * 60 * 1000;
  if (t3Ms > now + minLeadMs && t3Ms < now + maxWindowMs) {
    await sleep(250);
    const rem = await resendPostEmail({
      to: input.toEmail,
      subject: 'our call today',
      text: tagEmailLinks(
        `Hey ${firstName},\n\nLooking forward to catching up in a few hours about ${company}.\n\nWe'll jump straight into what's working, what's stuck, and what to tackle first.\n\nIf anything comes up on your end and we need to shift by 30 minutes, just reply here.\n\n- Scott`,
        input.leadId
      ),
      scheduledAt: new Date(t3Ms).toISOString(),
    });
    if (rem.ok && rem.id) {
      dayOfReminderId = rem.id;
      reminderEmailIds.push(rem.id);
    }
  }

  return {
    reminderEmailId: dayOfReminderId || reminderEmailIds[0],
    reminderEmailIds,
  };
}

/**
 * TRACK 2: Booked Call Show-Up & Pre-Frame (3 plain-text emails: instant + T-24h + T-3h).
 * Triggered by /api/webhooks/booking after cancelling pending Track 1 recovery emails.
 */
export async function sendBookedCallSequence(input: BookedCallEmailInput): Promise<{
  confirmationSent: boolean;
  reminderEmailId?: string;
  reminderEmailIds: string[];
}> {
  const { apiKey } = getResendConfig();
  if (!apiKey || !input.toEmail) {
    return { confirmationSent: false, reminderEmailIds: [] };
  }

  const firstName = firstNameOf(input.name);
  const company = cleanCompany(input.company);
  const formattedTime = formatMeetingTime(input.startsAt);
  const briefLink = input.briefUrl?.trim() || 'https://www.scottleese.com/audit/confirmed';

  // Email 2.1 — Instant Confirmation & Personalized Brief Link
  const conf = await resendPostEmail({
    to: input.toEmail,
    subject: `confirmed: ${company} / Scott Leese`,
    text: tagEmailLinks(
      `Hey ${firstName},\n\nGot our 20 minutes on the books for ${formattedTime}.\n\nTo make the most of our time, have three things in mind:\n\n1. Rough current ARR and team headcount (AEs / SDRs).\n2. Average deal size and sales cycle length.\n3. The main spot where deals stall between first call and closed-won.\n\nWe also put together a quick pre-call brief for ${company} (and a 1-line spot if you want to flag a metric beforehand):\n${briefLink}\n\nSee you then.\n\n- Scott`,
      input.leadId
    ),
  });

  const reminders = await scheduleBookedCallReminders(input);

  return {
    confirmationSent: conf.ok,
    reminderEmailId: reminders.reminderEmailId,
    reminderEmailIds: reminders.reminderEmailIds,
  };
}

/**
 * TRACK 3: Early-Stage (<$500K) & The Leese Effect Nurture (4 emails over 18 days).
 * Fires Email 3.1 immediately and schedules Emails 3.2–3.4 (+4d, +10d, +18d) for new subscribers.
 */
export async function sendAndScheduleNurtureSequence(
  toEmail: string,
  source: string,
  isNewSubscriber: boolean,
  diagnosticCtx?: NurtureDiagnosticContext
): Promise<SequenceResult> {
  const { apiKey } = getResendConfig();
  if (!apiKey || !toEmail) {
    return { immediateSent: false, scheduledEmailIds: [] };
  }

  const isEarlyStage = /early_stage/i.test(source);
  const subject1 = 'welcome to The Leese Effect';

  const text1 = isEarlyStage
    ? `What's up everyone,\n\nGlad you're on The Leese Effect.\n\nUnder $500K ARR, hold onto your cash instead of hiring outside consulting retainers. Build the first half-million yourself and use the notes below before you open your first sales req.\n\nA few good places to start:\n- Finding the Right VP of Sales: https://www.scottleese.com/blog/finding-the-right-vp-of-sales\n- Unrealistic Goals Are Killing Your Sales Team: https://www.scottleese.com/blog/unrealistic-goals-are-killing-your-sales-team\n- Books (Addicted to the Process, From Rep to Manager, More Than a Number): https://www.scottleese.com/books\n\nOnce you cross $500K ARR and are ready to scale the team, reach back out anytime.\n\n- SL\n\nP.S. Reply "unsubscribe" anytime if you'd rather not get my notes.`
    : `What's up everyone,\n\nGlad you're on The Leese Effect.\n\nExpect straight notes on scaling B2B sales teams from $0 to $25M, building repeatable playbooks, and avoiding expensive sales leadership mis-hires.\n\nA few good places to start:\n- Finding the Right VP of Sales: https://www.scottleese.com/blog/finding-the-right-vp-of-sales\n- Unrealistic Goals Are Killing Your Sales Team: https://www.scottleese.com/blog/unrealistic-goals-are-killing-your-sales-team\n- Client Case Studies: https://www.scottleese.com/case-studies\n\n- SL\n\nP.S. Reply "unsubscribe" anytime if you'd rather not get my notes.`;

  const immediate = await resendPostEmail({
    to: toEmail,
    subject: subject1,
    text: tagEmailLinks(text1, diagnosticCtx?.leadId),
  });

  const scheduledEmailIds: string[] = [];

  // Only schedule the 18-day follow-up drip once per unique email address
  if (isNewSubscriber) {
    const DAY = 24 * 60 * 60 * 1000;
    const nurtureTouches: Array<{ delayMs: number; subject: string; text: string }> = [
      // Email 3.2 (T + 4 days) — 5 Rules From the Deals I Lost
      {
        delayMs: 4 * DAY,
        subject: '5 rules from the deals I lost',
        text: `What's up everyone,\n\nI took 6 sales orgs from zero to 8 figures. Each one in under three years.\n\nMost of what I know about selling didn't come from the wins. It came from the deals I blew.\n\nFive rules that save founders the most money early on:\n\n1. No means "I need more information." Skip the rebuttal. Ask what they'd need to see to say yes.\n2. Watch your own calls. One a week. Start with the ones you lost. The recording doesn't lie.\n3. Shut up after the yes. Every sentence you add gives them something new to question.\n4. The first one to talk loses. Say the price. Then say nothing.\n5. Walk away from bad fit deals. They churn, fill your support queue, and tell other buyers.\n\nPick one of those five and run it on your next call.\n\n- SL\n\nP.S. Reply "unsubscribe" anytime to opt out.`,
      },
      // Email 3.3 (T + 10 days) — Before You Hire Your First AE
      {
        delayMs: 10 * DAY,
        subject: 'before you hire your first AE',
        text: `What's up everyone,\n\nI get this exact DM every couple months.\n\nA rep closes a huge deal after a seven-month cycle. Instead of celebrating, the founding team panics because they've never written a commission check that big. They start rationalizing why the rep didn't really earn it.\n\nThe math never works. The commission is always cheaper than the fallout.\n\nBefore you hire your first AE, sort three things:\n\n1. A comp plan simple enough the rep can explain it to their partner at dinner.\n2. Bottoms-up quota tied to what's actually attainable, not a board spreadsheet.\n3. The discipline to pay what they earned and stay out of the relationships they built.\n\nIf you can't stomach the check, you shouldn't have hired the rep.\n\nMore notes like this live on the blog anytime: https://www.scottleese.com/blog\n\n- SL\n\nP.S. Reply "unsubscribe" anytime to opt out.`,
      },
      // Email 3.4 (T + 18 days) — Advisory & Surf & Sales
      {
        delayMs: 18 * DAY,
        subject: 'where your sales motion stands',
        text: `What's up everyone,\n\nTwo quick things depending on where your team is at right now.\n\nIf you've crossed $500K ARR and want hands-on help tightening your playbooks, CRM, or hiring plan, you can see how we work here:\nhttps://www.scottleese.com/advisory\n\nAnd if you've ever left a 5,000-person conference realizing proximity creates noise instead of real deals, we're taking priority waitlist names for the 2027 Surf & Sales retreat (20 people, real conversations, zero vendor booths):\nhttps://www.scottleese.com/events\n\nWhat's the hardest part of selling for you right now? Hit reply and let me know.\n\n- SL\n\nP.S. Reply "unsubscribe" anytime to opt out.`,
      },
    ];

    for (const item of nurtureTouches) {
      await sleep(250);
      const res = await resendPostEmail({
        to: toEmail,
        subject: item.subject,
        text: tagEmailLinks(item.text, diagnosticCtx?.leadId),
        scheduledAt: addMsIso(item.delayMs),
      });
      if (res.ok && res.id) {
        scheduledEmailIds.push(res.id);
      }
    }

    await syncContactToResendAudience({ email: toEmail });
  }

  return {
    immediateSent: immediate.ok,
    immediateEmailId: immediate.id,
    scheduledEmailIds,
  };
}

// Long-term recovery touches (Day 45 & Day 60) triggered via /api/cron/recovery
// because Resend's native scheduled_at caps at 30 days.
export async function sendLongTermRecoveryTouch(
  input: { toEmail: string; name?: string; company?: string },
  touch: 'day45' | 'day60'
): Promise<boolean> {
  const { apiKey } = getResendConfig();
  if (!apiKey || !input.toEmail) return false;

  const firstName = firstNameOf(input.name);
  const company = cleanCompany(input.company);
  const bookingUrl = getBookingUrl();
  const hasRealBookingLink = bookingUrl !== FALLBACK_BOOKING_URL;

  const subject =
    touch === 'day45'
      ? `next quarter at ${company}`
      : `${company} pipeline`;

  const actionLine = hasRealBookingLink
    ? `Here's my calendar if 20 minutes would be useful: ${bookingUrl}`
    : `Reply with two open times if 20 minutes would be useful.`;

  const text =
    touch === 'day45'
      ? `Hey ${firstName},\n\nMost teams we work with reach out once, get buried in end-of-quarter fires, and come back six weeks later when the same bottleneck shows up in the board deck.\n\nIf playbooks, CRM hygiene, or your next sales hire are back on the table for ${company}, I'm happy to look at it together.\n\n${actionLine}\n\n- Scott`
      : `Hey ${firstName},\n\nTwo months goes fast when you're trying to hit a revenue number.\n\nIf you want to see how we've helped similar B2B teams tighten playbooks, CRM, and hiring, a few recent client stories live here: https://www.scottleese.com/case-studies\n\n${actionLine}\n\n- Scott`;

  const res = await resendPostEmail({
    to: input.toEmail,
    subject,
    text,
  });
  return res.ok;
}

export async function sendRecruitingEmployerAck(input: {
  toEmail: string;
  name?: string;
  company?: string;
  rolesNeeded?: string[];
}): Promise<boolean> {
  const { apiKey } = getResendConfig();
  if (!apiKey || !input.toEmail) return false;

  const firstName = firstNameOf(input.name);
  const company = cleanCompany(input.company);
  const roles = (input.rolesNeeded || []).filter(Boolean).join(', ') || 'GTM roles';
  const bookingUrl = getBookingUrl();
  const hasRealBookingLink = bookingUrl !== FALLBACK_BOOKING_URL;

  const text = hasRealBookingLink
    ? `Hey ${firstName},\n\nGot your recruiting note for ${company} (${roles}).\n\nMy team is reviewing our active operator bench against your stage and ACV now.\n\nIf you want to spend 20 minutes calibrating the scorecard and comp band before we start making intros, grab a slot here: ${bookingUrl}\n\nOtherwise expect a direct note back within one business day.\n\n- Scott`
    : `Hey ${firstName},\n\nGot your recruiting note for ${company} (${roles}).\n\nMy team is reviewing our active operator bench against your stage and ACV now.\n\nReply with any target start date or comp ceiling you want us to keep in mind. Expect a direct note back within one business day.\n\n- Scott`;

  const res = await resendPostEmail({
    to: input.toEmail,
    subject: `Re: ${company} recruiting / Scott Leese`,
    text,
  });
  return res.ok;
}

export async function sendMilosLpAck(input: {
  toEmail: string;
  name?: string;
  checkSize?: string;
  investorType?: string;
}): Promise<boolean> {
  const { apiKey } = getResendConfig();
  if (!apiKey || !input.toEmail) return false;

  const firstName = firstNameOf(input.name);
  const checkNote = input.checkSize ? ` (${input.checkSize})` : '';
  const text = `Hey ${firstName},\n\nThanks for reaching out about Milos Ventures${checkNote}.\n\nTaylor and I run our syndicate allocations through AngelList so accreditation verification and SPV administration stay clean in one place. You can request access to the syndicate directly here:\n\nhttps://venture.angellist.com/v/milosventures/syndicate\n\nIf you're deploying larger checks or representing a family office or fund and want to connect directly before joining, just hit reply and we'll coordinate a quick call.\n\n- Scott\n\n(Note: This message is informational only and is not an offer to sell or a solicitation of an offer to buy any security.)`;

  const res = await resendPostEmail({
    to: input.toEmail,
    subject: 'Milos Ventures syndicate access / Scott & Taylor Leese',
    text,
  });
  return res.ok;
}

export async function sendMilosFounderAck(input: {
  toEmail: string;
  name?: string;
  company?: string;
  alsoOpenToGtm?: boolean;
}): Promise<boolean> {
  const { apiKey } = getResendConfig();
  if (!apiKey || !input.toEmail) return false;

  const firstName = firstNameOf(input.name);
  const company = cleanCompany(input.company);
  const gtmLine = input.alsoOpenToGtm
    ? `\n\nSince you also mentioned GTM or hiring support, you can see how our advisory and RevOps retainers work here in the meantime: https://www.scottleese.com/advisory`
    : '';

  const text = `Hey ${firstName},\n\nGot your Milos Ventures note for ${company}.\n\nTaylor and I review every AI, robotics, defense, energy, and deep-tech submission directly. If there's a strong thesis fit, one of us will follow up within a few days.${gtmLine}\n\n- Scott`;

  const res = await resendPostEmail({
    to: input.toEmail,
    subject: `Re: ${company} / Milos Ventures`,
    text,
  });
  return res.ok;
}

// Backwards-compatible wrappers
export async function sendSpeedToLeadEmail(input: SpeedToLeadEmailInput): Promise<boolean> {
  const res = await sendAndScheduleQualifiedSequence(input);
  return res.immediateSent;
}

export async function sendSubscriberWelcomeEmail(
  toEmail: string,
  source: string
): Promise<boolean> {
  const res = await sendAndScheduleNurtureSequence(toEmail, source, false);
  return res.immediateSent;
}
