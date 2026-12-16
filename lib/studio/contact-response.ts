export function studioContactResponse(status: number, body: unknown) {
  if (!body || typeof body !== "object" || !("success" in body)) return null;
  if (
    (status === 200 || status === 201) &&
    body.success === true &&
    "data" in body &&
    body.data &&
    typeof body.data === "object" &&
    "inquiryId" in body.data &&
    "duplicate" in body.data &&
    typeof body.data.inquiryId === "string" &&
    typeof body.data.duplicate === "boolean"
  ) {
    return { inquiryId: body.data.inquiryId, duplicate: body.data.duplicate };
  }
  return null;
}
