import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { checkStudioSeo } from "./seo-http.mjs";

const routes = JSON.parse(
  readFileSync(new URL("./fixtures/legacy-routes.json", import.meta.url)),
);
export function loopback(value = "http://127.0.0.1:3100") {
  const url = new URL(value);
  assert.ok(
    ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname) &&
      url.protocol === "http:" &&
      !url.username &&
      !url.password,
    "로컬 시험 주소만 허용합니다",
  );
  return url.origin;
}

export async function checkStudioHttp(origin) {
  const failures = [];
  const legacy = [...routes.sitemap, ...routes.additional].filter(
    ({ status }) => status === 301,
  );
  const trailing = legacy.map(({ path, location }) => ({
    path: path + "/?utm_source=instagram&gclid=test-click&service=old",
    status: 301,
    location: location + "?utm_source=instagram&gclid=test-click",
  }));
  const canonical = [
    "/about", "/contact", "/privacy", "/terms", "/brands", "/influencers",
    "/works/ai-boyfriend", "/studio/share-card.png", "/robots.txt",
    "/admin/login", "/api/admin/inquiries", "/go/a001/ig",
  ].map((path) => ({
    path: path + "/?keep=1",
    status: 308,
    location: path + "?keep=1",
  }));
  const suite = [
    ...routes.sitemap,
    ...routes.additional,
    ...trailing,
    ...canonical,
    ...routes.missing.map((path) => ({ path, status: 404 })),
    { path: "/works", status: 307, location: "/works/ai-boyfriend" },
    {
      path: "/works?utm_source=instagram&utm_term=spring&gclid=test&fbclid=test-fb&NaPm=a%7Cb&email=ignore&service=old",
      status: 307,
      location: "/works/ai-boyfriend?utm_source=instagram&utm_term=spring&gclid=test&fbclid=test-fb&NaPm=a%7Cb",
    },
    { path: "/studio/share-card.png", status: 200 },
    { path: "/admin/login", status: 200 },
    { path: "/admin", status: 307, location: "/admin/login" },
    { path: "/api/admin/inquiries", status: 401 },
    { path: "/works/ai-boyfriend/1?review=1", status: 200 },
    { path: "/influencers/babwoosung?review=1", status: 404 },
    { path: "/influencers/sera", status: 404 },
    { path: "/assets/phone_full.jpg", status: 404 },
    {
      path: "/content/contact?utm_source=instagram&service=ad&plan=old",
      status: 301,
      location: "/contact?utm_source=instagram",
    },
  ];
  for (const { path, status, location } of suite) {
    try {
      const res = await fetch(origin + path, {
        redirect: "manual",
      });
      assert.equal(res.status, status);
      if (location) {
        const url = new URL(res.headers.get("location"), origin);
        assert.equal(url.pathname + url.search, location);
      } else {
        assert.equal(res.headers.get("location"), null);
      }
    } catch (error) {
      failures.push({ path, error: error.message });
    }
  }
  const search = await checkStudioSeo(origin);
  failures.push(...search.filter((result) => !result.pass));
  const result = {
    passed: suite.length + search.length - failures.length,
    failed: failures,
  };
  console.log(JSON.stringify(result, null, 2));
  assert.equal(failures.length, 0, "스튜디오 HTTP 검사");
  return result;
}

