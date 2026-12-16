import { NextResponse, after } from "next/server";
import { parseContactRequest } from "@/lib/studio/contact";
import { sameOrigin, readJson, rateLimit } from "@/lib/http";
import { inquiryStoreReady, localMode } from "@/lib/local-store";
import { saveInquiry, notifyInquiry } from "@/lib/inquiry-submit";
import { sendMetaLead } from "@/lib/meta-conversions";
export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json(
      { success: false, error: "요청 출처를 확인할 수 없습니다" },
      { status: 403 },
    );
  try {
    let fromContentPage = false;
    try {
      const referer = new URL(request.headers.get("referer") ?? "");
      fromContentPage =
        referer.host ===
          (request.headers.get("host") ?? new URL(request.url).host) &&
        /^\/content(?:\/|$)/.test(referer.pathname);
    } catch {}
    const parsed = parseContactRequest(
      await readJson(request),
      fromContentPage,
    );
    if (!parsed.success)
      return NextResponse.json(
        { success: false, error: parsed.message },
        { status: 400 },
      );
    if (
      process.env.VERCEL_ENV === "preview" ||
      !inquiryStoreReady() ||
      (!localMode() && process.env.CONTACT_PUBLIC_ENABLED !== "true")
    )
      return NextResponse.json(
        {
          success: false,
          error:
            "지금은 문의를 저장할 수 없습니다 입력 내용을 유지한 채 잠시 후 다시 시도해주세요",
        },
        { status: 503 },
      );
    if (!(await rateLimit(request, "contact", 5, 600)))
      return NextResponse.json(
        {
          success: false,
          error: "접수가 잠시 제한되었습니다 잠시 뒤 다시 시도해주세요",
        },
        { status: 429 },
      );
    const envelope = {
      id: parsed.payload.idempotencyKey,
      receivedAt: new Date().toISOString(),
    };
    const data = await saveInquiry(
      parsed.version === 2
        ? { ...envelope, version: 2, payload: parsed.payload }
        : { ...envelope, version: 1, payload: parsed.payload },
    );
    if (!data.duplicate) {
      if (!localMode())
        after(() =>
          sendMetaLead(
            request,
            data,
            parsed.version === 2 ? parsed.payload.kind : parsed.payload.service,
            parsed.payload.attribution.submitPath,
          ),
        );
      after(async () => {
        try {
          await notifyInquiry(data.inquiryId);
        } catch {
          console.error("[inquiry-notification] pending reconciliation");
        }
      });
    }
    return NextResponse.json(
      { success: true, data },
      { status: data.duplicate ? 200 : 201 },
    );
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    const status =
      code === "IDEMPOTENCY_CONFLICT"
        ? 409
        : code === "REQUEST_TOO_LARGE"
          ? 413
          : error instanceof SyntaxError
            ? 400
            : 503;
    return NextResponse.json(
      {
        success: false,
        error:
          status === 409
            ? "이미 접수된 요청과 내용이 다릅니다 새 문의를 작성해주세요"
            : status === 400 || status === 413
              ? "문의 입력 형식과 길이를 확인해주세요"
              : "접수 결과를 확인하지 못했습니다 입력 내용을 유지한 채 다시 시도해주세요",
      },
      { status },
    );
  }
}
