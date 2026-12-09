import { NextResponse } from 'next/server';

interface MetaCampaignInsight {
  spend?: string;
  impressions?: string;
  clicks?: string;
  cpc?: string;
  ctr?: string;
}

interface MetaCampaignRow {
  id: string;
  name: string;
  status: string;
  daily_budget?: string;
  objective?: string;
  insights?: { data?: MetaCampaignInsight[] };
}

export async function GET() {
  try {
    const pixelId = process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || '';
    const adAccountId = process.env.META_AD_ACCOUNT_ID || '';
    // Prefer a dedicated read-only ads_read System User token so the live CAPI token (META_ACCESS_TOKEN) stays untouched
    const accessToken =
      process.env.META_ADS_ACCESS_TOKEN?.trim() || process.env.META_ACCESS_TOKEN?.trim() || '';

    const isConnected = Boolean(adAccountId && accessToken);
    let liveCampaigns: MetaCampaignRow[] = [];
    let live30dSpend = 0;
    let apiError: string | null = null;

    if (isConnected) {
      try {
        const cleanAcct = adAccountId.replace(/^act_/, '');
        const url = `https://graph.facebook.com/v21.0/act_${encodeURIComponent(
          cleanAcct
        )}/campaigns?fields=id,name,status,daily_budget,objective,insights.date_preset(last_30d){spend,impressions,clicks,cpc,ctr}&access_token=${encodeURIComponent(
          accessToken
        )}`;
        const res = await fetch(url, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          liveCampaigns = Array.isArray(data.data) ? data.data : [];
          live30dSpend = liveCampaigns.reduce((sum, c) => {
            const sp = Number(c.insights?.data?.[0]?.spend || 0);
            return sum + (Number.isFinite(sp) ? sp : 0);
          }, 0);
        } else {
          const err = await res.text();
          apiError = err.slice(0, 200);
        }
      } catch (e) {
        apiError = e instanceof Error ? e.message : 'Meta Graph API fetch failed';
      }
    }

    return NextResponse.json({
      isConnected,
      hasPixel: Boolean(pixelId),
      pixelId: pixelId ? `${pixelId.slice(0, 6)}...` : null,
      adAccountId: adAccountId ? `act_${adAccountId.replace(/^act_/, '')}` : null,
      liveCampaigns,
      live30dSpend: Math.round(live30dSpend * 100) / 100,
      apiError,
    });
  } catch {
    return NextResponse.json({ isConnected: false, liveCampaigns: [], live30dSpend: 0 });
  }
}
