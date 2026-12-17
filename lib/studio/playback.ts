import { episodeState, youtubeWatch, type StudioEpisode } from "./catalog.ts";

export function episodePlayback(
  episode: StudioEpisode,
  requested: string | string[] | undefined,
  now = Date.now(),
) {
  const { parts, fullVideo } = episodeState(episode, now);
  const choices = [
    ...parts.map((part) => ({
      key: String(part.number),
      label: part.number + "편",
      video: part,
      short: true,
    })),
    ...(fullVideo
      ? [{ key: "full", label: "전체 영상", video: fullVideo, short: false }]
      : []),
  ];
  const pending = episode.parts.find(
    ({ number, publishedAt, snsScheduledAt }) =>
      String(number) === requested &&
      snsScheduledAt &&
      Date.parse(publishedAt) > now,
  );
  const active = pending
    ? undefined
    : (choices.find((choice) => choice.key === requested) ?? choices[0]);
  const youtube = youtubeWatch(active?.video.youtubeId, active?.short);
  return {
    choices,
    active,
    pending: pending?.number,
    pendingAt: pending?.publishedAt,
    next: active && choices[choices.indexOf(active) + 1],
    external: youtube ?? active?.video.instagramUrl,
    embed:
      youtube && active?.video.youtubeId
        ? "https://www.youtube-nocookie.com/embed/" +
          active.video.youtubeId +
          "?autoplay=1"
        : undefined,
  };
}

export function localStudioReviewAllowed(
  host: string | null,
  forwardedHost: string | null,
  forwardedFor: string | null,
  enabled: string | undefined,
  hosted: string | undefined,
) {
  const loopback = /^(127\.0\.0\.1|localhost)(:\d+)?$/i;
  return (
    enabled === "1" &&
    !hosted &&
    loopback.test(host ?? "") &&
    (!forwardedHost || loopback.test(forwardedHost)) &&
    (!forwardedFor ||
      /^(127\.0\.0\.1|::1|::ffff:127\.0\.0\.1)$/.test(forwardedFor))
  );
}
