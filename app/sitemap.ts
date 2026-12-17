import type { MetadataRoute } from "next";
import { indexable, siteUrl } from "@/lib/metadata";
import { publicStudioPaths } from "@/lib/studio/public-paths";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  return publicStudioPaths().map((path) => ({
    url: siteUrl + path,
    changeFrequency: "monthly",
  }));
}
