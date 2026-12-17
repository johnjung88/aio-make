import Link from "next/link";
import type { CSSProperties } from "react";
import {
  episodeHref,
  episodeLabel,
  episodeState,
  nextEpisodeRelease,
  personHref,
  publicPerson,
  studioCast,
  studioChannels,
  studioSynopsis,
  upcomingParts,
  workHref,
  type StudioEpisode,
  type StudioWork,
} from "@/lib/studio/catalog";
import { episodePlayback } from "@/lib/studio/playback";
import {
  ChannelCards,
  PlayIcon,
  SectionHeading,
  StudioPicture,
  VideoCard,
} from "./cards";
import { ScrollRow } from "./scroll-row";
import { NextPart, OpenTime } from "./episode-release";
import { PlayerSlot } from "./player-slot";
import { ReleaseRefresh } from "./release-refresh";
import releaseStyles from "./episode-release.module.css";
import { StudioChannelIcon } from "./shell";
import styles from "./work.module.css";

function WorkEpisode({
  work,
  episode,
  now,
}: {
  work: StudioWork;
  episode: StudioEpisode;
  now: number;
}) {
  const { parts, fullVideo, status } = episodeState(episode, now);
  const upcoming = upcomingParts(episode, now);
  if (status === "planned")
    return (
      <li className="er soon">
        <span className="en">{episode.number}화</span>
        <span className="sn">공개 예정</span>
      </li>
    );
  const href = episodeHref(work.slug, episode.number);
  const still = episode.still ?? work.poster;
  return (
    <li className="er">
      <div className="erh">
        <Link className="erl" href={href}>
          <span className="th">{still && <StudioPicture image={still} />}</span>
          <span className="en">{episode.number}화</span>
          {episode.title && <span className="et">{episode.title}</span>}
          <span className="st">
            <i aria-hidden="true" />
            {episodeLabel(episode)}
            {episode.adDisclosure && " · 광고"}
          </span>
        </Link>
      </div>
      <details className="work-parts">
        <summary>{episode.number}화 편 목록</summary>
        <div className="erp">
          <ScrollRow className="pieces" label={episode.number + "화 편 목록"}>
            {parts.map((part) => (
              <li key={part.number}>
                <VideoCard
                  part={part}
                  label={part.number + "편"}
                  href={episodeHref(work.slug, episode.number, part.number)}
                />
              </li>
            ))}
            {upcoming.map((part) => (
              <li key={part.number}>
                <div className="vid upcoming">
                  <div className="pic">
                    <span>
                      <OpenTime at={part.publishedAt} />
                      <br />
                      공개
                    </span>
                  </div>
                  <p>{part.number}편</p>
                </div>
              </li>
            ))}
          </ScrollRow>
          {fullVideo ? (
            <Link className="full" href={href + "?part=full"}>
              {episode.number}화 전체 영상
            </Link>
          ) : (
            !episode.mediaSource && <p className="full">합본 공개일 미정</p>
          )}
        </div>
      </details>
    </li>
  );
}

