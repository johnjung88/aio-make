import { studioChannels } from "./studio/catalog.ts";
import { siteDescription, siteName, siteUrl } from "./metadata.ts";
import {
  BUSINESS_LEGAL_NAME,
  BUSINESS_TAX_ID,
  BUSINESS_EMAIL,
  BUSINESS_ADDRESS,
} from "./business-info.ts";

// 화면 채널 목록에는 없지만 검색엔진에 알릴 공식 계정
const searchOnlyProfiles = ["https://www.threads.com/@aio.make.studio"];

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": siteUrl + "/#organization",
  name: siteName,
  legalName: BUSINESS_LEGAL_NAME,
  alternateName: ["에이아이오 메이크", "AIO-MAKE"],
  url: siteUrl + "/",
  logo: {
    "@type": "ImageObject",
    url: siteUrl + "/brand/logo-512.png",
    width: 512,
    height: 512,
  },
  description: siteDescription,
  sameAs: [
    ...studioChannels.map((channel) => channel.profileUrl),
    ...searchOnlyProfiles,
  ],
  email: BUSINESS_EMAIL,
  taxID: BUSINESS_TAX_ID,
  address: {
    "@type": "PostalAddress",
    ...BUSINESS_ADDRESS,
  },
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": siteUrl + "/#website",
  name: siteName,
  alternateName: ["에이아이오 메이크", "AIO-MAKE"],
  url: siteUrl + "/",
  inLanguage: "ko-KR",
  publisher: { "@id": siteUrl + "/#organization" },
};

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: siteUrl + item.path,
    })),
  };
}

export function faqSchema(items: readonly (readonly [string, string])[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
}
