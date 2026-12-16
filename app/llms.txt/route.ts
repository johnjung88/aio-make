import { indexable, siteDescription, siteName, siteUrl } from "@/lib/metadata";
import { studioWorks, workHref } from "@/lib/studio/catalog";

export function GET() {
  const paths = [
    ["소개", "/about"],
    ...studioWorks().map((work) => [work.title, workHref(work.slug)]),
    ["AI 인플루언서", "/influencers"],
    ["브랜드 협업", "/brands"],
    ["문의", "/contact"],
    ["개인정보처리방침", "/privacy"],
    ["이용약관", "/terms"],
  ];
  const body = [
    "# " + siteName,
    "",
    "> " + siteDescription,
    "",
    ...paths.map(
      ([title, path]) => "- [" + title + "](" + siteUrl + path + ")",
    ),
  ].join("\n");
  return new Response(indexable ? body + "\n" : "", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
