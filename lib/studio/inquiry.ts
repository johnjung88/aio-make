export const studioInquiryOptions = [
  ["sponsorship", "작품 속 협찬"],
  ["influencer-ad", "AI 인플루언서 광고"],
  ["drama-ad", "AI 드라마형 광고 제작"],
  ["other", "그 밖의 문의"],
] as const;

export type StudioInquiryKind = (typeof studioInquiryOptions)[number][0];
export type StudioInquiryTarget = {
  type: "work" | "person";
  slug: string;
  label: string;
};
export const studioInquiryKinds: [StudioInquiryKind, ...StudioInquiryKind[]] = [
  "sponsorship",
  "influencer-ad",
  "drama-ad",
  "other",
];

export function studioInquiryLabel(kind?: string) {
  return studioInquiryOptions.find(([id]) => id === kind)?.[1] ?? "";
}
