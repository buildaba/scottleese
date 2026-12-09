import { NextResponse } from 'next/server';
import { getLiveSocialReach } from '@/lib/socialSync';

export const dynamic = 'force-dynamic';

export async function GET() {
  const summary = getLiveSocialReach();
  return NextResponse.json(summary, {
    headers: {
      'Cache-Control': 'public, max-age=60, s-maxage=300',
    },
  });
}
