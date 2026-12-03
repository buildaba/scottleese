import { cookies } from 'next/headers';
import { BRIEF_COOKIE_NAME, verifyBriefSessionToken } from '@/lib/briefAuth';
import { SESSION_COOKIE_NAME, verifyAdminSessionToken } from '@/lib/adminAuth';
import BriefPasscodeGate from './BriefPasscodeGate';
import BriefClient from './BriefClient';

export const dynamic = 'force-dynamic';

export default async function BriefPage() {
  const cookieStore = await cookies();
  const briefToken = cookieStore.get(BRIEF_COOKIE_NAME)?.value;
  const adminToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  const [hasBriefSession, hasAdminSession] = await Promise.all([
    verifyBriefSessionToken(briefToken),
    verifyAdminSessionToken(adminToken),
  ]);

  if (!hasBriefSession && !hasAdminSession) {
    return <BriefPasscodeGate />;
  }

  return <BriefClient unlockedViaAdmin={hasAdminSession && !hasBriefSession} />;
}
