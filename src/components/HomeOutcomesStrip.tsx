'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CASE_STUDIES } from '@/data/caseStudies';

const FEATURED_SLUGS = ['dataflik', 'fivestars', 'highway'] as const;

export default function HomeOutcomesStrip() {
  const [activeVideo, setActiveVideo] = useState<{
    videoId: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    if (!activeVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeVideo]);

  const featured = FEATURED_SLUGS.map((slug) =>
    CASE_STUDIES.find((c) => c.slug === slug)
  ).filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <section data-track-section="home_outcomes" className="py-20 md:py-28 border-t border-black/[0.08]">
      <div className="container mx-auto px-6 max-w-5xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-sm text-[#111111]/45 mb-2">Selected client outcomes</p>
            <h2 className="text-3xl sm:text-4xl font-serif tracking-tight text-[#111111]">
              Real numbers from $1M to $25M+ teams.
            </h2>
          </div>
          <Link
            href="/case-studies"
            className="text-sm font-medium text-[#111111]/70 hover:text-[#111111] transition-colors shrink-0"
          >
            All 6 case studies &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featured.map((study) => (
            <div
              key={study.slug}
              className="bg-white rounded-lg border border-[#141413]/[0.09] p-6 sm:p-7 flex flex-col justify-between gap-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-[#141413]/20 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#6b665e] mb-4">
                  <span className="font-medium text-[#141413]">{study.company}</span>
                  <span>{study.timeframe}</span>
                </div>
                <div className="font-serif text-2xl text-[#141413] leading-snug mb-3">
                  {study.headlineMetric}
                </div>
                <p className="text-sm text-[#3d3a34] leading-relaxed">
                  {study.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-[#141413]/[0.07] flex items-center justify-between gap-3">
                <Link
                  href={`/case-studies/${study.slug}`}
                  className="text-sm font-medium text-[#141413] hover:opacity-70 transition-opacity"
                >
                  Read story &rarr;
                </Link>
                {study.videoId && (
                  <button
                    type="button"
                    data-track-cta={`watch_video_${study.slug}`}
                    onClick={() =>
                      setActiveVideo({
                        videoId: study.videoId!,
                        title: `${study.company} — ${study.personName}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#f0eee6] hover:bg-[#141413] text-[#141413] hover:text-[#faf9f5] text-xs font-medium cursor-pointer transition-colors"
                  >
                    <span>▶</span> Watch
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Video Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActiveVideo(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
        >
          <div
            className="w-full max-w-3xl bg-[#141413] rounded-xl border border-white/15 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
              <span className="text-sm text-white/85 font-medium">
                {activeVideo.title}
              </span>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                className="text-xs text-white/60 hover:text-white px-2.5 py-1 rounded-md hover:bg-white/10 cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo.videoId}?autoplay=1`}
                title={activeVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
