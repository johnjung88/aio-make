import assert from "node:assert/strict";
import { test } from "node:test";
import { studioCatalog } from "../content/studio/catalog.ts";
import { media } from "./fixtures/studio-episode-media.mjs";
import {
  episodeState,
  episodeLabel,
  firstEpisodeRelease,
  publicPerson,
  recentStudioParts,
  studioCast,
  studioEpisode,
  studioPeople,
  studioSynopsis,
  studioWork,
  upcomingParts,
} from "../lib/studio/catalog.ts";

const part = (number, values = {}) => ({
  number,
  published: true,
  publishedAt: "2020-01-01",
  youtubeId: "abcdefghijk",
  ...values,
});

test("초기 자료는 작품 하나, 1화 일정 14편, 계정 다섯, SNS 게시 0", () => {
  assert.equal(studioCatalog.works.length, 1);
  assert.deepEqual(
    studioPeople().map(({ accountName }) => accountName),
    ["채이", "우성", "카샤", "도현", "세라"],
  );
  const work = studioWork("ai-boyfriend");
  assert.equal(work.episodes.length, 5);
  assert.equal(studioEpisode(work, "01"), undefined);
  assert.equal(work.episodes[0].parts.length, 14);
  assert.deepEqual(recentStudioParts(studioCatalog, "instagram"), []);
  assert.deepEqual(recentStudioParts(studioCatalog, "youtube"), []);
  assert.deepEqual(
    studioSynopsis({ ...work, episodes: [] }),
    work.preReleaseSynopsis,
  );
  assertNoPrivateNames(studioSynopsis(work).join("\n"));
  assert.equal(publicPerson("babwoosung"), undefined);
  assert.equal(publicPerson("sera"), undefined);
});

test("한 편을 더하면 화 상태, 홈의 최근 편과 채널에서 함께 확인한다", () => {
  const catalog = structuredClone(studioCatalog);
  const work = studioWork("ai-boyfriend", catalog);
  const episode = studioEpisode(work, "1");
  delete episode.mediaSource;
  episode.parts = [
    part(1, { instagramUrl: "https://www.instagram.com/reel/example/" }),
  ];
  assert.equal(episodeLabel(episode), "공개 중 · 1편까지");
  assert.equal(recentStudioParts(catalog, "youtube").length, 1);
  assert.equal(recentStudioParts(catalog, "instagram").length, 1);
  assert.deepEqual(recentStudioParts(catalog, "tiktok"), []);
  work.cast.push({
    name: "1화 인물",
    description: "",
    firstEpisode: 1,
    approved: true,
  });
  assert.equal(studioCast(work).length, 1);
  assert.deepEqual(studioSynopsis(work), work.synopsis);
});

