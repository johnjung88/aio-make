import { studioCatalog } from "../../content/studio/catalog.ts";

export type StudioImage = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
};
export type StudioPlatform = "instagram" | "youtube" | "tiktok";
export type StudioVideo = {
  published: true;
  publishedAt: string;
  youtubeId?: string;
  instagramUrl?: string;
  thumbnail?: StudioImage;
  adDisclosure?: boolean;
};
export type StudioPart = StudioVideo & { number: number };
export type StudioEpisode = {
  number: number;
  stage: "in-production" | "planned";
  title?: string;
  summary?: string[];
  still?: StudioImage;
  parts: StudioPart[];
  expectedParts?: number;
  allPartsPosted?: boolean;
  fullVideo?: StudioVideo;
  adDisclosure?: boolean;
};
export type StudioCast = {
  name: string;
  description: string;
  firstEpisode: number;
  approved: boolean;
  portrait?: StudioImage;
  personSlug?: string;
};
export type StudioWork = {
  slug: string;
  title: string;
  titleApproval: "pending" | "approved";
  genre: string;
  locale: "ko";
  aspect: "vertical" | "horizontal";
  season: number;
  synopsis: string[];
  preReleaseSynopsis?: string[];
  poster?: StudioImage;
  heroStills?: StudioImage[];
  cardStills?: StudioImage[];
  titleLines?: string[];
  logline?: string[];
  episodes: StudioEpisode[];
  cast: StudioCast[];
};
export type StudioPost = {
  url: string;
  thumbnail: StudioImage;
  publishedAt: string;
  approved: boolean;
};
export type StudioPerson = {
  slug: string;
  accountName: string;
  handle: string;
  category: string;
  cardCategory: string;
  field: string;
  tagline?: string;
  intro?: string;
  specialty?: string;
  topics?: string[];
  bio?: string[];
  portrait?: StudioImage;
  profileUrl: string;
  inquiryEligible: boolean;
  exposure: "hidden" | "account" | "profile";
  detailReady: boolean;
  posts: StudioPost[];
  appearances: { work: string; firstEpisode: number; approved: boolean }[];
};
export type StudioCatalog = {
  works: StudioWork[];
  people: StudioPerson[];
  channels: {
    platform: StudioPlatform;
    handle: string;
    label: string;
    profileUrl: string;
    homeIntro: string;
    workIntro: string;
    followLabel: string;
  }[];
  partners: {
    name: string;
    homeUrl: string;
    inquiryUrl: string;
    thumbnail: StudioImage;
    heading: string;
    description: string;
  }[];
};

const youtubeIdPattern = /^[\w-]{11}$/;
const positiveInt = (n: number) => Number.isSafeInteger(n) && n > 0;
const validDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}(T|$)/.test(value) && Number.isFinite(Date.parse(value));

function instagramPath(value: string | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["https://www.instagram.com", "https://instagram.com"].includes(
      url.origin,
    ) &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash
      ? url.pathname
      : null;
  } catch {
    return null;
  }
}

export function isInstagramPost(value: string | undefined) {
  const pathname = instagramPath(value);
  return pathname !== null && /^\/(p|reel|tv)\/[\w-]+\/?$/.test(pathname);
}

export function youtubeWatch(id: string | undefined, short = false) {
  return id && youtubeIdPattern.test(id)
    ? "https://www.youtube.com/" + (short ? "shorts/" : "watch?v=") + id
    : undefined;
}

function videoReady(video: StudioVideo, now: number) {
  return (
    video.published === true &&
    validDate(video.publishedAt) &&
    Date.parse(video.publishedAt) <= now &&
    (!video.youtubeId || Boolean(youtubeWatch(video.youtubeId))) &&
    (!video.instagramUrl || isInstagramPost(video.instagramUrl)) &&
    Boolean(video.youtubeId || video.instagramUrl)
  );
}

