import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
import { studioCatalog } from "../content/studio/catalog.ts";
import { studioShortLinkDestination } from "../lib/studio/short-links.ts";

const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "next/server") specifier = "next/server.js";
    if (specifier === "@/lib/tracking-config")
      specifier = new URL("../lib/tracking-config.ts", import.meta.url).href;
    if (specifier === "@/lib/studio/short-links")
      specifier = new URL("../lib/studio/short-links.ts", import.meta.url).href;
    return nextResolve(specifier, context);
  },
});
const { GET } = await import("../app/go/[[...segments]]/route.ts");
hooks.deregister();

function request(path) {
  return GET(new Request("http://127.0.0.1:3112/go/" + path));
}

for (const [key, source] of Object.entries({
  yt: "youtube",
  ig: "instagram",
  tt: "tiktok",
  th: "threads",
  fb: "facebook",
})) {
  test(`${key} 소개 링크는 지정된 채널로만 기록한다`, () => {
    const response = request(
      key + "?utm_source=other&next=https://example.com",
    );
    assert.equal(response.status, 302);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(
      response.headers.get("location"),
      `/?utm_source=${source}&utm_medium=social&utm_campaign=profile`,
    );
  });
}

test("첫 작품의 공개 1화, 공개 전 1화, 작품 없음에 맞춰 이동한다", () => {
  const catalog = structuredClone(studioCatalog);
  const [work] = catalog.works;
  const [episode] = work.episodes;
  // 1화 영상은 운영에서 환경 변수로 받는다 — 이 시험은 편 자료의 유튜브 ID만으로 공개 여부를 본다
  episode.mediaSource = undefined;
  const query =
    "?utm_source=tiktok&utm_medium=social&utm_campaign=post&utm_content=e1";
  episode.parts = [];
  assert.equal(
    studioShortLinkDestination("tt", "e1", catalog),
    "/works/" + work.slug + query,
  );
  assert.equal(
    studioShortLinkDestination("tt", "works/" + work.slug + "/1", catalog),
    "/?utm_source=tiktok&utm_medium=social&utm_campaign=post&utm_content=home",
  );
  episode.parts = [
    {
      number: 1,
      published: true,
      publishedAt: "2026-01-01",
      youtubeId: "abcdefghijk",
    },
  ];
  assert.equal(
    studioShortLinkDestination("tt", "e1", catalog),
    "/works/" + work.slug + "/1" + query,
  );
  assert.equal(
    studioShortLinkDestination("tt", "works/" + work.slug + "/1", catalog),
    "/works/" +
      work.slug +
      "/1" +
      query.replace("=e1", "=works-" + work.slug + "-1"),
  );
  assert.equal(
    studioShortLinkDestination("tt", "e1", { ...catalog, works: [] }),
    "/" + query,
  );
});

test("공개 경로만 허용하고 없는 경로와 안전하지 않은 경로는 홈으로 보낸다", () => {
  const query =
    "?utm_source=threads&utm_medium=social&utm_campaign=post&utm_content=";
  assert.equal(
    request("th/about?next=/terms").headers.get("location"),
    "/about" + query + "about",
  );
  for (const tail of [
    "missing",
    "//evil.com",
    "https:%2F%2Fevil.com",
    "..",
    "a/../about",
    "about%3F",
    "about#",
    "about?",
    "about\\",
    "%2Fabout",
  ]) {
    assert.equal(
      studioShortLinkDestination("th", tail),
      "/" + query + "home",
      tail,
    );
  }
  assert.equal(
    request("th/https:%2F%2Fevil.com").headers.get("location"),
    "/" + query + "home",
  );
  assert.equal(request("th/..").headers.get("location"), "/");
  assert.equal(request("xx").headers.get("location"), "/");
});

test("a001 프로필·콘텐츠·오류의 상태와 목적지를 보존한다", () => {
  const query =
    "?utm_source=youtube&utm_medium=social&utm_campaign=a001_aio_contents";
  for (const [path, location] of [
    ["a001/yt", "/contact" + query + "&utm_term=profile"],
    [
      "a001/c/ep1?s=yt&p=post&next=/about",
      "/contact" + query + "&utm_term=post&utm_content=ep1",
    ],
    ["a001/c/ep1?s=tt", "/contact"],
    ["a001/c/ep1?s=yt&s=ig", "/contact"],
    ["a001/%zz", "/contact"],
    ["%61001/%zz", "/contact"],
  ]) {
    const response = request(path);
    assert.equal(response.status, 307);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal(response.headers.get("location"), location);
  }
});
