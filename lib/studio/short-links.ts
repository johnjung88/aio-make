import {
  episodeHref,
  episodeState,
  studioEpisode,
  studioWorks,
  workHref,
} from "./catalog.ts";
import { publicStudioPaths } from "./public-paths.ts";
import { studioTrackingSources } from "../tracking-config.ts";

export function studioShortLinkDestination(
  channel: string,
  tail: string,
  catalog?: Parameters<typeof studioWorks>[0],
) {
  if (!Object.hasOwn(studioTrackingSources, channel)) return "/";

  const query = new URLSearchParams({
    utm_source: studioTrackingSources[channel],
    utm_medium: "social",
    utm_campaign: tail ? "post" : "profile",
  });
  let path = "/";
  if (/^e\d+$/.test(tail)) {
    const number = tail.slice(1).replace(/^0+(?=\d)/, "");
    const [work] = studioWorks(catalog);
    if (work) {
      const episode = studioEpisode(work, number);
      path =
        episode && episodeState(episode).status !== "planned"
          ? episodeHref(work.slug, episode.number)
          : workHref(work.slug);
    }
    query.set("utm_content", "e" + number);
  } else if (tail) {
    if (!tail.startsWith("/") && !/[\\:%?#]/.test(tail)) {
      const candidate = "/" + tail.replace(/\/$/, "");
      if (publicStudioPaths(catalog).includes(candidate)) path = candidate;
    }
    query.set(
      "utm_content",
      path === "/" ? "home" : path.slice(1).replaceAll("/", "-").slice(0, 100),
    );
  }
  return path + "?" + query.toString();
}
