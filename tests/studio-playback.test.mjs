import assert from "node:assert/strict";
import test from "node:test";
import {
  episodePlayback,
  localStudioReviewAllowed,
} from "../lib/studio/playback.ts";
import { studioWork } from "../lib/studio/catalog.ts";

const initial = studioWork("ai-boyfriend").episodes[0];
const video = { published: true, publishedAt: "2020-01-01" };
const staged = {
  ...initial,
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
  const playback = episodePlayback(initial, "1");
  assert.deepEqual(playback.choices, []);
  assert.equal(playback.embed, undefined);
  assert.equal(playback.external, undefined);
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
