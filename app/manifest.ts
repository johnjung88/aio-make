import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AIO MAKE STUDIO",
    short_name: "AIO MAKE STUDIO",
    lang: "ko",
    start_url: "/",
    scope: "/",
    display: "browser",
    background_color: "#0D0D12",
    theme_color: "#6B4DFF",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/logo-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
