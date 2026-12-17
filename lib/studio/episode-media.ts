import "server-only";

type EpisodeMedia = {
  previewVideo?: string;
  poster?: string;
  youtubeId?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
};

const text = (value: unknown) =>
  typeof value === "string" ? value : undefined;

function blobUrl(value: unknown) {
  if (typeof value !== "string" || !URL.canParse(value)) return undefined;
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    !url.hostname.endsWith(".public.blob.vercel-storage.com") ||
    url.username ||
    url.password ||
    url.port ||
    url.search ||
    url.hash
  )
    return undefined;
  return url.href;
}

export function readEpisodeMedia() {
  const media = new Map<number, EpisodeMedia>();
  let rows: unknown;
  try {
    rows = JSON.parse(process.env.STUDIO_EPISODE_MEDIA ?? "[]");
  } catch {
    return media;
  }
  if (!Array.isArray(rows)) return media;
  const seen = new Set<number>();
  for (const row of rows) {
    if (!row || !Number.isInteger(row.number) || row.number < 1) continue;
    if (seen.has(row.number)) {
      media.delete(row.number);
      continue;
    }
    seen.add(row.number);
    media.set(row.number, {
      previewVideo: blobUrl(row.previewVideo),
      poster: blobUrl(row.poster),
      youtubeId: text(row.youtubeId),
      instagramUrl: text(row.instagramUrl),
      tiktokUrl: text(row.tiktokUrl),
    });
  }
  return media;
}
