export const media = Array.from({ length: 14 }, (_, index) => ({
  number: index + 1,
  previewVideo: new URL(
    "preview-" + (index + 1) + ".mp4",
    ["https://unit-test", "public", "blob", "vercel-storage", "com/"].join("."),
  ).href,
  poster: new URL(
    "poster-" + (index + 1) + ".jpg",
    ["https://unit-test", "public", "blob", "vercel-storage", "com/"].join("."),
  ).href,
  youtubeId: index === 0 ? "abcdefghijk" : index === 2 ? "lmnopqrstuv" : "",
  ...(index === 0 || index === 2
    ? {
        instagramUrl: "https://www.instagram.com/reel/UnitTest" + index + "/",
        tiktokUrl:
          "https://www.tiktok.com/@aiomakestudio/video/700000000000000000" +
          index,
      }
    : {}),
}));
