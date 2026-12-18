// npm run build 후 node --conditions=react-server tests/studio-preopen-http.mjs
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile, mkdtemp, rm, rmdir, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { studioWork } from "../lib/studio/catalog.ts";
import { media } from "./fixtures/studio-episode-media.mjs";

const work = "/works/ai-boyfriend";
const episode = work + "/1";
const parts = studioWork("ai-boyfriend").episodes[0].parts;
const folder = await mkdtemp(join(tmpdir(), "studio-preopen-"));
const timeFile = join(folder, "time.txt");
const preload = join(folder, "clock.cjs");
const setClock = (value) => writeFile(timeFile, String(Date.parse(value)));

const reservation = createServer().listen(0, "127.0.0.1");
await once(reservation, "listening");
const { port } = reservation.address();
await new Promise((resolve, reject) =>
  reservation.close((error) => (error ? reject(error) : resolve())),
);
const origin = "http://127.0.0.1:" + port;
let server;
let exited;
let passed = 0;
// 지운 공개 일정 표의 글자
const schedule = [
  "공개 일정",
  "유튜브 쇼츠",
  "인스타 릴스",
  "다음 공개",
  "오늘 공개",
  "합본 공개일 미정",
];
// 편 목록에 쓰는 사이트 공개 시각 「12/19 19:30」
const opens = ({ publishedAt }) =>
  `${Number(publishedAt.slice(5, 7))}/${Number(publishedAt.slice(8, 10))} ${publishedAt.slice(11, 16)}</time>`;
const opensTime = (part) =>
  `<time dateTime="${part.publishedAt}">` + opens(part);

async function check(
  path,
  { rsc = false, status = 200, closed, active, youtube, text, waiting, absent },
) {
  const response = await fetch(origin + path, {
    headers: rsc ? { RSC: "1" } : undefined,
  });
  assert.equal(response.status, status, path);
  const cache = response.headers.get("cache-control") ?? "";
  if (path === "/sitemap.xml" && !cache.includes("no-store")) {
    assert.match(cache, /(?:^|,\s*)max-age=0(?:,|$)/);
    assert.match(cache, /must-revalidate/);
    assert.doesNotMatch(cache, /s-maxage|stale-while-revalidate/);
  } else {
    assert.match(cache, /no-store/);
  }
  if (rsc)
    assert.match(
      response.headers.get("content-type") ?? "",
      /^text\/x-component/,
    );
  const body = await response.text();
  for (const part of media.slice(closed - 1)) {
    assert.ok(
      !body.includes(part.previewVideo),
      `${path}: ${part.number}편 주소가 공개됨`,
    );
    assert.ok(
      !body.includes(part.poster),
      `${path}: ${part.number}편 포스터 주소가 공개됨`,
    );
    if (part.youtubeId) assert.ok(!body.includes(part.youtubeId));
    for (const url of [part.instagramUrl, part.tiktokUrl])
      if (url)
        assert.ok(
          !body.includes(url),
          `${path}: ${part.number}편 SNS 주소가 공개됨`,
        );
  }
  const plain = body.replaceAll("<!-- -->", "");
  for (const item of [text ?? []].flat())
    assert.ok(plain.includes(item), `${path}: ${item} 없음`);
  for (const item of [absent ?? []].flat())
    assert.ok(!plain.includes(item), `${path}: ${item} 있음`);
  if (waiting) {
    assert.doesNotMatch(body, /<video\b|<iframe\b/);
    if (!rsc)
      assert.match(body, /<meta name="robots" content="noindex, nofollow"/);
  }
  if (active) {
    assert.ok(
      body.includes(media[active - 1].previewVideo),
      `${path}: ${active}편 주소가 없음`,
    );
    if (!rsc) assert.match(body, /<video[^>]+controls/);
  }
  if (youtube) {
    const item = media[youtube - 1];
    assert.ok(
      body.includes("youtube-nocookie.com/embed/" + item.youtubeId),
      path,
    );
    assert.ok(!body.includes(item.previewVideo), path);
    assert.doesNotMatch(body, /<video\b/);
  }
  if (path === "/sitemap.xml") {
    assert.ok(!body.includes("blob.vercel-storage.com"));
    assert.equal(body.includes(episode + "</loc>"), closed > 1);
  }
  passed++;
}

