import {
  episodeHref,
  episodeState,
  personHref,
  publicPerson,
  studioPeople,
  studioWorks,
  workHref,
} from "./catalog.ts";

export function publicStudioPaths(catalog?: Parameters<typeof studioWorks>[0]) {
  const works = studioWorks(catalog);
  return [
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
    ...studioPeople(catalog)
      .filter((person) => publicPerson(person.slug, catalog))
      .map((person) => personHref(person.slug)),
  ];
}
