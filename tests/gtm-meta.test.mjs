import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import * as jsx from "react/jsx-runtime";
import {
  analyticsAllowed,
  gtmId,
  gtmSnippet,
  trackLegacyLead,
} from "../lib/analytics-config.ts";
import {
  sendMetaLead,
  META_TIMEOUT_MS,
  META_GRAPH_API_VERSION,
} from "../lib/meta-conversions.ts";
import { track, trackFormStart, trackLead } from "../lib/tracking-events.ts";
import { studioContactResponse } from "../lib/studio/contact-response.ts";
import { studioInquiryOptions } from "../lib/studio/inquiry.ts";

const id = "11111111-1111-4111-8111-111111111111";
const receipt = { inquiryId: id, duplicate: false };
test("GTM does not add noscript or request headers to the root", () => {
  assert.equal(existsSync("components/gtm-noscript.tsx"), false);
  const layout = readFileSync("app/layout.tsx", "utf8");
  assert.match(layout, /export default function RootLayout\(/);
  assert.doesNotMatch(layout, /GtmNoscript|next\/headers/);
  assert.ok(
    !readFileSync("middleware.ts", "utf8").includes("x-aio-tracking-path"),
  );
});
test("metadata is sent in head for every user agent", () => {
  // 11/01 P-1101-14: 스트리밍이면 일반 브라우저·Googlebot에서 title·description이 body로 빠졌다
  assert.match(
    readFileSync("next.config.ts", "utf8"),
    /htmlLimitedBots: \/\.\*\//,
  );
});
test("preview deployments do not save inquiries or send Meta leads", () => {
  assert.match(
    readFileSync("app/api/contact/route.ts", "utf8"),
    /process\.env\.VERCEL_ENV === "preview" \|\|/,
  );
  assert.match(
    readFileSync("lib/meta-conversions.ts", "utf8"),
    /process\.env\.VERCEL_ENV === "preview"/,
  );
});
function globalValue(t, key, value) {
  const before = Object.getOwnPropertyDescriptor(globalThis, key);
  Object.defineProperty(globalThis, key, {
    value,
    configurable: true,
    writable: true,
  });
  t.after(() => {
    if (before) Object.defineProperty(globalThis, key, before);
    else delete globalThis[key];
  });
}
function env(t, values) {
  const keys = [
    "NEXT_PUBLIC_GTM_ID",
    "META_PIXEL_ID",
    "META_CAPI_TOKEN",
    "META_TEST_EVENT_CODE",
    "CONTACT_PUBLIC_ENABLED",
    "VERCEL_ENV",
  ];
  const before = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  for (const key of keys) {
    if (values[key] === undefined) delete process.env[key];
    else process.env[key] = values[key];
  }
  t.after(() => {
    for (const key of keys) {
      if (before[key] === undefined) delete process.env[key];
      else process.env[key] = before[key];
    }
  });
}
const configured = {
  META_PIXEL_ID: "123456789",
  META_CAPI_TOKEN: "synthetic-test-token",
};
function request(cookie = "_fbp=fb.1.1234567890000.123456789") {
  return new Request("https://aio-make.com/api/contact?ignore=1", {
    method: "POST",
    headers: {
      cookie,
      "x-forwarded-for": "192.0.2.1, 192.0.2.2",
      "user-agent": "synthetic-browser",
      host: "aio-make.com",
      referer: "https://aio-make.com/content/contact?email=never-send",
    },
    body: JSON.stringify({
      name: "private-name",
      email: "private@example.test",
      phone: "private-phone",
      message: "private-message",
      company: "private-company",
    }),
  });
}

test("GTM ID validation, production host, local override and admin exclusions", () => {
  assert.equal(gtmId("GTM-TEST000"), "GTM-TEST000");
  for (const value of ["", "gtm-TEST", "GTM-ABC<script>", " GTM-ABC", "G-ABC"])
    assert.equal(gtmId(value), "");
  const options = {
    canonicalHost: "aio-make.com",
    pathname: "/privacy",
    production: true,
    localTest: false,
  };
  assert.equal(
    analyticsAllowed({ ...options, hostname: "aio-make.com" }),
    true,
  );
  for (const hostname of [
    "preview.vercel.app",
    "localhost",
    "127.0.0.1",
    "[::1]",
  ])
    assert.equal(analyticsAllowed({ ...options, hostname }), false);
  assert.equal(
    analyticsAllowed({
      ...options,
      hostname: "aio-make.com",
      production: false,
    }),
    false,
  );
  assert.equal(
    analyticsAllowed({ ...options, hostname: "localhost", localTest: true }),
    true,
  );
  for (const pathname of ["/admin", "/admin/login", "/admin/inquiries"])
    assert.equal(
      analyticsAllowed({
        ...options,
        hostname: "localhost",
        localTest: true,
        pathname,
      }),
      false,
    );
});

test("official loader preserves dataLayer and creates one async GTM request without gtag config", () => {
  const inserted = [],
    dataLayer = [{ event: "aio_page_view" }],
    first = { parentNode: { insertBefore: (node) => inserted.push(node) } };
  const context = {
    window: { dataLayer },
    document: {
      getElementsByTagName: () => [first],
      createElement: () => ({}),
    },
  };
  vm.runInNewContext(gtmSnippet("GTM-TEST000"), context);
  assert.equal(context.window.dataLayer, dataLayer);
  assert.equal(inserted.length, 1);
  assert.equal(
    inserted[0].src,
    "https://www.googletagmanager.com/gtm.js?id=GTM-TEST000",
  );
  assert.equal(inserted[0].async, true);
  assert.equal(dataLayer.filter((value) => value.event === "gtm.js").length, 1);
  assert.ok(!gtmSnippet("GTM-TEST000").includes("gtag("));
});

test("the older forms share legacy lead dispatch: GTM zero, gtag one, duplicates zero", (t) => {
  env(t, { NEXT_PUBLIC_GTM_ID: "GTM-TEST000" });
  const calls = [];
  globalValue(t, "window", { gtag: (...args) => calls.push(args) });
  globalValue(t, "location", { hostname: "aio-make.com" });
  trackLegacyLead(receipt, { division: "video", service: "webtoon" });
  assert.equal(calls.length, 0);
  delete process.env.NEXT_PUBLIC_GTM_ID;
  trackLegacyLead(receipt, { division: "video", service: "webtoon" });
  assert.deepEqual(calls, [
    ["event", "generate_lead", { division: "video", service: "webtoon" }],
  ]);
  trackLegacyLead(
    { ...receipt, duplicate: true },
    { division: "video", service: "webtoon" },
  );
  assert.equal(calls.length, 1);
  for (const file of [
    "components/contact-form.tsx",
    "components/guide/inquiry-bridge.tsx",
  ]) {
    const source = readFileSync(file, "utf8");
    assert.ok(source.includes("trackLegacyLead(result.data,"));
    assert.ok(!source.includes('window.gtag?.("event", "generate_lead"'));
  }
});

test("studio form restores the work target, sends only matched targets and registers a new lead once", async (t) => {
  env(t, {});
  const calls = [];
  const dataLayer = [];
  globalValue(t, "window", { dataLayer, gtag: (...args) => calls.push(args) });
  globalValue(t, "location", { hostname: "aio-make.com" });
  const attribution = { landingPath: "/works/test", submitPath: "/contact", referrer: "", utm: {} };
  const target = { type: "work", slug: "test", label: "가상 검수 작품" };
  const fields = new FormData();
  fields.set("name", "로컬 검수");
  fields.set("email", "studio@example.test");
  fields.set("body", "문의 성공 경로 검수입니다");
  fields.set("agree", "on");
  const sent = [];
  let fieldsResponse;
  let state = [];
  let refs = [];
  let stateIndex;
  let refIndex;
  const modules = {
    "react/jsx-runtime": jsx,
    "next/link": "a",
    react: {
      useEffect() {},
      useState(initial) {
        const index = stateIndex++;
        if (!(index in state)) state[index] = initial;
        return [state[index], (value) => { state[index] = value; }];
      },
      useRef(initial) {
        return (refs[refIndex++] ??= { current: initial });
      },
    },
    "@/lib/analytics-config": { trackLegacyLead },
    "@/lib/attribution": { submissionAttribution: () => attribution },
    "@/lib/studio/contact-response": { studioContactResponse },
    "@/lib/studio/inquiry": { studioInquiryOptions },
    "@/lib/tracking-events": { track, trackFormStart, trackLead },
  };
  const compiled = ts.transpileModule(
    readFileSync("components/studio/contact-form.tsx", "utf8"),
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
      },
    },
  ).outputText;
  const exports = {};
  vm.compileFunction(compiled, ["require", "exports", "FormData", "fetch"])(
    (name) => {
      assert.ok(Object.hasOwn(modules, name), name);
      return modules[name];
    },
    exports,
    function () { return fields; },
    async (path, options) => {
      assert.equal(path, "/api/contact");
      sent.push(JSON.parse(options.body));
      return fieldsResponse;
    },
  );
  function render() {
    stateIndex = 0;
    refIndex = 0;
    return exports.StudioContactForm({ initialKind: "sponsorship", initialTarget: target });
  }
  function find(node, predicate) {
    if (Array.isArray(node)) return node.map((child) => find(child, predicate)).find(Boolean);
    if (!node?.props) return undefined;
    return predicate(node.props) ? node : find(node.props.children, predicate);
  }
  const targetVisible = (form) => !!find(form, (props) => props.className === "from");
  const choose = (form, kind) =>
    find(form, (props) => props.name === "kind" && props.value === kind).props.onChange();
  const submit = (form) => form.props.onSubmit({ preventDefault() {}, currentTarget: {} });
  const response = (status, inquiryId, duplicate) =>
    Response.json({ success: true, data: { inquiryId, duplicate } }, { status });

  let form = render();
  assert.equal(targetVisible(form), true);
  choose(form, "other");
  form = render();
  assert.equal(targetVisible(form), false);
  fieldsResponse = Response.json({}, { status: 503 });
  await submit(form);
  assert.equal("work" in sent[0], false);
  assert.equal(calls.length, 0);
  choose(render(), "sponsorship");
  form = render();
  assert.equal(targetVisible(form), true);
  fieldsResponse = response(201, "22222222-2222-4222-8222-222222222222", false);
  await submit(form);
  assert.equal(sent[1].work, target.slug);
  assert.equal(render().props.role, "status");
  assert.deepEqual(calls, [
    ["event", "generate_lead", { form_name: "studio_contact", inquiry_kind: "sponsorship" }],
  ]);

  state = [];
  refs = [];
  form = render();
  fieldsResponse = Response.json({}, { status: 503 });
  await submit(form);
  fieldsResponse = response(200, "33333333-3333-4333-8333-333333333333", true);
  await submit(render());
  assert.equal(sent[2].idempotencyKey, sent[3].idempotencyKey);
  assert.equal(render().props.role, "status");
  assert.equal(calls.length, 1);

  state = [];
  refs = [];
  process.env.NEXT_PUBLIC_GTM_ID = "GTM-TEST000";
  fieldsResponse = response(201, "44444444-4444-4444-8444-444444444444", false);
  await submit(render());
  assert.equal(render().props.role, "status");
  assert.equal(calls.length, 1);
  assert.equal(dataLayer.filter(({ event }) => event === "aio_lead").length, 2);
});

