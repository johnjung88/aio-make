import { NextResponse, type NextRequest } from "next/server";
import { campaignQuery, legacyDestination } from "@/lib/redirects";

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const bypass = /^\/(?:api|admin|go|_next)(?:\/|$)/i.test(pathname) || pathname.includes(".");
  const legacy = bypass ? null : legacyDestination(pathname);
  const path = legacy ?? (pathname.replace(/\/$/, "") || "/");
  if (path === pathname) return NextResponse.next();
  const url = new URL(request.url);
  url.pathname = path;
  if (legacy) url.search = campaignQuery(url.searchParams);
  return NextResponse.redirect(url, legacy ? 301 : 308);
}
