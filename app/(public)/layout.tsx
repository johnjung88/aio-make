import { Suspense } from "react";
import { Analytics } from "@/components/analytics";
import { StudioFooter, StudioHeader } from "@/components/studio/shell";
import { JsonLd } from "@/components/ui";
import { organizationSchema, websiteSchema } from "@/lib/seo";
import { siteUrl } from "@/lib/metadata";
import "@/styles/studio.css";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="studio">
      <a href="#main-content" className="skip-link">
        본문 바로가기
      </a>
      <StudioHeader />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <StudioFooter />
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />
      <Suspense fallback={null}>
        <Analytics
          canonicalHost={new URL(siteUrl).hostname}
          measurementId={
            process.env.NODE_ENV === "production"
              ? (process.env.NEXT_PUBLIC_GA_ID ?? "")
              : ""
          }
        />
      </Suspense>
    </div>
  );
}