test("Meta sends zero without either env value, cookie consent, or for duplicates", async (t) => {
  env(t, {});
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({}),
  );
  await sendMetaLead(request(), receipt, "webtoon", "/content/contact");
  process.env.META_PIXEL_ID = configured.META_PIXEL_ID;
  await sendMetaLead(request(), receipt, "webtoon", "/content/contact");
  delete process.env.META_PIXEL_ID;
  process.env.META_CAPI_TOKEN = configured.META_CAPI_TOKEN;
  await sendMetaLead(request(), receipt, "webtoon", "/content/contact");
  Object.assign(process.env, configured);
  await sendMetaLead(request(""), receipt, "webtoon", "/content/contact");
  await sendMetaLead(
    request(),
    { ...receipt, duplicate: true },
    "webtoon",
    "/content/contact",
  );
  assert.equal(fetch.mock.callCount(), 0);
});

test("successful Meta Lead matches browser event_id, excludes form PII and strips URL query/hash", async (t) => {
  env(t, { ...configured, META_TEST_EVENT_CODE: "SYNTHETIC" });
  globalValue(t, "window", { dataLayer: [] });
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ events_received: 1 }),
  );
  await sendMetaLead(
    request(
      "_fbp=fb.1.1234567890000.123456789; _fbc=fb.1.1234567890000.click-existing; fbclid=click-fallback",
    ),
    receipt,
    "webtoon",
    "/content/contact?email=private@example.test#private",
  );
  assert.equal(fetch.mock.callCount(), 1);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(
    url,
    `https://graph.facebook.com/${META_GRAPH_API_VERSION}/123456789/events`,
  );
  const body = JSON.parse(options.body),
    event = body.data[0];
  trackLead(receipt, {
    division: "video",
    service: "webtoon",
    attribution: {
      utm: {},
      submitPath: "/content/contact",
      landingPath: "/content/contact",
      referrer: "",
    },
  });
  assert.equal(
    event.event_id,
    window.dataLayer.find((value) => value.event === "aio_lead").event_id,
  );
  assert.equal(event.event_name, "Lead");
  assert.equal(event.action_source, "website");
  assert.equal(event.event_source_url, "https://aio-make.com/content/contact");
  assert.ok(Math.abs(event.event_time - Date.now() / 1000) < 2);
  assert.deepEqual(event.user_data, {
    client_ip_address: "192.0.2.1",
    client_user_agent: "synthetic-browser",
    fbp: "fb.1.1234567890000.123456789",
    fbc: "fb.1.1234567890000.click-existing",
  });
  assert.deepEqual(event.custom_data, { content_category: "webtoon" });
  assert.equal(body.test_event_code, "SYNTHETIC");
  for (const value of [
    "private-name",
    "private@example.test",
    "private-phone",
    "private-message",
    "private-company",
    '"em"',
    '"ph"',
  ])
    assert.ok(!options.body.includes(value));
  assert.ok(!url.includes(configured.META_CAPI_TOKEN));
});

