import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { redirect } from "next/navigation";
import { campaignQuery } from "@/lib/redirects";
import { studioWorks, workHref } from "@/lib/studio/catalog";

export const metadata = pageMetadata(
  "작품",
  "AIO MAKE STUDIO에서 제작하는 AI 드라마와 영화, 예능 작품을 살펴보세요",
  "/works",
);

export default async function WorksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const works = studioWorks();
  if (works.length === 1) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(await searchParams)) {
      for (const item of typeof value === "string" ? [value] : value ?? []) {
        params.append(key, item);
      }
    }
    const query = campaignQuery(params);
    const href = workHref(works[0].slug);
    redirect(query ? href + "?" + query : href);
  }

  return (
    <section className="studio-works-list band">
      <div className="wrap">
        <h1>작품</h1>
        <ul>
          {works.map((work) => (
            <li key={work.slug}>
              <Link href={workHref(work.slug)}>{work.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
