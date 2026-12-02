const SESSION_COOKIE_NAME = 'slc_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const MAGIC_LINK_TTL_SECONDS = 60 * 15; // 15 minutes

const DEFAULT_ADMIN_EMAILS = [
  'ryandeniswalker@gmail.com',
  'scott@scottleeseconsulting.com',
];

export interface AdminSessionInfo {
  email: string | null;
  role: 'admin';
  expiresAt: number;
}

export function getAuthorizedAdminEmails(): string[] {
  const fromEnv = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_ADMIN_EMAILS, ...fromEnv]));
}

export function isAuthorizedAdminEmail(email: string | null | undefined): boolean {
  if (!email || typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes('@')) return false;
  return getAuthorizedAdminEmails().includes(normalized);
}

export function hasConfiguredAdminPasscode(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim() || process.env.SITE_PASSWORD?.trim());
}

function getAdminPassword(): string {
  const configured =
    process.env.ADMIN_PASSWORD?.trim() || process.env.SITE_PASSWORD?.trim() || '';
  if (configured) return configured;
  // Never allow a hardcoded default passcode in production; use Email Magic Link instead
  if (process.env.NODE_ENV === 'production') return '';
  return 'scott2026';
}

function getSigningSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    `slc-hmac-v1:${getAdminPassword() || 'magic-only'}:${process.env.META_PIXEL_ID || 'scottleese'}`
  );
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(input: string): string | null {
  try {
    const padded = input.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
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

export function sanitizeNextPath(raw?: string | null): string {
  if (!raw || typeof raw !== 'string') return '/admin';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/admin';
  return trimmed.slice(0, 200);
}

export function verifyAdminPasscode(submitted: string): boolean {
  const expected = getAdminPassword().trim();
  const candidate = submitted.trim();
  if (!expected || !candidate) return false;
  return constantTimeEqual(candidate.toLowerCase(), expected.toLowerCase());
}

export async function createAdminSessionToken(email?: string): Promise<string> {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  if (email && isAuthorizedAdminEmail(email)) {
    const encodedEmail = toBase64Url(email.trim().toLowerCase());
    const payload = `v2.${encodedEmail}.${expiresAt}`;
    const sig = await hmacSha256Hex(payload, getSigningSecret());
    return `${payload}.${sig}`;
  }
  const payload = `v1.${expiresAt}`;
  const sig = await hmacSha256Hex(payload, getSigningSecret());
  return `${payload}.${sig}`;
}

export async function parseAdminSessionToken(
  token?: string | null
): Promise<AdminSessionInfo | null> {
  if (!token) return null;
  const parts = token.split('.');
  const nowSec = Math.floor(Date.now() / 1000);

  if (parts.length === 4 && parts[0] === 'v2') {
    const [, encodedEmail, rawExp, providedSig] = parts;
    const expiresAt = Number(rawExp);
    if (!Number.isFinite(expiresAt) || expiresAt < nowSec) return null;

    const email = fromBase64Url(encodedEmail);
    if (!email || !isAuthorizedAdminEmail(email)) return null;

    const payload = `v2.${encodedEmail}.${rawExp}`;
    const expectedSig = await hmacSha256Hex(payload, getSigningSecret());
    if (!constantTimeEqual(providedSig, expectedSig)) return null;

    return { email, role: 'admin', expiresAt };
  }

  if (parts.length === 3 && parts[0] === 'v1') {
    const expiresAt = Number(parts[1]);
    if (!Number.isFinite(expiresAt) || expiresAt < nowSec) return null;

    const payload = `${parts[0]}.${parts[1]}`;
    const expectedSig = await hmacSha256Hex(payload, getSigningSecret());
    if (!constantTimeEqual(parts[2], expectedSig)) return null;

    return { email: null, role: 'admin', expiresAt };
  }

  return null;
}

export async function verifyAdminSessionToken(token?: string | null): Promise<boolean> {
  const parsed = await parseAdminSessionToken(token);
  return Boolean(parsed);
}

export async function createAdminMagicToken(
  email: string,
  nextPath = '/admin'
): Promise<string> {
  const normalized = email.trim().toLowerCase();
  if (!isAuthorizedAdminEmail(normalized)) {
    throw new Error('Email is not an authorized admin.');
  }
  const expiresAt = Math.floor(Date.now() / 1000) + MAGIC_LINK_TTL_SECONDS;
  const encodedEmail = toBase64Url(normalized);
  const encodedNext = toBase64Url(sanitizeNextPath(nextPath));
  const payload = `m1.${encodedEmail}.${expiresAt}.${encodedNext}`;
  const sig = await hmacSha256Hex(payload, getSigningSecret());
  return `${payload}.${sig}`;
}

export async function verifyAdminMagicToken(
  token?: string | null
): Promise<{ email: string; nextPath: string } | null> {
  if (!token || typeof token !== 'string') return null;
  const parts = token.trim().split('.');
  if (parts.length !== 5 || parts[0] !== 'm1') return null;

  const [, encodedEmail, rawExp, encodedNext, providedSig] = parts;
  const expiresAt = Number(rawExp);
  if (!Number.isFinite(expiresAt) || expiresAt < Math.floor(Date.now() / 1000)) {
    return null;
  }

  const email = fromBase64Url(encodedEmail);
  const nextPath = sanitizeNextPath(fromBase64Url(encodedNext));
  if (!email || !isAuthorizedAdminEmail(email)) return null;

  const payload = `m1.${encodedEmail}.${rawExp}.${encodedNext}`;
  const expectedSig = await hmacSha256Hex(payload, getSigningSecret());
  if (!constantTimeEqual(providedSig, expectedSig)) return null;

  return { email, nextPath };
}

export { SESSION_COOKIE_NAME, SESSION_TTL_SECONDS, MAGIC_LINK_TTL_SECONDS };
