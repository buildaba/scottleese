const SITE_HOST = 'www.scottleese.com';
const SITE_ORIGIN = `https://${SITE_HOST}`;

export interface IndexNowResult {
  configured: boolean;
  submitted: number;
  status?: number;
  error?: string;
}

/**
 * Pings IndexNow (Bing, ChatGPT Search, Perplexity, Yandex, Seznam) when
 * INDEXNOW_KEY is configured in Railway env vars and the matching key file is served.
 */
export async function submitUrlsToIndexNow(urls: string[]): Promise<IndexNowResult> {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key) {
    return { configured: false, submitted: 0 };
  }

  const normalized = Array.from(
    new Set(
      urls
        .map((u) => (u.startsWith('http') ? u : `${SITE_ORIGIN}${u.startsWith('/') ? u : `/${u}`}`))
        .filter((u) => u.startsWith(SITE_ORIGIN))
    )
  ).slice(0, 10000);

  if (normalized.length === 0) {
    return { configured: true, submitted: 0 };
  }

  try {
    const res = await fetch('https://api.indexnow.org/IndexNow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: SITE_HOST,
        key,
        keyLocation: `${SITE_ORIGIN}/indexnow-key.txt`,
        urlList: normalized,
      }),
    });

    if (!res.ok) {
      return {
        configured: true,
        submitted: 0,
        status: res.status,
        error: `IndexNow returned HTTP ${res.status}`,
      };
    }

    return { configured: true, submitted: normalized.length, status: res.status };
  } catch (err) {
    return {
      configured: true,
      submitted: 0,
      error: err instanceof Error ? err.message : 'IndexNow request failed',
    };
  }
}
