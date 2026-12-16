import { cleanUtm, clickIdKeys } from "./attribution.ts";

const services: Readonly<Record<string, string>> = {
  development: "lab",
  marketing: "marketing",
  video: "content",
  "video-content": "content",
  website: "lab/services/website",
  "shopping-mall": "lab/services/shopping-mall",
  "automation-app": "lab/services/automation",
};

const kept = new Set(["/", "/about", "/contact", "/privacy", "/terms"]);
const contact = new Set(["/content/contact", "/marketing/contact", "/lab/contact", "/quote", "/pricing"]);
const about = new Set(["/about/team", "/team"]);
const retired = new Set([
  "/content", "/content/references", "/content/insights",
  "/marketing", "/marketing/work", "/marketing/insights",
  "/lab", "/lab/references", "/lab/insights",
  "/guides/project-checklist", "/guides/project-checklist/download",
  ...["webtoon", "animation", "ai-influencer", "motion-graphics", "brand-film", "ad", "editing"].map((id) => "/content/services/" + id),
  ...["integrated", "sns", "ai-influencer", "seo"].flatMap((id) =>
    ["/marketing/services/" + id, "/marketing/work/example-" + id]),
  ...["website", "shopping-mall", "automation", "program"].map((id) => "/lab/services/" + id),
  ...["content", "marketing"].flatMap((section) =>
    ["preparation", "process", "consultation"].map((id) => "/" + section + "/insights/" + id)),
  ...["website-pages", "shopping-mall-scope", "automation-inputs", "program-roles"].map((id) => "/lab/insights/" + id),
]);

export function legacyDestination(path: string): string | null {
  const localized = /^\/(ko|en)(\/|$)/i.test(path);
  let clean = path.replace(/^\/(ko|en)(?=\/|$)/i, "").replace(/\/$/, "") || "/";
  clean = clean.replace(/^\/video(?=\/|$)/i, "/content").replace(/^\/dev(?=\/|$)/, "/lab");
  const service = /^\/services\/([^/]+)(.*)$/.exec(clean);
  if (service && Object.hasOwn(services, service[1])) clean = "/" + services[service[1]] + service[2];
  if (/^\/services\/(design|business)(\/|$)/.test(clean) || about.has(clean)) return "/about";
  if (contact.has(clean)) return "/contact";
  if (/^\/content\/services\/editing$/i.test(clean)) return "/";
  // Keep the master rule for old lab paths outside its live sections.
  if (
    /^\/lab\/(?!(?:services\/(?:website|shopping-mall|automation|program)|insights|references)(?:\/|$)).+/i.test(clean) &&
    !/\.(?:webp|png|jpe?g|svg|avif)$/i.test(clean)
  ) return "/";
  if (retired.has(clean) || clean === "/services") return "/";
  return localized && kept.has(clean) ? clean : null;
}

export function campaignQuery(search: URLSearchParams) {
  const params = new URLSearchParams(cleanUtm(Object.fromEntries(search)));
  for (const key of clickIdKeys) {
    const value = search.get(key);
    if (value && /^[A-Za-z0-9_.~%|=:-]{1,1000}$/.test(value)) params.set(key, value);
  }
  return params.toString();
}
