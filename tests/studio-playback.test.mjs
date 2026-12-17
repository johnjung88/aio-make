import assert from "node:assert/strict";
import test from "node:test";
import {
  episodePlayback,
  localStudioReviewAllowed,
} from "../lib/studio/playback.ts";
import { studioWork } from "../lib/studio/catalog.ts";
import { media } from "./fixtures/studio-episode-media.mjs";

const initial = studioWork("ai-boyfriend").episodes[0];
const video = { published: true, publishedAt: "2020-01-01" };
const staged = {
  ...initial,
  mediaSource: undefined,
  expectedParts: 2,
  parts: [
    { ...video, number: 1, youtubeId: "abcdefghijk" },
    {
      ...video,
      number: 2,
      instagramUrl: "https://www.instagram.com/reel/example/",
    },
  ],
  fullVideo: { ...video, youtubeId: "lmnopqrstuv" },
};

test("공개 전 화에는 선택 항목과 미디어 요청 주소가 없다", () => {
  const playback = episodePlayback(
    initial,
    "1",
    Date.parse("2026-12-16T23:59:59+09:00"),
  );
  assert.deepEqual(playback.choices, []);
  assert.equal(playback.embed, undefined);
  assert.equal(playback.external, undefined);
});

test("예약 편의 재생 주소와 다음 편 링크는 공개 시각부터 쓸 수 있다", (t) => {
  t.after(() => delete process.env.STUDIO_EPISODE_MEDIA);
  process.env.STUDIO_EPISODE_MEDIA = JSON.stringify(media);
  const boundary = Date.parse(initial.parts[2].publishedAt);
  const before = episodePlayback(initial, "3", boundary - 1);
  assert.equal(before.active, undefined);
  assert.equal(before.pending, 3);
  assert.equal(JSON.stringify(before).includes(media[2].previewVideo), false);
  assert.equal(episodePlayback(initial, "2", boundary - 1).next, undefined);
  const after = episodePlayback(initial, "3", boundary);
  assert.equal(after.active.key, "3");
  assert.equal(after.active.video.siteVideoUrl, media[2].previewVideo);
  assert.equal(after.active.video.thumbnail.src, media[2].poster);
  assert.equal(after.next, undefined);
});

test("사이트 공개 전, 사이트 선공개, SNS 공개와 ID 누락을 경계마다 판정한다", (t) => {
  t.after(() => delete process.env.STUDIO_EPISODE_MEDIA);
  process.env.STUDIO_EPISODE_MEDIA = JSON.stringify(media);
  const part = initial.parts[2];
  const open = Date.parse(part.publishedAt);
  const sns = Date.parse(part.snsScheduledAt);
  assert.equal(episodePlayback(initial, "3", open - 1).pending, 3);
  for (const now of [open, sns - 1]) {
    const preview = episodePlayback(initial, "3", now);
    assert.equal(preview.active.video.siteVideoUrl, media[2].previewVideo);
    assert.equal(preview.embed, undefined);
    assert.ok(!JSON.stringify(preview.active).includes(media[2].youtubeId));
  }
  const youtube = episodePlayback(initial, "3", sns);
  assert.match(youtube.embed, /youtube-nocookie\.com\/embed\/lmnopqrstuv/);
  assert.equal(youtube.active.video.siteVideoUrl, undefined);
  const fallback = episodePlayback(initial, "2", sns);
  assert.equal(fallback.active.video.siteVideoUrl, media[1].previewVideo);
  assert.equal(fallback.embed, undefined);
});

test("실제 편만 고를 수 있고 주소로 편·전체·재생 제한 시 이동을 복원한다", () => {
  assert.equal(episodePlayback(staged, undefined).active.key, "1");
  assert.equal(episodePlayback(staged, "3").active.key, "1");
  assert.equal(episodePlayback(staged, ["1", "2"]).active.key, "1");
  assert.match(
    episodePlayback(staged, "1").embed,
    /^https:\/\/www\.youtube-nocookie\.com\/embed\//,
  );
  assert.equal(episodePlayback(staged, "2").embed, undefined);
  assert.equal(
    episodePlayback(staged, "2").external,
    "https://www.instagram.com/reel/example/",
  );
  assert.equal(
    episodePlayback(staged, "full").external,
    "https://www.youtube.com/watch?v=lmnopqrstuv",
  );
  assert.equal(
    episodePlayback({ ...staged, parts: staged.parts.slice(0, 1) }, "full")
      .active.key,
    "1",
  );
});

test("검토는 명시한 루프백에서만 허용한다", () => {
  assert.equal(
    localStudioReviewAllowed("localhost:3100", "localhost:3100", "::1", "1"),
    true,
  );
  assert.equal(
    localStudioReviewAllowed("127.0.0.1:3100", null, "127.0.0.1", "0"),
    false,
  );
  assert.equal(
    localStudioReviewAllowed("127.0.0.1:3100", null, "127.0.0.1", "1", "1"),
    false,
  );
  assert.equal(
    localStudioReviewAllowed("aio-make.com", null, null, "1"),
    false,
  );
  assert.equal(
    localStudioReviewAllowed(
      "localhost:3100",
      "example.test",
      "127.0.0.1",
      "1",
    ),
    false,
  );
  assert.equal(
    localStudioReviewAllowed("localhost:3100", null, "192.0.2.20", "1"),
    false,
  );
});
