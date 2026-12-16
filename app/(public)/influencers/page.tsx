import { pageMetadata } from "@/lib/metadata";
import { StudioPeople } from "@/components/studio/person";

export const metadata = pageMetadata(
  "AI 인플루언서",
  "AIO MAKE STUDIO가 운영하는 AI 인물과 계정을 살펴보세요",
  "/influencers",
);

export default function InfluencersPage() {
  return <StudioPeople />;
}
