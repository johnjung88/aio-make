import { pageMetadata } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { PersonDetail } from "@/components/studio/person";
import { publicPerson, studioPeople } from "@/lib/studio/catalog";
import { studioLocalReview } from "@/lib/studio/review";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ person: string }>;
}) {
  const person = publicPerson((await params).person);
  return person
    ? pageMetadata(
        person.accountName,
        person.intro!,
        "/influencers/" + person.slug,
      )
    : { robots: { index: false, follow: false } };
}

export default async function PersonPage({
  params,
}: {
  params: Promise<{ person: string }>;
}) {
  const { person: slug } = await params;
  const open = publicPerson(slug);
  if (open) return <PersonDetail person={open} />;
  const review =
    slug === "babwoosung" && (await studioLocalReview())
      ? studioPeople().find((person) => person.slug === slug)
      : undefined;
  if (!review) notFound();
  return <PersonDetail person={review} review />;
}
