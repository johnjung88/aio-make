import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const blobAddress = /https?:\/\/[\w.-]+\.blob\.vercel-storage\.com\//i;
const textFile = /\.(?:[cm]?[jt]sx?|json|html|css|txt|md|map|xml)$/i;

test("추적 소스에는 실제 Blob 주소가 없고 공개 폴더에는 1화 포스터가 없다", () => {
  const files = execFileSync("git", ["ls-files", "-z"], {
    encoding: "utf8",
  }).split("\0");
  for (const file of files.filter(
    (file) => textFile.test(file) && existsSync(file),
  )) {
    assert.ok(!blobAddress.test(readFileSync(file, "utf8")), file);
  }
  assert.equal(existsSync("public/studio/ai-boyfriend-1"), false);
});

test(
  "프로덕션 산출물에 실제 Blob 주소가 없다",
  {
    skip: existsSync(".next/BUILD_ID")
      ? false
      : "프로덕션 빌드 생성 후 다시 실행",
  },
  () => {
    let checked = 0;
    for (const folder of [".next/server", ".next/static"]) {
      for (const file of readdirSync(folder, {
        recursive: true,
        withFileTypes: true,
      })) {
        if (!file.isFile() || !textFile.test(file.name)) continue;
        const path = join(file.parentPath, file.name);
        assert.ok(!blobAddress.test(readFileSync(path, "utf8")), path);
        checked++;
      }
    }
    assert.ok(checked > 0);
    console.log("서버·브라우저 산출물 검사 " + checked + "개");
  },
);
