import { pageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { EpisodePlayer } from "@/components/studio/episode-player";
import { episodeState, studioEpisode, studioWork } from "@/lib/studio/catalog";
import { studioLocalReview } from "@/lib/studio/review";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ work: string; episode: string }>;
  searchParams: Promise<{ part?: string | string[] }>;
};

export async function generateMetadata({ params }: Props) {
  const { work: slug, episode: number } = await params;
  const work = studioWork(slug);
  const item = work && studioEpisode(work, number);
  if (!work || !item || episodeState(item).status === "planned")
    return { robots: { index: false, follow: false } };
  return pageMetadata(
    work.title +
      " " +
      item.number +
      "화" +
      (item.title ? " · " + item.title : ""),
    item.summary?.[0] ?? work.synopsis[0] ?? work.genre,
    "/works/" + work.slug + "/" + item.number,
  );
}

export default async function EpisodePage({ params, searchParams }: Props) {
  const keys = await params;
  const work = studioWork(keys.work);
  if (!work) notFound();
  const item = studioEpisode(work, keys.episode);
  if (
    !item ||
    (episodeState(item).status === "planned" &&
      !(item.stage === "in-production" && (await studioLocalReview())))
  )
    notFound();
  return (
    <EpisodePlayer
      work={work}
      episode={item}
      requested={(await searchParams).part}
    />
  );
}