export function WorkDetail({
  work,
  requested,
}: {
  work: StudioWork;
  requested?: string | string[];
}) {
  const first = work.episodes[0];
  const available = work.episodes.find(
    (episode) => episodeState(episode).status !== "planned",
  );
  const characters = studioCast(work);
  const scheduled = work.episodes.find((episode) =>
    episode.parts.some((part) => part.snsScheduledAt),
  );
  const now = Date.now();
  const playback = scheduled && episodePlayback(scheduled, requested, now);
  const active = playback?.active;
  const next = playback?.next;
  const caption = scheduled?.number + "화 · " + active?.label;
  return (
    <div className={styles.page}>
      <ReleaseRefresh
        checkedAt={now}
        nextAt={nextEpisodeRelease(work.episodes, now)}
      />
      <section
        className="whero band"
        aria-labelledby="h-work"
        style={
          work.poster
            ? ({
                "--hero-image": "url(" + work.poster.src + ")",
              } as CSSProperties)
            : undefined
        }
      >
        <div className="wrap wgrid">
          <div className="pstage">
            <div className="poster pic">
              {work.poster && (
                <StudioPicture
                  image={work.poster}
                  priority
                  sizes="(max-width: 760px) 72vw, 405px"
                />
              )}
            </div>
          </div>
          <div className="wtxt">
            <div className="tags">
              <span>{work.genre}</span>
              <span>시즌 {work.season}</span>
              <span>전 {work.episodes.length}화</span>
            </div>
            <h1 className="wttl" id="h-work">
              {(work.titleLines ?? [work.title]).map((line, index) => (
                <span className="l" key={line}>
                  {index > 0 ? " " : ""}
                  {line}
                </span>
              ))}
            </h1>
            <p className="intro">
              {studioSynopsis(work).map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            {first && (
              <p className="wst">
                <i aria-hidden="true" />
                {episodeLabel(available ?? first, true)}
              </p>
            )}
            <div className="acts">
              {available && (
                <Link
                  className="btn"
                  href={episodeHref(work.slug, available.number)}
                >
                  <PlayIcon />
                  {available.number}화 보기
                </Link>
              )}
              <div className="chlinks">
                {studioChannels.map((channel) => (
                  <a
                    className="chl ext"
                    href={channel.profileUrl}
                    target="_blank"
                    rel="noopener"
                    key={channel.platform}
                  >
                    <StudioChannelIcon platform={channel.platform} />
                    {channel.label}
                  </a>
                ))}
              </div>
            </div>
            <p className="aimark">AI로 만든 작품입니다</p>
          </div>
        </div>
      </section>
      {active && (active.video.siteVideoUrl || playback?.embed) && (
        <section className="band sec" aria-labelledby="h-watch">
          <div className={`wrap ${releaseStyles.watch}`}>
            <h2 id="h-watch">{caption}</h2>
            <div className={releaseStyles.watchFrame}>
              <PlayerSlot
                caption={caption}
                video={active.video.siteVideoUrl}
                poster={active.video.thumbnail?.src}
                embed={playback?.embed}
                external={playback?.external}
                videoId={work.slug + "-" + scheduled?.number + "-" + active.key}
                contentSlug={work.slug + "-" + scheduled?.number}
                key={
                  active.key +
                  ":" +
                  (playback?.embed ?? active.video.siteVideoUrl)
                }
              >
                {playback?.embed && active.video.thumbnail && (
                  <StudioPicture image={active.video.thumbnail} priority />
                )}
              </PlayerSlot>
            </div>
            {playback?.embed && playback.external && (
              <a
                className="ext"
                href={playback.external}
                target="_blank"
                rel="noopener"
              >
                유튜브에서 보기
              </a>
            )}
            {next && (
              <NextPart
                href={workHref(work.slug) + "?part=" + next.key}
                label={next.label}
              />
            )}
          </div>
        </section>
      )}
      <section className="band sec" aria-labelledby="h-eps">
        <div className="wrap">
          <SectionHeading
            id="h-eps"
            title="화 목록"
            kicker={
              "시즌 " + work.season + " · 전 " + work.episodes.length + "화"
            }
          />
          <ol className="eplist">
            {work.episodes.map((episode) => (
              <WorkEpisode
                episode={episode}
                work={work}
                now={now}
                key={episode.number}
              />
            ))}
          </ol>
        </div>
      </section>
      {characters.length > 0 && (
        <section className="band sec castb" aria-labelledby="h-cast">
          <div className="wrap">
            <SectionHeading id="h-cast" title="등장인물" />
            <ScrollRow className="cast" label="등장인물">
              {characters.map((role) => {
                const person = role.personSlug && publicPerson(role.personSlug);
                return (
                  <li className="cc" key={role.name}>
                    <div className="pic">
                      {role.portrait ? (
                        <StudioPicture image={role.portrait} />
                      ) : (
                        <b>{role.name}</b>
                      )}
                    </div>
                    <h3>
                      {person ? (
                        <Link href={personHref(person.slug)}>{role.name}</Link>
                      ) : (
                        role.name
                      )}
                    </h3>
                    <p>{role.description}</p>
                  </li>
                );
              })}
            </ScrollRow>
          </div>
        </section>
      )}
      <section className="band sec" aria-labelledby="h-ch">
        <div className="wrap">
          <SectionHeading
            id="h-ch"
            title="AIO MAKE STUDIO 채널"
            kicker="릴스 · 쇼츠 · 틱톡"
          />
          <ChannelCards work={work} />
        </div>
      </section>
      <section className="band cb" aria-label="협업">
        <div className="wrap">
          <Link
            className="cband"
            href={"/contact?kind=sponsorship&work=" + work.slug}
          >
            <span>이 작품과 협업하기</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </section>
    </div>
  );
}
