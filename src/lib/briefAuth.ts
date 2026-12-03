const BRIEF_COOKIE_NAME = 'slc_brief_session';
const BRIEF_SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

function getBriefPasscode(): string {
  const configured =
    process.env.BRIEF_PASSWORD?.trim() ||
    process.env.PARTNER_PASSWORD?.trim() ||
    '';
  if (configured) return configured;
  if (process.env.NODE_ENV === 'production') return '';
  return 'scott2026';
}

function getBriefSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    `slc-brief-hmac-v1:${getBriefPasscode()}:${process.env.META_PIXEL_ID || 'scottleese'}`
  );
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacSha256Hex(message: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return toHex(sig);
}

export function verifyBriefPasscode(submitted: string): boolean {
  const expected = getBriefPasscode().trim();
  const candidate = submitted.trim();
  if (!expected || !candidate) return false;
  return constantTimeEqual(candidate.toLowerCase(), expected.toLowerCase());
}

export async function createBriefSessionToken(): Promise<string> {
  const expiresAt = Math.floor(Date.now() / 1000) + BRIEF_SESSION_TTL_SECONDS;
  const payload = `b1.${expiresAt}`;
  const sig = await hmacSha256Hex(payload, getBriefSigningSecret());
  return `${payload}.${sig}`;
}

export async function verifyBriefSessionToken(token?: string | null): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3 || parts[0] !== 'b1') return false;

  const expiresAt = Number(parts[1]);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(expiresAt) || expiresAt < nowSec) return false;

  const payload = `${parts[0]}.${parts[1]}`;
  const expectedSig = await hmacSha256Hex(payload, getBriefSigningSecret());
  return constantTimeEqual(parts[2], expectedSig);
}

export { BRIEF_COOKIE_NAME, BRIEF_SESSION_TTL_SECONDS };
