import type { Metadata } from "next";
import PodcastClient from "./PodcastClient";
import appearancesData from "@/data/podcast_appearances.json";
import { getLiveSocialReach } from "@/lib/socialSync";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}): Promise<Metadata> {
  const { page: rawPage } = await searchParams;
  const pageNum = Math.max(1, Number.parseInt(rawPage || "1", 10) || 1);
  const isPaginated = pageNum > 1;

  return {
    title: isPaginated
      ? `Podcasts & Guest Appearances — Page ${pageNum}`
      : "Podcasts — What's Your Story? & 100+ Guest Appearances",
    description:
      "Listen to Scott Leese on What's Your Story? and 100+ top B2B SaaS, startup sales, leadership, and founder podcasts.",
    alternates: {
      canonical: isPaginated ? `/podcast?page=${pageNum}` : "/podcast",
    },
  };
}

export default async function PodcastPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: rawPage } = await searchParams;
  const totalPages = Math.max(1, Math.ceil(appearancesData.length / PAGE_SIZE));
  const currentPage = Math.min(
    totalPages,
    Math.max(1, Number.parseInt(rawPage || "1", 10) || 1)
  );

  const social = getLiveSocialReach();

  return (
    <PodcastClient
      currentPage={currentPage}
      pageSize={PAGE_SIZE}
      totalReachPlus={social.totalPlus}
    />
  );
}