test("Meta fbc fallback uses the fbclid cookie and milliseconds; external source cannot leak", async (t) => {
  env(t, configured);
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({}),
  );
  await sendMetaLead(
    request("_fbp=fb.1.1234567890000.123456789; fbclid=click-fallback"),
    receipt,
    "webtoon",
    "/contact",
  );
  const body = JSON.parse(fetch.mock.calls[0].arguments[1].body);
  assert.match(body.data[0].user_data.fbc, /^fb\.1\.\d{13}\.click-fallback$/);
  assert.ok(!("test_event_code" in body));
  await sendMetaLead(
    request(),
    receipt,
    "webtoon",
    "https://other.example/contact",
  );
  assert.equal(fetch.mock.callCount(), 1);
});

test("Meta failure and three-second timeout only log a fixed, PII-free message", async (t) => {
  env(t, configured);
  const logs = [];
  t.mock.method(console, "error", (...args) => logs.push(args));
  const fetch = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("private-name synthetic-test-token");
  });
  await sendMetaLead(request(), receipt, "webtoon", "/contact");
  fetch.mock.mockImplementation(
    async () => new Response("private-message", { status: 500 }),
  );
  await sendMetaLead(request(), receipt, "webtoon", "/contact");
  fetch.mock.mockImplementation(
    (_url, { signal }) =>
      new Promise((resolve, reject) => {
        const keepAlive = setTimeout(
          () => resolve(Response.json({})),
          META_TIMEOUT_MS + 2000,
        );
        signal.addEventListener(
          "abort",
          () => {
            clearTimeout(keepAlive);
            reject(signal.reason);
          },
          { once: true },
        );
      }),
  );
  const start = performance.now();
  await sendMetaLead(request(), receipt, "webtoon", "/contact");
  assert.ok(performance.now() - start < META_TIMEOUT_MS + 1000);
  assert.equal(logs.length, 3);
  assert.ok(
    logs.every(
      (args) => JSON.stringify(args) === '["[meta-capi] delivery failed"]',
    ),
  );
});