export function episodeState(episode: StudioEpisode, now = Date.now()) {
  const counts = new Map<number, number>();
  for (const part of episode.parts)
    counts.set(part.number, (counts.get(part.number) ?? 0) + 1);
  const parts = episode.parts
    .filter(
      (part) =>
        positiveInt(part.number) &&
        counts.get(part.number) === 1 &&
        videoReady(part, now),
    )
    .sort((a, b) => a.number - b.number);
  const gap = parts.findIndex((part, index) => part.number !== index + 1);
  const consecutive = gap < 0 ? parts.length : gap;
  const complete =
    episode.expectedParts === undefined
      ? episode.allPartsPosted === true && consecutive === parts.length
      : positiveInt(episode.expectedParts) &&
        consecutive === episode.expectedParts &&
        consecutive === parts.length;
  const fullVideo =
    parts.length &&
    complete &&
    episode.fullVideo?.youtubeId &&
    videoReady(episode.fullVideo, now)
      ? episode.fullVideo
      : undefined;
  return {
    parts,
    consecutive,
    fullVideo,
    status: fullVideo
      ? ("complete" as const)
      : parts.length
        ? ("partial" as const)
        : ("planned" as const),
  };
}

export function episodeLabel(episode: StudioEpisode, includeNumber = false) {
  const { status, consecutive } = episodeState(episode);
  const prefix = includeNumber ? episode.number + "화 " : "";
  if (status === "complete") return prefix + "지금 보기";
  if (status === "partial")
    return (
      prefix +
      "공개 중" +
      (!includeNumber && consecutive ? " · " + consecutive + "편까지" : "")
    );
  return prefix + "공개 예정";
}

export function workHref(slug: string) {
  return "/works/" + slug;
}

export function episodeHref(work: string, episode: number, part?: number) {
  return workHref(work) + "/" + episode + (part ? "?part=" + part : "");
}

export function personHref(slug: string) {
  return "/influencers/" + slug;
}

export function studioWorks(catalog = studioCatalog) {
  return catalog.works;
}

export function studioWork(slug: string, catalog = studioCatalog) {
  return studioWorks(catalog).find((work) => work.slug === slug);
}

export function studioEpisode(work: StudioWork, number: string) {
  if (!/^[1-9]\d*$/.test(number)) return undefined;
  return work.episodes.find((episode) => episode.number === Number(number));
}

export function studioSynopsis(work: StudioWork) {
  return work.episodes.some((episode) => episodeState(episode).parts.length > 0)
    ? work.synopsis
    : work.preReleaseSynopsis ?? [];
}

export function studioPeople(catalog = studioCatalog) {
  return catalog.people.filter(
    (person) =>
      person.exposure !== "hidden" &&
      instagramPath(person.profileUrl)?.replace(/\/$/, "") ===
        "/" + person.handle,
  );
}

export function studioPosts(person: StudioPerson, now = Date.now()) {
  const seen = new Set<string>();
  return person.posts
    .filter((post) => {
      if (
        !post.approved ||
        !isInstagramPost(post.url) ||
        !validDate(post.publishedAt) ||
        Date.parse(post.publishedAt) > now
      )
        return false;
      const key = instagramPath(post.url)?.replace(/\/$/, "") ?? "";
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export function publicPerson(slug: string, catalog = studioCatalog) {
  return studioPeople(catalog).find(
    (person) =>
      person.slug === slug &&
      person.exposure === "profile" &&
      person.detailReady &&
      Boolean(person.intro && person.portrait) &&
      studioPosts(person).length >= 7,
  );
}

export function studioCast(work: StudioWork) {
  return work.cast.filter(
    (cast) =>
      cast.approved &&
      work.episodes.some(
        (episode) =>
          episode.number === cast.firstEpisode &&
          episodeState(episode).status !== "planned",
      ),
  );
}

export function recentStudioParts(
  catalog = studioCatalog,
  platform?: StudioPlatform,
) {
  if (platform === "tiktok") return [];

  return studioWorks(catalog)
    .flatMap((work) =>
      work.episodes.flatMap((episode) =>
        episodeState(episode).parts.map((part) => ({
          work: work.slug,
          episode: episode.number,
          part,
        })),
      ),
    )
    .filter(({ part }) =>
      platform === "instagram"
        ? part.instagramUrl
        : platform === "youtube"
          ? part.youtubeId
          : true,
    )
    .sort(
      (a, b) =>
        Date.parse(b.part.publishedAt) - Date.parse(a.part.publishedAt) ||
        b.part.number - a.part.number,
    );
}

export const studioChannels = studioCatalog.channels;
export const studioPartners = studioCatalog.partners;
