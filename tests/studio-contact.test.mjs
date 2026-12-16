import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import {
  parseContactRequest,
  studioInquiryTarget,
} from "../lib/studio/contact.ts";
import { studioContactResponse } from "../lib/studio/contact-response.ts";
import { studioInquiryKinds } from "../lib/studio/inquiry.ts";
import { trackLead } from "../lib/tracking-events.ts";

const fixture = () => ({
  formId: "studio_contact",
  kind: "sponsorship",
  name: "실제 고객이 아닌 검수 입력",
  email: "qa@example.test",
  org: "로컬 검증",
  tel: "0120000000",
  body: "실제 문의를 보내지 않고 검증합니다",
  consent: true,
  website: "",
  idempotencyKey: randomUUID(),
  attribution: {
    landingPath: "/works/ai-boyfriend?ignore=true",
    submitPath: "/contact",
    referrer: "",
    utm: {},
  },
});

test("새 네 종류를 v2로 저장할 필드에 매핑한다", () => {
  for (const kind of studioInquiryKinds) {
    const payload = fixture();
    const result = parseContactRequest({ ...payload, kind }, true);
    assert.equal(result.version, 2);
    assert.equal(result.payload.kind, kind);
    assert.equal(result.payload.company, payload.org);
    assert.equal(result.payload.phone, payload.tel);
    assert.equal(result.payload.message, payload.body);
    assert.equal(result.payload.attribution.landingPath, "/works/ai-boyfriend");
    assert.equal(result.payload.division, undefined);
  }
});

test("새 문의에는 유효한 이메일, 동의, UUID와 일치하는 대상만 허용한다", () => {
  const payload = fixture();
  for (const change of [
    { email: "" },
    { email: "bad" },
    { consent: false },
    { website: "spam" },
    { idempotencyKey: "bad" },
    { kind: "typo" },
    { work: "not-registered" },
    { work: "ai-boyfriend", kind: "other" },
    { person: "babwoosung" },
    { person: "sera", kind: "influencer-ad" },
  ]) {
    assert.equal(
      parseContactRequest({ ...payload, ...change }, false).success,
      false,
      JSON.stringify(change),
    );
  }
  const work = parseContactRequest({ ...payload, work: "ai-boyfriend" }, false);
  assert.equal(work.payload.target.slug, "ai-boyfriend");
  assert.equal(
    studioInquiryTarget("influencer-ad", undefined, "babwoosung").label,
    "우성",
  );
});

test("v1 문의의 목적 검증을 유지하고 저장 확인 전 성공을 반환하지 않는다", () => {
  const { body, ...fixtureFields } = fixture();
  delete fixtureFields.formId;
  delete fixtureFields.kind;
  const legacy = {
    ...fixtureFields,
    phone: "",
    message: body,
    division: "video",
    service: "webtoon",
    purpose: "other",
  };
  assert.equal(parseContactRequest(legacy, true).version, 1);
  assert.equal(
    parseContactRequest({ ...legacy, purpose: undefined }, true).success,
    false,
  );
  const data = { inquiryId: legacy.idempotencyKey, duplicate: true };
  assert.equal(studioContactResponse(503, { success: true, data }), null);
  assert.deepEqual(studioContactResponse(200, { success: true, data }), data);
});

test("스튜디오 전환은 같은 접수 한 번만 기록하고 문의 원문과 대상 이름을 보내지 않는다", () => {
  const { attribution, ...data } = fixture();
  const receipt = { inquiryId: randomUUID(), duplicate: false };
  globalThis.window = { dataLayer: [] };
  try {
    assert.equal(trackLead(receipt, { ...data, attribution }), true);
    assert.equal(trackLead(receipt, { ...data, attribution }), false);
    assert.equal(window.dataLayer[0].inquiry_kind, "sponsorship");
    assert.equal(window.dataLayer[0].form_name, "studio_contact");
    assert.ok(!JSON.stringify(window.dataLayer).includes(data.email));
    assert.ok(!JSON.stringify(window.dataLayer).includes(data.body));
  } finally {
    delete globalThis.window;
  }
});