test("contact route schedules Meta only after a successful new save; response never waits for delivery", async (t) => {
  const tasks = [],
    meta = [],
    notifications = [];
  env(t, { CONTACT_PUBLIC_ENABLED: "true", VERCEL_ENV: "production" });
  let local = false;
  let studio = false;
  let saveResult = receipt,
    failSave = false,
    valid = true;
  const fixture = {
    NextResponse: { json: (body, options) => Response.json(body, options) },
    after: (callback) => tasks.push(callback),
    sameOrigin: () => true,
    readJson: async () => ({}),
    rateLimit: async () => true,
    inquiryStoreReady: () => true,
    localMode: () => local,
    parseContactRequest: () => ({
      success: valid,
      version: studio ? 2 : 1,
      payload: {
        idempotencyKey: id,
        ...(studio ? { kind: "sponsorship" } : { service: "webtoon" }),
        attribution: { submitPath: studio ? "/contact" : "/content/contact" },
      },
      message: "invalid",
    }),
    saveInquiry: async () => {
      if (failSave) throw new Error("synthetic");
      return saveResult;
    },
    notifyInquiry: async (id) => notifications.push(id),
    sendMetaLead: async (...args) => meta.push(args),
  };
  globalValue(t, "__contactFixture", fixture);
  let source = readFileSync("app/api/contact/route.ts", "utf8").replace(
    /^import .* from .*;\r?$/gm,
    "",
  );
  source =
    "const {" +
    Object.keys(fixture).join(",") +
    "}=globalThis.__contactFixture;\n" +
    source;
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ES2022,
    },
  }).outputText;
  const { POST } = await import(
    "data:text/javascript;base64," + Buffer.from(compiled).toString("base64")
  );
  const response = await POST(request());
  assert.equal(response.status, 201);
  assert.equal(meta.length, 0);
  assert.equal(tasks.length, 2);
  await Promise.all(tasks.splice(0).map((callback) => callback()));
  assert.equal(meta.length, 1);
  assert.equal(meta[0][1].inquiryId, id);
  assert.deepEqual(notifications, [id]);
  studio = true;
  assert.equal((await POST(request())).status, 201);
  await Promise.all(tasks.splice(0).map((callback) => callback()));
  assert.equal(meta[1][2], "sponsorship");
  assert.equal(meta[1][3], "/contact");
  local = true;
  assert.equal((await POST(request())).status, 201);
  assert.equal(tasks.length, 1);
  await Promise.all(tasks.splice(0).map((callback) => callback()));
  assert.equal(meta.length, 2);
  saveResult = { ...receipt, duplicate: true };
  assert.equal((await POST(request())).status, 200);
  assert.equal(tasks.length, 0);
  failSave = true;
  assert.equal((await POST(request())).status, 503);
  assert.equal(tasks.length, 0);
  failSave = false;
  valid = false;
  assert.equal((await POST(request())).status, 400);
  assert.equal(tasks.length, 0);
});
