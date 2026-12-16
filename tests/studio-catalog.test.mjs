import assert from "node:assert/strict";
import { test } from "node:test";
import { studioCatalog } from "../content/studio/catalog.ts";
import {
  episodeState,
  episodeLabel,
  publicPerson,
  recentStudioParts,
  studioCast,
  studioEpisode,
  studioPeople,
  studioSynopsis,
  studioWork,
} from "../lib/studio/catalog.ts";

const part = (number, values = {}) => ({
  number,
  published: true,
  publishedAt: "2020-01-01",
  youtubeId: "abcdefghijk",
  ...values,
});

test("초기 자료는 작품 하나, 예정 화 다섯, 계정 다섯, 게시 0", () => {
  assert.equal(studioCatalog.works.length, 1);
  assert.deepEqual(studioPeople().map(({ accountName }) => accountName), [
    "채이", "우성", "카샤", "도현", "세라",
  ]);
  const work = studioWork("ai-boyfriend");
  assert.equal(work.episodes.length, 5);
  assert.equal(studioEpisode(work, "01"), undefined);
  assert.equal(episodeLabel(work.episodes[0], true), "1화 공개 예정");
  assert.deepEqual(recentStudioParts(), []);
  assert.deepEqual(studioSynopsis(work), work.preReleaseSynopsis);
  assertNoPrivateNames(studioSynopsis(work).join("\n"));
  assert.equal(publicPerson("babwoosung"), undefined);
  assert.equal(publicPerson("sera"), undefined);
});

test("한 편을 더하면 화 상태, 홈의 최근 편과 채널에서 함께 확인한다", () => {
  const catalog = structuredClone(studioCatalog);
  const work = studioWork("ai-boyfriend", catalog);
  const episode = studioEpisode(work, "1");
  episode.parts.push(
    part(1, { instagramUrl: "https://www.instagram.com/reel/example/" }),
  );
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

test("결번, 중복, 미게시와 허용 목록 밖 링크는 공개 범위를 넓히지 않는다", () => {
  const episode = {
    ...studioWork("ai-boyfriend").episodes[0],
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

import { assertNoPrivateNames, privateNamePatterns } from "./support/private-names.mjs";

test("비공개 이름 검수는 HTML과 이스케이프된 문자열에서 표식을 찾는다", () => {
  const patterns = privateNamePatterns('["우성|카샤|도현|채이|세라|가상배역누리", "가상배역마루", "AI 세라"]');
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
