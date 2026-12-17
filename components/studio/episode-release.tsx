import Link from "next/link";
import { workHref } from "@/lib/studio/catalog";
import { ReleaseRefresh } from "./release-refresh";
import styles from "./episode-release.module.css";

const localDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul",
  month: "numeric",
  day: "numeric",
});
const localTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Seoul",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const releaseDate = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "long",
  day: "numeric",
});

// 사이트 공개 시각 「12/19 19:30」(한국 시간)
export function OpenTime({ at }: { at: string }) {
  const time = new Date(at);
  return (
    <time dateTime={at}>
      {localDate.format(time)} {localTime.format(time)}
    </time>
  );
}

export function EpisodeWaiting({
  title,
  slug,
  checkedAt,
  opensAt,
}: {
  title: string;
  slug: string;
  checkedAt: number;
  opensAt: number;
}) {
  return (
    <section className={styles.waiting}>
      <ReleaseRefresh checkedAt={checkedAt} nextAt={opensAt} />
      <p>{title}</p>
      <h1>1화 공개 예정</h1>
      <p>
        <time dateTime={new Date(opensAt).toISOString()}>
          {releaseDate.format(opensAt)} {localTime.format(opensAt)}
        </time>
        {" · 한국 시간"}
      </p>
      <Link className={styles.next} href={workHref(slug)}>
        작품으로 돌아가기
      </Link>
    </section>
  );
}

export function NextPart({ href, label }: { href: string; label: string }) {
  return (
    <Link className={styles.next} href={href} scroll={false} prefetch={false}>
      다음 편으로 · {label}
    </Link>
  );
}
