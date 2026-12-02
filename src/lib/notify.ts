import { readStore } from './store';
import { getAuthorizedAdminEmails } from './adminAuth';

export interface LeadAlertPayload {
  event: string;
  headline: string;
  fields: Record<string, string>;
}

const WEBHOOK_ONLY_EVENTS = new Set(['returning_lead_visit', 'company_radar_hit']);

export function getLeadAlertRecipients(): string[] {
  const override = (process.env.LEAD_ALERT_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  if (override.length > 0) return Array.from(new Set(override));
  return getAuthorizedAdminEmails();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function sendResendAdminAlert(payload: LeadAlertPayload): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim() || '';
  const recipients = getLeadAlertRecipients();
  if (!apiKey || recipients.length === 0) return false;

  const from = process.env.RESEND_FROM_EMAIL?.trim() || 'Scott Leese <scott@scottleese.com>';
  const rows = Object.entries(payload.fields).filter(([, val]) => Boolean(val && String(val).trim()));
  const textLines = rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const htmlRows = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:8px 12px 8px 0;font-size:12px;color:#6b665e;vertical-align:top;white-space:nowrap;border-bottom:1px solid #eceae2;">${escapeHtml(k)}</td><td style="padding:8px 0;font-size:13px;color:#141413;border-bottom:1px solid #eceae2;">${escapeHtml(v)}</td></tr>`
    )
    .join('');

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: recipients,
        subject: `[scottleese.com] ${payload.headline}`,
        text: `${payload.headline}\n\n${textLines}\n\nOpen Pipeline: https://www.scottleese.com/admin`,
        html: `
          <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:560px;margin:0 auto;padding:28px 24px;background:#faf9f5;color:#141413;border:1px solid #e6e3da;border-radius:12px;">
            <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#6b665e;font-weight:600;margin-bottom:8px;">
              scottleese.com &bull; Internal Funnel Alert
            </div>
            <h1 style="font-family:Georgia,serif;font-size:21px;font-weight:500;margin:0 0 18px;line-height:1.3;color:#141413;">
              ${escapeHtml(payload.headline)}
            </h1>
            <table style="width:100%;border-collapse:collapse;margin-bottom:22px;">
              ${htmlRows}
            </table>
            <a href="https://www.scottleese.com/admin" style="display:inline-block;background:#141413;color:#faf9f5;text-decoration:none;padding:11px 20px;border-radius:8px;font-size:13px;font-weight:500;">
              Open Admin Pipeline &rarr;
            </a>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      console.error('[notify] Resend admin alert failed:', res.status, errText.slice(0, 240));
      return false;
    }
    return true;
  } catch (err) {
    console.error('[notify] Resend admin alert error:', err instanceof Error ? err.message : err);
    return false;
  }
}

/**
 * Fires an instant real-time alert via Slack/Discord/Zapier webhook (when configured)
 * AND sends an instant internal email alert via Resend to Scott & Ryan for every lead,
 * booking, and inquiry so nothing ever sits unseen in /admin.
 */
export async function sendInstantLeadAlert(payload: LeadAlertPayload): Promise<boolean> {
  let webhookOk = false;
  let emailOk = false;

  try {
    const store = readStore();
    const webhookUrl =
      store.funnelSettings?.leadWebhookUrl?.trim() ||
      process.env.LEAD_WEBHOOK_URL?.trim() ||
      '';

    const tasks: Array<Promise<void>> = [];

    if (webhookUrl) {
      const lines = Object.entries(payload.fields)
        .filter(([, val]) => Boolean(val))
        .map(([k, v]) => `• *${k}:* ${v}`)
        .join('\n');

      const text = `*${payload.headline}*\n${lines}\n\nManage in Admin: https://www.scottleese.com/admin`;

      tasks.push(
        fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text, // Slack / standard webhook format
            content: text, // Discord webhook format
            event: payload.event,
            headline: payload.headline,
            data: payload.fields, // Zapier / Make structured JSON
            timestamp: new Date().toISOString(),
          }),
        })
          .then((res) => {
            webhookOk = res.ok;
            if (!res.ok) {
              console.error('[notify] Webhook alert failed:', res.status);
            }
          })
          .catch((err) => {
            console.error('[notify] Webhook alert error:', err instanceof Error ? err.message : err);
          })
      );
    }

    if (!WEBHOOK_ONLY_EVENTS.has(payload.event)) {
      tasks.push(
        sendResendAdminAlert(payload).then((ok) => {
          emailOk = ok;
        })
      );
    }

    if (tasks.length === 0) return false;
    await Promise.allSettled(tasks);
    return webhookOk || emailOk;
  } catch {
    return false;
  }
}
