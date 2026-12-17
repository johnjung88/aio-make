import type { MetadataRoute } from "next";
import { indexable, siteUrl } from "@/lib/metadata";
import {
  episodeHref,
  episodeState,
  personHref,
  publicPerson,
  studioPeople,
  studioWorks,
  workHref,
} from "@/lib/studio/catalog";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  const works = studioWorks();
  const paths = [
    "/",
    "/about",
    "/influencers",
    "/brands",
    "/contact",
    "/privacy",
    "/terms",
    ...(works.length > 1 ? ["/works"] : []),
    ...works.flatMap((work) => [
      workHref(work.slug),
      ...work.episodes
        .filter((episode) => episodeState(episode).status !== "planned")
        .map((episode) => episodeHref(work.slug, episode.number)),
    ]),
    ...studioPeople()
      .filter((person) => publicPerson(person.slug))
      .map((person) => personHref(person.slug)),
  ];
  return paths.map((path) => ({
    url: siteUrl + path,
    changeFrequency: "monthly",
  }));
}