test("사이트와 SNS 일정 14편은 한국 시각에 맞고 안 열린 편에는 공개 시각만 낸다", (t) => {
  t.after(() => delete process.env.STUDIO_EPISODE_MEDIA);
  process.env.STUDIO_EPISODE_MEDIA = JSON.stringify(media);
  const episode = studioWork("ai-boyfriend").episodes[0];
  assert.equal(episode.title, "7년간의 마침표");
  assert.equal(episode.parts.length, 14);
  for (const [index, row] of episode.parts.entries()) {
    const number = index + 1;
    assert.equal(row.number, number);
    // 의장 12/18: 1 · 2편 사이트 02:00 · 1편 SNS 02:10(실제 게시) · 2편부터 SNS 매일 19:30
    assert.equal(
      row.publishedAt,
      number <= 2
        ? "2026-12-18T02:00:00+09:00"
        : `2026-12-${15 + number}T19:30:00+09:00`,
    );
    assert.equal(
      row.snsScheduledAt,
      number === 1
        ? "2026-12-18T02:10:00+09:00"
        : `2026-12-${16 + number}T19:30:00+09:00`,
    );
  }
  // 의장 12/18 02:3x 「사이트 공개일만 써라」: 안 열린 편은 번호와 사이트 공개 시각만
  const upcoming = upcomingParts(
    episode,
    Date.parse("2026-12-18T19:29:59+09:00"),
  );
  assert.deepEqual(
    upcoming.map(({ number }) => number),
    [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
  );
  for (const row of upcoming)
    assert.deepEqual(Object.keys(row).sort(), ["number", "publishedAt"]);
  assert.doesNotMatch(
    JSON.stringify(upcoming),
    /https?:|thumbnail|siteVideoUrl/,
  );
  assert.deepEqual(
    episodeState(episode, Date.parse("2026-12-18T19:30:00+09:00")).parts.map(
      ({ number }) => number,
    ),
    [1, 2, 3],
  );
});

test("인스타 · 틱톡 주소는 그 편 SNS 게시 시각부터 채널 칸에 나오고 다른 주소는 막는다", (t) => {
  t.after(() => delete process.env.STUDIO_EPISODE_MEDIA);
  process.env.STUDIO_EPISODE_MEDIA = JSON.stringify(media);
  const episode = studioWork("ai-boyfriend").episodes[0];
  const sns = Date.parse(episode.parts[2].snsScheduledAt);
  const third = (now) =>
    episodeState(episode, now).parts.find(({ number }) => number === 3);
  assert.equal(third(sns - 1).instagramUrl, undefined);
  assert.equal(third(sns - 1).tiktokUrl, undefined);
  assert.equal(third(sns).instagramUrl, media[2].instagramUrl);
  assert.equal(third(sns).tiktokUrl, media[2].tiktokUrl);
  // 1편은 12/18 02:10에 이미 게시됨 — 세 채널 칸 모두 1편이 나온다
  for (const platform of ["instagram", "youtube", "tiktok"]) {
    const items = recentStudioParts(undefined, platform);
    assert.ok(
      items.some(({ part }) => part.number === 1),
      platform,
    );
  }
  assert.ok(
    recentStudioParts(undefined, "tiktok").every(({ part }) => part.tiktokUrl),
  );
  process.env.STUDIO_EPISODE_MEDIA = JSON.stringify(
    media.map((row) =>
      row.number === 3
        ? {
            ...row,
            instagramUrl: "https://instagram.example/reel/x/",
            tiktokUrl: "https://www.tiktok.com/@aiomakestudio/video/1?x=1",
          }
        : row,
    ),
  );
  assert.equal(third(sns).instagramUrl, undefined);
  assert.equal(third(sns).tiktokUrl, undefined);
  assert.equal(third(sns).youtubeId, media[2].youtubeId);
});

test("1화의 유효한 첫 공개 시각 전까지만 대기 화면을 열 수 있다", () => {
  const work = studioWork("ai-boyfriend");
  const first = work.episodes[0];
  const boundary = Date.parse("2026-12-18T02:00:00+09:00");
  assert.equal(firstEpisodeRelease(first, boundary - 1), boundary);
  assert.equal(firstEpisodeRelease(first, boundary), undefined);
  assert.equal(
    firstEpisodeRelease({ ...first, number: 2 }, boundary - 1),
    undefined,
  );
  assert.equal(
    firstEpisodeRelease({ ...first, parts: [] }, boundary - 1),
    undefined,
  );
  const invalid = {
    ...first,
    parts: [part(1, { publishedAt: "잘못된 날짜" })],
  };
  assert.equal(firstEpisodeRelease(invalid, boundary - 1), undefined);
});

test("공개 시각이 되면 그 편은 예정 목록에서 빠지고 잘못된 편은 넣지 않는다", () => {
  const episode = studioWork("ai-boyfriend").episodes[0];
  const third = Date.parse("2026-12-18T19:30:00+09:00");
  assert.equal(upcomingParts(episode, third - 1)[0].number, 3);
  assert.equal(upcomingParts(episode, third)[0].number, 4);
  assert.deepEqual(
    upcomingParts(episode, Date.parse("2026-12-29T19:30:00+09:00")),
    [],
  );
  const future = "2099-01-01T19:30:00+09:00";
  const odd = {
    ...episode,
    parts: [
      part(2, { publishedAt: future }),
      part(2, { publishedAt: future }),
      part(3, { publishedAt: "잘못된 날짜" }),
      part(4, { publishedAt: future, published: false }),
      part(5, { publishedAt: future }),
    ],
  };
  assert.deepEqual(upcomingParts(odd, third), [
    { number: 5, publishedAt: future },
  ]);
});

test("결번, 중복, 미게시와 허용 목록 밖 링크는 공개 범위를 넓히지 않는다", () => {
  const episode = {
    ...studioWork("ai-boyfriend").episodes[0],
    mediaSource: undefined,
    expectedParts: 3,
    parts: [
      part(3),
      part(1),
      part(4),
      part(4),
      part(5, { published: false }),
      part(6, { instagramUrl: "https://www.instagram.com.example.com/p/123" }),
      part(7, { publishedAt: "2999-01-01" }),
    ],
    fullVideo: part(1),
  };
  assert.deepEqual(
    episodeState(episode).parts.map(({ number }) => number),
    [1, 3],
  );
  assert.equal(episodeState(episode).consecutive, 1);
  assert.equal(episodeState(episode).fullVideo, undefined);
  episode.parts.push(part(2));
  assert.equal(episodeState(episode).status, "complete");
  const horizontal = {
    ...studioWork("ai-boyfriend"),
    aspect: "horizontal",
    episodes: [episode],
  };
  assert.equal(
    studioWork(horizontal.slug, { ...studioCatalog, works: [horizontal] })
      .aspect,
    "horizontal",
  );
});

test("미공개 계정, 유사 외부 주소, 중복 게시물은 인물 상세를 열지 않는다", () => {
  const catalog = structuredClone(studioCatalog);
  const person = catalog.people.find(({ slug }) => slug === "babwoosung");
  person.exposure = "profile";
  person.detailReady = true;
  person.posts = Array.from({ length: 6 }, (_, i) => ({
    url: "https://www.instagram.com/p/test-" + i + "/",
    approved: true,
    publishedAt: "2020-01-01",
    thumbnail: person.portrait,
  }));
  person.posts.push(person.posts[0]);
  assert.equal(publicPerson(person.slug, catalog), undefined);
  person.posts.push({
    ...person.posts[0],
    url: "https://www.instagram.com/reel/seventh/",
  });
  assert.equal(publicPerson(person.slug, catalog).slug, person.slug);
  person.exposure = "hidden";
  assert.equal(studioPeople(catalog).length, 4);
  assert.equal(publicPerson(person.slug, catalog), undefined);
});

import {
  assertNoPrivateNames,
  privateNamePatterns,
} from "./support/private-names.mjs";

test("비공개 이름 검수는 HTML과 이스케이프된 문자열에서 표식을 찾는다", () => {
  const patterns = privateNamePatterns(
    '["우성|카샤|도현|채이|세라|가상배역누리", "가상배역마루", "AI 세라"]',
  );
  assertNoPrivateNames('<img alt="우성 카샤 도현 채이 세라">', patterns);
  assert.throws(
    () => assertNoPrivateNames('<img alt="가상배역누리">', patterns),
    /비공개 이름 노출 횟수/,
  );
  assert.throws(
    () => assertNoPrivateNames(String.raw`"\uac00상배역마루"`, patterns),
    /비공개 이름 노출 횟수/,
  );
  assert.throws(
    () => assertNoPrivateNames("AI 세라", patterns),
    /비공개 이름 노출 횟수/,
  );
});

test("공개 계정 다섯의 인스타그램 주소를 대조한다", () => {
  assert.deepEqual(
    studioPeople().map((person) => person.profileUrl),
    [
      "https://www.instagram.com/songs.at.11pm/",
      "https://www.instagram.com/babwoosung/",
      "https://www.instagram.com/kasiarumieniec/",
      "https://www.instagram.com/editor.dohyun/",
      "https://www.instagram.com/again.sera/",
    ],
  );
  assert.ok(studioPeople().every((person) => person.posts.length === 0));
});

test("1화 전체 영상은 12/30 19:30부터 열린다", async () => {
  const episode = studioCatalog.works[0].episodes[0];
  const before = process.env.STUDIO_EPISODE_MEDIA;
  process.env.STUDIO_EPISODE_MEDIA = JSON.stringify(
    Array.from({ length: 14 }, (_, index) => ({
      number: index + 1,
      youtubeId: "abcdefghijk",
    })),
  );
  try {
    assert.equal(
      episodeState(episode, Date.parse("2026-12-30T19:29:59+09:00")).fullVideo,
      undefined,
    );
    assert.equal(
      episodeState(episode, Date.parse("2026-12-30T19:30:00+09:00")).fullVideo
        ?.youtubeId,
      "gNg7-7erfC8",
    );
  } finally {
    if (before === undefined) delete process.env.STUDIO_EPISODE_MEDIA;
    else process.env.STUDIO_EPISODE_MEDIA = before;
  }
});