export async function checkLocalInquiries(origin) {
  const username = process.env.AIO_QA_USERNAME;
  const password = process.env.AIO_QA_PASSWORD;
  assert.ok(username && password, "로컬 검증 계정 환경변수가 필요합니다");
  const request = (path, method = "GET", data, headers = {}) =>
    fetch(origin + path, {
      method,
      redirect: "manual",
      headers: {
        ...(data === undefined ? {} : { Origin: origin, "Content-Type": "application/json" }),
        ...headers,
      },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
  const post = (path, data, source = origin) =>
    request(path, "POST", data, { Origin: source });
  for (const path of ["/api/admin/inquiries", "/api/admin/entries", "/api/admin/analytics"]) {
    assert.equal((await request(path)).status, 401);
  }
  assert.equal((await request("/admin")).status, 307);
  assert.equal(
    (await post("/api/admin/login", { username, password }, "https://invalid.example")).status,
    403,
  );
  assert.equal(
    (await post("/api/admin/login", { username, password: password + "-wrong" })).status,
    401,
  );
  const login = await post("/api/admin/login", { username, password });
  assert.equal(login.status, 200);
  const setCookie = login.headers.get("set-cookie") ?? "";
  assert.ok(/^aio_admin_session=[^;]+;/i.test(setCookie), "관리자 쿠키 이름");
  assert.ok(/;\s*HttpOnly\b/i.test(setCookie), "관리자 쿠키 HttpOnly");
  assert.ok(/;\s*SameSite=Strict\b/i.test(setCookie), "관리자 쿠키 SameSite");
  assert.ok(/;\s*Path=\/(?:;|$)/i.test(setCookie), "관리자 쿠키 경로");
  const Cookie = setCookie.split(";")[0];
  const get = (path) => request(path, "GET", undefined, { Cookie });
  const state = await (await get("/api/admin/inquiry-status")).json();
  assert.equal(state.storage, "이 PC의 로컬 저장소");
  const first = {
    formId: "studio_contact",
    kind: "sponsorship",
    work: "ai-boyfriend",
    name: "스튜디오 로컬 통합 검증",
    email: "studio-test@example.test",
    org: "",
    tel: "",
    body: "스튜디오 로컬 통합 검증 문의입니다",
    website: "",
    consent: true,
    idempotencyKey: randomUUID(),
    attribution: {
      landingPath: "/works/ai-boyfriend",
      submitPath: "/contact",
      referrer: "",
      utm: {},
    },
  };
  assert.equal(
    (await post("/api/contact", first, "https://invalid.example")).status,
    403,
  );
  assert.equal(
    (await post("/api/contact", { ...first, email: "" })).status,
    400,
  );
  const response = await post("/api/contact", first);
  assert.equal(response.status, 201);
  const { data } = await response.json();
  assert.equal(data.inquiryId, first.idempotencyKey);
  const retry = await post("/api/contact", first);
  assert.equal(retry.status, 200);
  assert.equal((await retry.json()).data.duplicate, true);
  assert.equal(
    (await post("/api/contact", { ...first, body: "스튜디오 로컬 변경 검수" }))
      .status,
    409,
  );
  const legacy = {
    name: "스튜디오 로컬 이전 문의",
    email: "former-test@example.test",
    company: "",
    phone: "",
    message: "스튜디오 로컬 이전 요청 검증입니다",
    consent: true,
    website: "",
    division: "video",
    service: "webtoon",
    formId: "content_contact",
    purpose: "other",
    idempotencyKey: randomUUID(),
    attribution: { ...first.attribution, submitPath: "/content/contact" },
  };
  assert.equal((await post("/api/contact", legacy)).status, 201);
  const detail = await (
    await get("/api/admin/inquiries/" + data.inquiryId)
  ).json();
  assert.equal(detail.item.leads.source_meta.kind, "sponsorship");
  assert.equal(detail.item.leads.source_meta.target.slug, "ai-boyfriend");
  assert.ok(
    ["pending", "sending", "sent"].includes(detail.item.notification_state),
  );
  const old = await (
    await get("/api/admin/inquiries/" + legacy.idempotencyKey)
  ).json();
  assert.equal(old.item.leads.source_meta.service, "webtoon");
  const list = await (await get("/api/admin/inquiries")).json();
  assert.equal(list.connected, true);
  const listed = list.items.find((item) => item.id === data.inquiryId);
  assert.equal(listed?.leads.source_meta.target.label, detail.item.leads.source_meta.target.label);
  const note = "로컬 HTTP 검증 상담 메모";
  const changed = await request("/api/admin/inquiries", "PATCH", {
    id: data.inquiryId, status: "replied", note,
  }, { Cookie });
  assert.equal(changed.status, 200);
  const updated = await (await get("/api/admin/inquiries/" + data.inquiryId)).json();
  assert.equal(updated.item.status, "replied");
  assert.ok(updated.notes.some((item) =>
    item.content === note && item.role === "admin" && item.metadata?.to === "replied",
  ));
  const csv = await (await get("/api/admin/inquiries?format=csv")).text();
  assert.match(csv, /"sponsorship","작품 속 협찬","work","ai-boyfriend"/);
  assert.match(csv, /"video","webtoon"/);
  const backup = await (await get("/api/admin/local-data?format=csv")).text();
  assert.match(backup, /문의 종류/);
  assert.match(backup, /작품 속 협찬/);
  const logout = await request("/api/admin/logout", "POST", {}, { Cookie });
  assert.equal(logout.status, 200);
  const expired = logout.headers.get("set-cookie") ?? "";
  assert.ok(/^aio_admin_session=;.*(?:Max-Age=0|Expires=Thu, 01 Jan 1970)/i.test(expired), "관리자 쿠키 만료");
  assert.equal((await request("/api/admin/inquiries", "GET", undefined, {
    Cookie: expired.split(";")[0],
  })).status, 401);
  console.log("로컬 문의 8개 흐름 통과 · 비인증 차단, 로그인·쿠키, v2 접수·중복·충돌, v1 접수, 목록·상세, 상태·메모, CSV, 로그아웃");
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const origin = loopback(process.argv[2]);
  await checkStudioHttp(origin);
  if (process.argv.includes("--inquiries")) await checkLocalInquiries(origin);
}
