import { z } from "zod";
import { cleanPath } from "../attribution.ts";
import {
  contactRequestSchema,
  studioContactFields,
  studioTargetSlug,
  type StudioContact,
} from "../domain.ts";
import { studioPeople, studioWork } from "./catalog.ts";
import type { StudioInquiryKind, StudioInquiryTarget } from "./inquiry.ts";

export function studioInquiryTarget(
  kind: StudioInquiryKind,
  work?: string,
  person?: string,
): StudioInquiryTarget | undefined {
  if (kind === "sponsorship" && work && !person) {
    const record = studioWork(work);
    if (record) return { type: "work", slug: record.slug, label: record.title };
  }
  if (kind === "influencer-ad" && person && !work) {
    const record = studioPeople().find(
      (item) => item.slug === person && item.inquiryEligible,
    );
    if (record)
      return { type: "person", slug: record.slug, label: record.accountName };
  }
}

const studioRequestSchema = studioContactFields
  .omit({ company: true, phone: true, message: true })
  .extend({
    org: studioContactFields.shape.company,
    tel: studioContactFields.shape.phone.default(""),
    body: studioContactFields.shape.message,
    work: studioTargetSlug.optional(),
    person: studioTargetSlug.optional(),
  })
  .transform(
    ({ org, tel, body, work, person, ...contact }, ctx): StudioContact => {
      const target = studioInquiryTarget(contact.kind, work, person);
      if ((work || person) && !target) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["target"],
          message: "문의 종류와 대상을 확인해주세요",
        });
        return z.NEVER;
      }
      const attribution = contact.attribution;
      return {
        ...contact,
        company: org,
        phone: tel,
        message: body,
        target,
        attribution: {
          ...attribution,
          submitPath: "/contact",
          landingPath: cleanPath(attribution.landingPath),
        },
      };
    },
  );

export function parseContactRequest(value: unknown, fromContentPage: boolean) {
  if (
    value &&
    typeof value === "object" &&
    "formId" in value &&
    value.formId === "studio_contact"
  ) {
    const parsed = studioRequestSchema.safeParse(value);
    return parsed.success
      ? { success: true as const, version: 2 as const, payload: parsed.data }
      : { success: false as const, message: parsed.error.issues[0].message };
  }
  const parsed = contactRequestSchema(fromContentPage).safeParse(value);
  return parsed.success
    ? { success: true as const, version: 1 as const, payload: parsed.data }
    : { success: false as const, message: parsed.error.issues[0].message };
}
