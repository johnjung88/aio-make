import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const routes = JSON.parse(readFileSync(new URL("./fixtures/legacy-routes.json", import.meta.url)));

test("기존 사이트맵은 42개 고유 경로이며 처리 기준을 모두 지정한다", () => {
  assert.equal(routes.sitemap.length, 42);
  assert.equal(routes.sitemap.filter(({ status }) => status === 200).length, 5);
  assert.equal(routes.sitemap.filter(({ status }) => status === 301).length, 37);
  const paths = [...routes.sitemap, ...routes.additional].map(({ path }) => path);
  paths.push(...routes.missing);
  assert.equal(new Set(paths).size, paths.length);
  for (const { path, status, location } of [...routes.sitemap, ...routes.additional]) {
    assert.match(path, /^\/(?!\/)/);
    if (status === 301 || status === 307) assert.match(location, /^\/(?!\/)/);
  }
});

import { campaignQuery, legacyDestination } from "../lib/redirects.ts";
import { shortLinkDestination } from "../lib/tracking-config.ts";

test("기존 주소와 별칭은 최종 목적지 한 번으로 이동하고 미등록 주소는 통과한다", () => {
  for (const { path, status, location } of [...routes.sitemap, ...routes.additional]) {
    if (status === 307) {
      assert.equal(legacyDestination(path), null, path);
      assert.equal(shortLinkDestination(path.slice(4).split("/"), new URLSearchParams()), location);
    } else {
      assert.equal(legacyDestination(path), location ?? null, path);
      if (location) assert.equal(legacyDestination(location), null, location);
    }
  }
  for (const path of routes.missing) assert.equal(legacyDestination(path), null, path);
});

test("기존 주소는 유입 값만 보존하며 옛 목적과 개인정보를 넘기지 않는다", () => {
  const params = new URLSearchParams("utm_source=instagram&utm_term=봄&service=webtoon&plan=old&email=test&gclid=example");
  assert.deepEqual(Object.fromEntries(new URLSearchParams(campaignQuery(params))), {
    utm_source: "instagram", utm_term: "봄", gclid: "example",
  });
});
