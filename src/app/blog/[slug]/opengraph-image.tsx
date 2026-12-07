import { ImageResponse } from 'next/og';
import { getArticleBySlug } from '@/data/articles';
import { readStore } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const alt = 'The Leese Effect — Field Notes by Scott Leese';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const store = readStore();
  const article =
    store.customArticles.find((a) => a.slug === slug) || getArticleBySlug(slug);

  const title = article?.title || 'Field Notes on Scaling $0 to $25M';
  const category = (article?.category || 'GTM & Sales Leadership').toUpperCase();
  const readMeta = article
    ? `${article.wordCount} words • ${article.readTime}`
    : 'The Leese Effect';

  const titleFontSize = title.length > 72 ? 52 : title.length > 48 ? 60 : 68;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#fcfaf8',
          padding: '64px 72px',
          color: '#111111',
          border: '18px solid #f2ede3',
        }}
      >
        {/* Top Eyebrow */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: 18,
            letterSpacing: '0.18em',
            color: '#666666',
            fontFamily: 'sans-serif',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: '#111111',
              }}
            />
            <span>THE LEESE EFFECT • {category}</span>
          </div>
          <span style={{ letterSpacing: '0.08em', fontSize: 16 }}>{readMeta}</span>
        </div>

        {/* Main Editorial Headline */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            marginTop: 16,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              fontSize: titleFontSize,
              lineHeight: 1.08,
              fontFamily: 'Georgia, serif',
              color: '#111111',
              letterSpacing: '-0.02em',
            }}
          >
            {title}
          </div>
        </div>

        {/* Footer Author Strip */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(17,17,17,0.14)',
            paddingTop: 26,
            fontFamily: 'sans-serif',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 24, fontWeight: 600, color: '#111111' }}>
              Scott Leese
            </span>
            <span style={{ fontSize: 16, color: '#666666', marginTop: 4 }}>
              6x VP of Sales • 200+ Startups • 12 Unicorns • 15 Exits • 100% Inbound for 6+ Years
            </span>
          </div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 600,
              letterSpacing: '0.14em',
              color: '#111111',
            }}
          >
            SCOTTLEESE.COM/BLOG →
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
