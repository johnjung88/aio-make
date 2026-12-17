import {
  episodeHref,
  episodeState,
  personHref,
  publicPerson,
  studioPeople,
  studioWorks,
  workHref,
} from "./catalog.ts";

// app/sitemap.ts의 공개 경로 목록과 같은 규칙이다 — 한쪽을 바꾸면 다른 쪽도 맞춘다
// (사이트맵 파일은 드라마 공개 브랜치와 겹치지 않게 따로 둔다, 12/17)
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
