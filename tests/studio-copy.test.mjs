import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { studioPeople, studioPartners } from "../lib/studio/catalog.ts";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const words = (value) => value.replace(/\s+/g, " ");
test("소개와 밥우성의 보호 문장 원문을 유지한다", () => {
  const about = words(read("app/(public)/about/page.tsx"));
  for (const line of [
    "숏폼 및 롱폼 드라마와 영화, 예능까지 제작합니다",
    "음악, 요리, K-뷰티 등 다양한 분야의 AI 인플루언서를 운영합니다",
  ]) assert.ok(about.includes(line), line);
  assert.equal(studioPeople().find(({ slug }) => slug === "babwoosung").intro, "집밥 요리를 다루는 인플루언서");
});

test("두 협업 방식과 광고 예시가 있고 시안 조작 요소와 임시 고리가 없다", () => {
  const brands = words(read("app/(public)/brands/page.tsx"));
  for (const line of ["작품 속 협찬", "AI 인플루언서 광고", "광고 표시와 함께 공개합니다", "표시 예시"]) assert.ok(brands.includes(line), line);
  assert.doesNotMatch(brands, /data-ph|폰 화면 보기|href="#"/);
  assert.deepEqual(studioPartners.map(({ inquiryUrl }) => inquiryUrl), ["https://ball-tail.com/contact/", "https://contents-clinic.com"]);
});
