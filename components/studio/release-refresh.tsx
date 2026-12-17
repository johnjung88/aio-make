"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function ReleaseRefresh({
  checkedAt,
  nextAt,
}: {
  checkedAt: number;
  nextAt?: number;
}) {
  const router = useRouter();
  useEffect(() => {
    if (nextAt === undefined) return;
    const remaining = nextAt - checkedAt;
    const deadline = performance.now() + remaining;
    let refreshed = false;
    const refresh = () => {
      if (refreshed || document.visibilityState === "hidden") return;
      refreshed = true;
      router.refresh();
    };
    const onVisible = () => {
      if (performance.now() >= deadline) refresh();
    };
    const timeout = window.setTimeout(refresh, remaining);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onVisible);
    return () => {
      window.clearTimeout(timeout);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onVisible);
    };
  }, [checkedAt, nextAt, router]);
  return null;
}
