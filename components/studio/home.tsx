import Link from "next/link";
import type { CSSProperties } from "react";
import {
  episodeHref,
  episodeLabel,
  episodeState,
  nextEpisodeRelease,
  recentStudioParts,
  studioPeople,
  studioWorks,
  workHref,
  type StudioWork,
} from "@/lib/studio/catalog";
import { ReleaseRefresh } from "./release-refresh";
import {
  ChannelCards,
  PartnerCards,
  PersonCard,
  PlayIcon,
  SectionHeading,
  StudioPicture,
  VideoCard,
} from "./cards";
import { ScrollRow } from "./scroll-row";
import styles from "./home.module.css";

function FeaturedWork({ work }: { work: StudioWork }) {
  const episode = work.episodes[0];
  const open = episodeState(episode).status !== "planned";
  const daily =
    open &&
    episode.parts.some(
      (part) =>
        part.snsScheduledAt && Date.parse(part.publishedAt) > Date.now(),
    );
  const detail = workHref(work.slug);
  const href = open ? episodeHref(work.slug, episode.number) : detail;
  const label = open ? episode.number + "화 보기" : "작품 보기";
  const stills = work.heroStills ?? [];
  const action = (
    <div className="act">
      <span className="state">
        <i aria-hidden="true" />
        {episodeLabel(episode, true)}
        {daily && " · 매일 한 편"}
      </span>
      <Link className="btn" href={href}>
        {open && <PlayIcon />}
        {label}
      </Link>
    </div>
  );
  const title = work.titleLines ?? [work.title];
  const headline = (
    <Link href={detail}>
      {title.map((line, index) => (
        <span key={line} className="l">
          {index > 0 ? " " : ""}
          {line}
        </span>
      ))}
    </Link>
  );
  const side = stills.map((image, index) => (
    <div
      className={["side k2 l", "side k1", "side k1", "side k2 r"][index]}
      key={image.src}
    >
      <StudioPicture image={image} />
    </div>
  ));

  return (
    <section
      className="hero"
      aria-label="대표 작품"
      style={
        work.poster
          ? ({
              "--hero-image": "url(" + work.poster.src + ")",
            } as CSSProperties)
          : undefined
      }
    >
      <div className="stage">
        {side.slice(0, 2)}
        <div className="main">
          <Link className="cover" href={href} aria-label={label}>
            {work.poster && (
              <StudioPicture
                image={work.poster}
                priority
                sizes="(max-width: 760px) 100vw, 360px"
              />
            )}
          </Link>
          {open && (
            <span className="play">
              <PlayIcon />
            </span>
          )}
          <div className="over">
            <h1 className="ttl">{headline}</h1>
            {action}
          </div>
        </div>
        {side.slice(2)}
      </div>
      <div className="info">
        <div className="tags">
          <span>{work.genre}</span>
          <span>시즌 {work.season}</span>
          <span>전 {work.episodes.length}화</span>
        </div>
        <h1 className="ttl dup">
          <Link href={detail}>{work.title}</Link>
        </h1>
        {work.logline && (
          <p className="log">
            {work.logline.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
        )}
        <div className="dup">{action}</div>
      </div>
    </section>
  );
}

export function StudioHome() {
  const [work] = studioWorks();
  const episode = work.episodes[0];
  const open = episodeState(episode).status !== "planned";
  const latest = recentStudioParts().slice(0, 6);
  const detail = workHref(work.slug);
  const href = open ? episodeHref(work.slug, episode.number) : detail;
  const now = Date.now();
  return (
    <div className={styles.page}>
      <ReleaseRefresh
        checkedAt={now}
        nextAt={nextEpisodeRelease(work.episodes, now)}
      />
      <FeaturedWork work={work} />
      <section className="band sec" aria-labelledby="h-works">
        <div className="wrap">
          <SectionHeading
            title="작품"
            id="h-works"
            kicker="AI 드라마로 시작해 영화 · 예능까지"
          />
          <Link className="ep" href={href}>
            <div className="txt">
              <span className="wk">{work.title}</span>
              <span className="no">{episode.number}화</span>
              {open && episode.title && <h3>{episode.title}</h3>}
              <span className="st">
                <i aria-hidden="true" />
                {open &&
                episode.parts.some(
                  (part) =>
                    part.snsScheduledAt &&
                    Date.parse(part.publishedAt) > Date.now(),
                )
                  ? "공개 중 · 매일 한 편"
                  : episodeLabel(episode)}
              </span>
              <span className="go">
                {open && <PlayIcon />}
                {open ? "1화 보기" : "작품 보기"}
              </span>
              <span className="all">
                전 {work.episodes.length}화 · 다음 화 공개 예정
              </span>
            </div>
            <div className="strip">
              {work.cardStills?.map((image) => (
                <div key={image.src}>
                  <StudioPicture image={image} />
                </div>
              ))}
            </div>
          </Link>
          {latest.length > 0 && (
            <>
              <h3 className="row">새로 올라온 영상</h3>
              <ScrollRow className="vids" label="새로 올라온 영상">
                {latest.map(({ work, episode, part }) => {
                  const href = episodeHref(work, episode, part.number);
                  return (
                    <li key={href}>
                      <VideoCard
                        part={part}
                        href={href}
                        label={episode + "화 · " + part.number + "편"}
                      />
                    </li>
                  );
                })}
              </ScrollRow>
            </>
          )}
          <div className="endl">
            <Link href={detail} className="more">
              작품 보기
            </Link>
          </div>
        </div>
      </section>
      <section className="band sec infl" aria-labelledby="h-infl">
        <div className="wrap">
          <SectionHeading
            id="h-infl"
            title="AI 인플루언서"
            kicker="AIO MAKE STUDIO가 운영합니다"
            sub="AI로 만든 인물과 그 인물의 SNS 계정"
          />
          <ul className="people" aria-labelledby="h-infl">
            {studioPeople().map((person) => (
              <li key={person.slug}>
                <PersonCard person={person} />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="band sec" aria-labelledby="h-ch">
        <div className="wrap">
          <SectionHeading
            id="h-ch"
            title="AIO MAKE STUDIO 채널"
            kicker="릴스 · 쇼츠 · 틱톡"
          />
          <ChannelCards />
        </div>
      </section>
      <section className="band sec partner-band" aria-labelledby="h-sis">
        <div className="wrap">
          <SectionHeading id="h-sis" title="함께하는 사이트" />
          <PartnerCards />
        </div>
      </section>
    </div>
  );
}