try {
  await readFile(".next/BUILD_ID", "utf8");
  await setClock("2026-12-16T23:59:59+09:00");
  await writeFile(
    preload,
    'const { readFileSync } = require("node:fs");\nDate.now = () => Number(readFileSync(process.env.STUDIO_HTTP_CLOCK, "utf8"));\n',
  );
  server = spawn(
    process.execPath,
    [
      "--require",
      preload,
      "node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    {
      env: {
        ...process.env,
        STUDIO_HTTP_CLOCK: timeFile,
        AIO_STUDIO_LOCAL_REVIEW: "0",
        STUDIO_EPISODE_MEDIA: JSON.stringify(media),
      },
      stdio: "ignore",
    },
  );
  exited = once(server, "exit");
  let listening = false;
  for (let attempt = 0; attempt < 100 && server.exitCode === null; attempt++) {
    try {
      await (await fetch(origin + "/robots.txt")).body?.cancel();
      listening = true;
      break;
    } catch {
      await wait(100);
    }
  }
  assert.ok(listening, "로컬 Next 서버 시작 실패");

  await setClock("2026-12-18T01:59:59+09:00");
  for (const rsc of [false, true]) {
    await check(episode + "?part=2", {
      rsc,
      closed: 1,
      waiting: true,
      text: "1화 공개 예정",
    });
  }
  await check(work + "/2", { status: 404, closed: 1 });
  await check("/about", { closed: 1, text: "1화 공개 예정" });
  await check(work, { closed: 1, absent: [...schedule, "7년간의 마침표"] });
  await check("/sitemap.xml", { closed: 1 });
  // 의장 12/18 02:3x 「사이트 공개일만 써라 · 따로 빼지도 말아라」: 표 없이 편 목록 안에 사이트 공개 시각만
  await setClock("2026-12-18T02:00:00+09:00");
  await check(work, {
    closed: 3,
    active: 1,
    text: [
      opens(parts[2]) + "<br/>공개",
      ">3편</p>",
      ">14편</p>",
      "7년간의 마침표",
    ],
    absent: schedule,
  });
  await check(episode + "?part=1", {
    closed: 3,
    active: 1,
    text: [
      "<b>3</b>" + opensTime(parts[2]),
      "<b>14</b>" + opensTime(parts[13]),
    ],
    absent: schedule,
  });
  // 채널 칸은 지웠다(의장 12/18 17시 「이부분 그냥 아이에 깔끔하게 삭제해라」) — 채널 프로필 주소는 바닥글에만 남고 게시물 주소는 내지 않는다
  const profiles = [
    "https://www.instagram.com/aio.make.studio/",
    "https://www.youtube.com/@aio.make.studio",
    "https://www.tiktok.com/@aiomakestudio",
  ];
  const noChannelSection = ["AIO MAKE STUDIO 채널", 'aria-labelledby="h-ch"'];
  await check("/", {
    closed: 3,
    text: profiles,
    absent: [media[0].instagramUrl, media[0].tiktokUrl, ...noChannelSection],
  });
  await setClock("2026-12-18T02:10:00+09:00");
  await check("/", {
    closed: 3,
    text: profiles,
    absent: [media[0].instagramUrl, media[0].tiktokUrl, ...noChannelSection],
  });
  await check(work, { closed: 3, text: profiles, absent: noChannelSection });
  await check(work, { closed: 3, youtube: 1, absent: schedule });
  await check(episode + "?part=2", { closed: 3, active: 2, absent: schedule });
  await check("/", { closed: 3 });
  await check("/about", { closed: 3, text: "1화 공개 중" });
  await check("/sitemap.xml", { closed: 3 });
  await setClock("2026-12-18T19:29:59+09:00");
  await check(episode + "?part=3", {
    closed: 3,
    text: ["3편<br/>" + opensTime(parts[2]) + " 공개"],
  });

  for (const [time, closed, active] of [
    ["2026-12-18T19:29:59+09:00", 3, undefined],
    ["2026-12-18T19:30:00+09:00", 4, 3],
  ]) {
    await setClock(time);
    for (const path of [work, episode]) {
      for (const rsc of [false, true]) {
        await check(path + "?part=3", { rsc, closed, active });
      }
    }
    await check("/", { closed });
    await check("/", { rsc: true, closed });
    await check("/sitemap.xml", { closed });
  }
  for (const part of parts.slice(3)) {
    const before = new Date(Date.parse(part.publishedAt) - 1000).toISOString();
    await setClock(before);
    await check(episode + "?part=" + part.number, {
      closed: part.number,
      text: part.number + "편<br/>" + opensTime(part) + " 공개",
    });
    await setClock(part.publishedAt);
    await check(episode + "?part=" + part.number, {
      closed: part.number + 1,
      active: part.number,
    });
  }
  await setClock("2026-12-19T19:29:59+09:00");
  await check(episode + "?part=3", { closed: 4, active: 3 });
  await setClock("2026-12-19T19:30:00+09:00");
  await check(episode + "?part=3", { closed: 5, youtube: 3 });
  await check(episode + "?part=2", { closed: 5, active: 2 });
  console.log(`공개 시각 HTTP 검사 ${passed}건 통과`);
} finally {
  if (server?.exitCode === null) server.kill();
  await exited;
  await Promise.all([
    rm(timeFile, { force: true }),
    rm(preload, { force: true }),
  ]);
  await rmdir(folder);
}
