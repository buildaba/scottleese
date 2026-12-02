"use client";

import { useState } from "react";

interface VideoItem {
  name: string;
  company: string;
  plan: "Complete" | "Enterprise AE Coaching";
  outcome: string;
  videoId: string;
  avatarUrl: string;
  thumbUrl: string;
}

const VIDEO_TESTIMONIALS: VideoItem[] = [
  {
    name: "Mark Fleming",
    company: "DataFlik",
    plan: "Complete",
    outcome: "$2M → $6.9M ARR trajectory in 6 months after replacing spreadsheets with a full GTM & CRM engine.",
    videoId: "jZFGiWE1738",
    avatarUrl: "/images/site/fleming-4ef712.jpg",
    thumbUrl: "/images/site/markfleming-61c13a.png",
  },
  {
    name: "Michael Caney",
    company: "Highway",
    plan: "Complete",
    outcome: "Scaled from a handful to 900+ enterprise customers while fixing CRM hygiene ahead of fundraising.",
    videoId: "TD7YgfmHN0w",
    avatarUrl: "/images/site/1654720445082-4b1567.jpg",
    thumbUrl: "/images/site/hqdefault-1--6b7bb0.jpg",
  },
  {
    name: "Tony Guarascio",
    company: "Constrafor",
    plan: "Complete",
    outcome: "CRO — Directly contributed to profitability across transactional through slow-moving enterprise motions.",
    videoId: "6cWlGSWhpxI",
    avatarUrl: "/images/site/guarascio-63b8d2.jpg",
    thumbUrl: "/images/site/hqdefault-166f01.jpg",
  },
  {
    name: "Tom Curee",
    company: "Qued",
    plan: "Complete",
    outcome: "CEO — “One of the best ROI decisions we’ve made — went from figuring it out to a repeatable system.”",
    videoId: "thkSyCtxbWI",
    avatarUrl: "/images/site/1728411660811-061f53.jpg",
    thumbUrl: "/images/site/thksyctxbwi_maxresdefault-dc3c72.jpg",
  },
  {
    name: "Michael Worden",
    company: "Right-Sized Inventory",
    plan: "Complete",
    outcome: "CEO — Rebuilt the front-end GTM & CRM engine in 6 months (“Scott doesn’t pull punches”).",
    videoId: "Y7dMCxwg4no",
    avatarUrl: "/images/site/1744260521433-24c0e0.jpg",
    thumbUrl: "/images/site/hqdefault-1--44ef56.jpg",
  },
  {
    name: "Alan Ismaj",
    company: "Rippling",
    plan: "Enterprise AE Coaching",
    outcome: "Foundational Enterprise AE — Coached on live deal reviews & call execution to hit President’s Club.",
    videoId: "C5n95aXL2q4",
    avatarUrl: "/images/site/1669071616044-40814a.jpg",
    thumbUrl: "/images/site/maxresdefault-96aefb.jpg",
  },
  {
    name: "Rob Reyes",
    company: "Mixpanel",
    plan: "Enterprise AE Coaching",
    outcome: "Enterprise AE — Personal sales coaching on discovery discipline, deal control, and closing consistency.",
    videoId: "OAsMNRxzVtE",
    avatarUrl: "/images/site/1652649096401-2b9461.jpg",
    thumbUrl: "/images/site/0-1--cb5d19.jpg",
  },
];

export default function VideoTestimonials() {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {VIDEO_TESTIMONIALS.map((item) => {
        const isPlaying = activeVideoId === item.videoId;
        return (
          <div
            key={item.videoId}
            className="bg-white rounded-lg border border-[#141413]/[0.09] p-5 flex flex-col justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
          >
            <div>
              <div className="relative aspect-video bg-[#141413] rounded-md mb-5 overflow-hidden">
                {isPlaying ? (
                  <iframe
                    src={`https://www.youtube.com/embed/${item.videoId}?autoplay=1`}
                    title={`${item.name} - ${item.company} Testimonial`}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveVideoId(item.videoId)}
                    className="group relative w-full h-full block text-left cursor-pointer"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbUrl}
                      alt={`${item.name} from ${item.company}`}
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-[1.02] transition-all duration-300"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                      <div className="w-11 h-11 rounded-full bg-white/95 text-[#141413] flex items-center justify-center shadow-md group-hover:bg-[#141413] group-hover:text-white transition-colors">
                        <span className="ml-0.5 text-sm">▶</span>
                      </div>
                    </div>
                  </button>
                )}
              </div>

              <p className="text-sm text-[#3d3a34] leading-relaxed mb-5">
                {item.outcome}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#141413]/[0.07]">
              <div className="flex items-center gap-3 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.avatarUrl}
                  alt={item.name}
                  className="w-9 h-9 rounded-full object-cover ring-1 ring-[#141413]/10 shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-medium text-sm text-[#141413] truncate">{item.name}</div>
                  <div className="text-xs text-[#6b665e] truncate">
                    {item.company}
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[#f0eee6] text-[11px] text-[#3d3a34] font-medium shrink-0">
                {item.plan === "Complete" ? "Complete" : "Coaching"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
