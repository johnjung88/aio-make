import type { Metadata } from "next";

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://aio-make.com"
).replace(/\/$/, "");
export const siteName = "AIO MAKE STUDIO";
export const siteDescription =
  "AIO MAKE STUDIO는 AI로 콘텐츠를 제작하고 AI 인플루언서를 운영합니다";

export const indexable =
  process.env.VERCEL_ENV !== "preview" &&
  process.env.NEXT_PUBLIC_AIO_REFERENCE_REVIEW !== "1" &&
  process.env.AIO_STUDIO_LOCAL_REVIEW !== "1";

export function socialImage() {
  return siteUrl + "/studio/share-card.png";
}

export function seoDescription(_path: string, value: string) {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.。]+$/, "");
}

export function pageMetadata(
  title: string,
  summary: string,
  path: string,
): Metadata {
  const description = seoDescription(path, summary);
  const shareTitle = title === siteName ? title : title + " | " + siteName;
  const image = socialImage();
  const url = siteUrl + path;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: shareTitle,
      description,
      url,
      siteName,
      locale: "ko_KR",
      type: "website",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: siteName,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: shareTitle,
      description,
      images: [{ url: image, alt: siteName }],
    },
  };
}
