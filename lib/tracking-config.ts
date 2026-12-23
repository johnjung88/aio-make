/** Add an account here when its public campaign is approved. */
export const trackingAccounts: Readonly<Record<string, string>> = {
  a001: "a001_aio_contents",
  a016: "a016_againsera",
};
/** Where a valid link lands when it is not the contact page. */
export const trackingLandings: Readonly<Record<string, string>> = {
  a016: "/",
};
export const trackingSources: Readonly<Record<string, string>> = {
  yt: "youtube",
  ig: "instagram",
  fb: "facebook",
  th: "threads",
};
export const studioTrackingSources: Readonly<Record<string, string>> = {
  ...trackingSources,
  tt: "tiktok",
};

export const trackingPlacements = [
  "profile",
  "description",
  "pinned_comment",
  "post",
] as const;
export const purposeOptions = [
  ["sales_ad", "매출을 위한 광고 컨텐츠"],
  ["brand_intro", "브랜드 및 회사 소개 컨텐츠"],
  ["sns_ops", "SNS 계정 운영을 위한 컨텐츠"],
  ["other", "기타"],
] as const;
export function purposeLabel(value?: string) {
  const current = value === "unknown" ? "other" : value;
  return purposeOptions.find(([id]) => id === current)?.[1] ?? "";
}
export const foundViaOptions = [
  ["youtube", "유튜브"],
  ["instagram", "인스타그램"],
  ["facebook", "페이스북"],
  ["threads", "스레드"],
  ["naver", "네이버"],
  ["search", "검색"],
  ["referral", "지인 소개"],
  ["other", "기타"],
] as const;
export function shortLinkDestination(
  segments: string[],
  query: URLSearchParams,
) {
  const fallback = "/contact";
  const [account, kind, contentId] = segments;
  if (
    !/^a\d{3}$/.test(account ?? "") ||
    !Object.hasOwn(trackingAccounts, account)
  )
    return fallback;
  const content = kind === "c";
  const source = content ? query.get("s") : kind;
  const placement = content ? query.get("p") : "profile";
  if (
    (query.has("s") && !Object.hasOwn(trackingSources, query.get("s") ?? "")) ||
    (query.has("p") &&
      !trackingPlacements.some((value) => value === query.get("p")))
  )
    return fallback;
  if (
    segments.length !== (content ? 3 : 2) ||
    !source ||
    !Object.hasOwn(trackingSources, source) ||
    (placement !== null &&
      !trackingPlacements.some((value) => value === placement)) ||
    (content && !/^[A-Za-z0-9_-]{1,250}$/.test(contentId ?? "")) ||
    query.getAll("s").length > 1 ||
    query.getAll("p").length > 1
  )
    return fallback;
  // Do not forward arbitrary query parameters, destinations or supplied UTMs.
  const params = new URLSearchParams({
    utm_source: trackingSources[source],
    utm_medium: "social",
    utm_campaign: trackingAccounts[account],
  });
  if (placement) params.set("utm_term", placement);
  if (content) params.set("utm_content", contentId);
  const landing = Object.hasOwn(trackingLandings, account)
    ? trackingLandings[account]
    : fallback;
  return landing + "?" + params.toString();
}
