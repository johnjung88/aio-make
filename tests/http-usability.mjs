import assert from "node:assert/strict";
import { loopback } from "./studio-http.mjs";

const origin = loopback(process.argv[2]);
const html = async (path) => {
  const response = await fetch(origin + path, { redirect: "manual" });
  assert.equal(response.status, 200, path);
  return response.text();
};

const home = await html("/");
assert.match(home, /본문 바로가기/);
assert.match(home, /aria-controls="studio-drawer"/);
assert.match(home, /<details class="bizd">/);
assert.doesNotMatch(home, /<form\b|1화 공개 중|6편까지/);
const work = await html("/works/ai-boyfriend");
assert.equal((work.match(/class="er soon"/g) ?? []).length, 5);
assert.match(work, /href="\/contact\?kind=sponsorship&amp;work=ai-boyfriend"/);
const contact = await html("/contact?kind=sponsorship&work=ai-boyfriend");
assert.match(contact, /class="from"/);
assert.match(contact, /<input\b(?=[^>]*name="email")(?=[^>]*required)/);
assert.equal((contact.match(/type="radio"/g) ?? []).length, 4);
assert.match(contact, /개인정보처리방침/);
console.log("메인 · 작품 · 문의 공개 이용 흐름 통과");
