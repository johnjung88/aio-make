import { NextResponse } from "next/server";
import {
  shortLinkDestination,
  trackingAccounts,
} from "@/lib/tracking-config";
import { studioShortLinkDestination } from "@/lib/studio/short-links";

export function GET(request: Request) {
  const url = new URL(request.url);
  const parts = url.pathname.slice(4).split("/");
  const [channel, ...tail] = parts;
  let legacy = false;
  let location = "/";
  try {
    legacy = Object.hasOwn(trackingAccounts, decodeURIComponent(channel));
  } catch {}
  if (legacy) {
    let segments: string[] = [];
    try {
      segments = parts.map(decodeURIComponent);
    } catch {}
    location = shortLinkDestination(segments, url.searchParams);
  } else {
    location = studioShortLinkDestination(channel, tail.join("/"));
  }
  // A relative Location preserves the requesting host, including loopback previews.
  return new NextResponse(null, {
    status: legacy ? 307 : 302,
    headers: {
      Location: location,
      "Cache-Control": "no-store",
      ...(!legacy && { "X-Robots-Tag": "noindex" }),
    },
  });
}
