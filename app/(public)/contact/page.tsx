import { pageMetadata } from "@/lib/metadata";
import { StudioContactForm } from "@/components/studio/contact-form";
import { studioInquiryKindSchema } from "@/lib/domain";
import { studioPartners } from "@/lib/studio/catalog";
import { studioInquiryTarget } from "@/lib/studio/contact";
import styles from "./contact.module.css";

type Search = {
  kind?: string | string[];
  work?: string | string[];
  person?: string | string[];
};

export const metadata = pageMetadata(
  "문의",
  "AIO MAKE STUDIO는 협업 제안, 광고 제작 의뢰와 그 밖의 문의를 받습니다",
  "/contact",
);

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const query = await searchParams;
  const kind = studioInquiryKindSchema.safeParse(query.kind);
  const target =
    kind.success && !Array.isArray(query.work) && !Array.isArray(query.person)
      ? studioInquiryTarget(kind.data, query.work, query.person)
      : undefined;

  return (
    <div className={styles.page}>
      <section className="band cpg">
        <div className="wrap cgrid">
          <div className="chd">
            <h1 className="big">문의</h1>
            <p className="ln">
              협업 제안&nbsp;· 광고 제작 의뢰&nbsp;· 그 밖의 문의를 받습니다
            </p>
          </div>
          <div className="cf">
            <div className="card">
              <StudioContactForm
                initialKind={kind.success ? kind.data : "sponsorship"}
                initialTarget={target}
              />
            </div>
          </div>
          <div className="cg">
            <ul className="guides">
              {[...studioPartners].reverse().map((partner) => (
                <li key={partner.name}>
                  <a
                    className="ext"
                    href={partner.inquiryUrl}
                    target="_blank"
                    rel="noopener"
                  >
                    {partner.heading.replaceAll(" ", " ")}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
