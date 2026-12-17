import Link from "next/link";
import {
  episodeSchedule,
  nextKoreanMidnight,
  workHref,
  type StudioEpisode,
} from "@/lib/studio/catalog";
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

export function ReleaseSchedule({
  episode,
  now,
}: {
  episode: StudioEpisode;
  now: number;
}) {
  const rows = episodeSchedule(episode, now);
  if (!rows.length) return null;
  const next = rows.find(
    ({ publishedAt, open }) => !open && Date.parse(publishedAt) > now,
  );
  return (
    <section
      className={styles.schedule}
      aria-label={episode.number + "화 공개 일정"}
    >
      {rows.some(({ today }) => today) && (
        <ReleaseRefresh checkedAt={now} nextAt={nextKoreanMidnight(now)} />
      )}
      <h2>공개 일정</h2>
      <p>2편부터 사이트에서 먼저 · 한국 시간</p>
      <table>
        <thead>
          <tr>
            <th scope="col">편</th>
            <th scope="col">사이트 공개</th>
            <th scope="col">
              유튜브 쇼츠
              <br />
              공개 예정
            </th>
            <th scope="col">
              틱톡
              <br />
              공개 예정
            </th>
            <th scope="col">
              인스타 릴스
              <br />
              공개 예정
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ number, publishedAt, snsScheduledAt, open, today }) => {
            const published = new Date(publishedAt);
            const sns = new Date(snsScheduledAt);
            const date = localDate.format(published);
            const flag = today
              ? "오늘 공개"
              : next?.number === number
                ? "다음 공개"
                : undefined;
            return (
              <tr key={number} className={flag ? styles.highlight : undefined}>
                <th scope="row">
                  {number}편{!open && " 공개 예정"}
                  {flag && <small>{flag}</small>}
                </th>
                <td>
                  <time dateTime={publishedAt}>
                    {date} {localTime.format(published)}
                  </time>
                </td>
                <td>
                  <time dateTime={snsScheduledAt}>
                    {localDate.format(sns)} {localTime.format(sns)}
                  </time>
                </td>
                <td>
                  <time dateTime={snsScheduledAt}>
                    {localDate.format(sns)} {localTime.format(sns)}
                  </time>
                </td>
                <td>
                  <time dateTime={snsScheduledAt}>
                    {localDate.format(sns)} {localTime.format(sns)}
                  </time>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p>합본 공개일 미정</p>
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
