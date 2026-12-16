import assert from "node:assert/strict";

const publicNames = new Set(["우성", "카샤", "도현", "채이", "세라"]);

export function privateNamePatterns(value = process.env.AIO_QA_FORBIDDEN_NAMES) {
  if (!value) return [];
  try {
    const names = JSON.parse(value);
    if (!Array.isArray(names) || !names.every(
      (name) => typeof name === "string" && name.trim(),
    )) throw Error();
    return names.map((name) => new RegExp(name, "gu"));
  } catch {
    throw Error("비공개 이름 검수 입력은 빈 값이 없는 JSON 정규식 목록이어야 합니다");
  }
}

export function assertNoPrivateNames(body, patterns = privateNamePatterns()) {
  if (patterns.length === 0) return;
  const normalized = body
    .replace(/\\u([\da-f]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .normalize("NFC");
  const count = patterns.reduce(
    (total, pattern) =>
      total + [...normalized.matchAll(pattern)].filter(([name]) => !publicNames.has(name)).length,
    0,
  );
  assert.equal(count, 0, "비공개 이름 노출 횟수");
}
