import "server-only";
import { headers } from "next/headers";
import { localStudioReviewAllowed } from "./playback";

export async function studioLocalReview() {
  if (
    process.env.AIO_STUDIO_LOCAL_REVIEW !== "1" ||
    process.env.VERCEL ||
    process.env.VERCEL_ENV
  )
    return false;
  const request = await headers();
  return localStudioReviewAllowed(
    request.get("host"),
    request.get("x-forwarded-host"),
    request.get("x-forwarded-for"),
    process.env.AIO_STUDIO_LOCAL_REVIEW,
    process.env.VERCEL,
  );
}
