import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync, readFileSync } from "node:fs";
import {
  pageMetadata,
  siteDescription,
  siteName,
  siteUrl,
} from "../lib/metadata.ts";
import { organizationSchema, websiteSchema } from "../lib/seo.ts";
import { assertNoPrivateNames } from "./support/private-names.mjs";

test("스튜디오 검색·공유 정보에는 기존 가격 대신 실제 브랜드와 주소가 들어간다", () => {
  assert.equal(siteName, "AIO MAKE STUDIO");
  assert.match(siteDescription, /AI 인플루언서/);
  const meta = pageMetadata(
    "브랜드 협업",
    "두 가지 협업 방법을 알아보세요.",
    "/brands",
  );
  assert.equal(meta.description, "두 가지 협업 방법을 알아보세요");
  assert.equal(meta.alternates.canonical, siteUrl + "/brands");
  assert.equal(
    meta.openGraph.images[0].url,
    siteUrl + "/studio/share-card.png",
  );
  assert.equal(meta.twitter.images[0].url, meta.openGraph.images[0].url);
  assert.deepEqual(organizationSchema.sameAs, [
    "https://www.instagram.com/aio.make.studio/",
    "https://www.youtube.com/@aio.make.studio",
    "https://www.tiktok.com/@aiomakestudio",
    "https://www.threads.com/@aio.make.studio",
  ]);
  assert.equal(websiteSchema.publisher["@id"], organizationSchema["@id"]);
});

test("공개 검색 자료에는 폐지된 주소·검토용 URL·비공개 인물이 들어가지 않는다", () => {
  for (const path of ["app/sitemap.ts", "app/llms.txt/route.ts"]) {
    const text = readFileSync(path, "utf8");
    assert.doesNotMatch(
      text,
      /\/(content|marketing|lab|work)["/]|\bpricing\b|review\.ts|studioLocalReview/,
    );
    assert.match(text, /\bindexable\b/);
    assertNoPrivateNames(text);
  }
  for (const path of [
    "public/social/main-seo2.jpg",
    "public/quote-service-detail/index.html",
    "public/lab-renewal/sources.json",
    "public/studio/phone_full.jpg",
  ]) {
    assert.equal(existsSync(path), false, path);
  }
  assert.match(readFileSync("app/robots.ts", "utf8"), /disallow: "\/"/);
  assert.ok(existsSync("public/studio/share-card.png"));
});
