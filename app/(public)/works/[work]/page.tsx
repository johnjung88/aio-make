import { pageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { WorkDetail } from "@/components/studio/work";
import { studioSynopsis, studioWork } from "@/lib/studio/catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ work: string }>;
}) {
  const work = studioWork((await params).work);
  return work
    ? pageMetadata(
        work.title,
        studioSynopsis(work)[0] ?? work.genre,
        "/works/" + work.slug,
      )
    : { robots: { index: false, follow: false } };
}

export default async function WorkPage({
  params,
  searchParams,
}: {
  params: Promise<{ work: string }>;
  searchParams: Promise<{ part?: string | string[] }>;
}) {
  const work = studioWork((await params).work);
  if (!work) notFound();
  return <WorkDetail work={work} requested={(await searchParams).part} />;
}
