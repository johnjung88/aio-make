import Link from "next/link";
import {
  episodeHref,
  episodeLabel,
  episodeState,
  studioChannels,
  workHref,
  type StudioEpisode,
  type StudioWork,
} from "@/lib/studio/catalog";
import { episodePlayback } from "@/lib/studio/playback";
import { StudioPicture } from "./cards";
import { PlayerSlot } from "./player-slot";
import { StudioChannelIcon } from "./shell";
import styles from "./episode.module.css";

export function EpisodePlayer({
  work,
  episode,
  requested,
}: {
  work: StudioWork;
  episode: StudioEpisode;
  requested?: string | string[];
}) {
  const { choices, active, external, embed } = episodePlayback(
    episode,
    requested,
  );
  const caption = episode.number + "화" + (active ? " · " + active.label : "");
  const still = active?.video.thumbnail ?? episode.still;
  const href = episodeHref(work.slug, episode.number);

  return (
    <div
      className={
        styles.page + (work.aspect === "horizontal" ? " horizontal-player" : "")
      }
    >
      <nav className="epbar" aria-label="작품으로 돌아가기">
        <Link href={workHref(work.slug)}>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
          <span>{work.title}</span>
          <b>· {episode.number}화</b>
        </Link>
      </nav>
      <div className="ew band">
        <div className="egrid">
          <div className="player">
            <div className="vbox pic" aria-label={caption}>
              <PlayerSlot
                embed={embed}
                caption={caption}
                key={active?.key ?? "empty"}
              >
                {still && active && <StudioPicture image={still} priority />}
              </PlayerSlot>
            </div>
            {external && (
              <a
                className="player-external ext"
                target="_blank"
                rel="noopener"
                href={external}
              >
                {embed ? "유튜브에서 보기" : "인스타그램에서 보기"}
              </a>
            )}
          </div>
          <div className="eside">
            <nav className="crumb" aria-label="경로">
              <Link href={workHref(work.slug)}>{work.title}</Link>
              <span aria-hidden="true">›</span>
              <span>{episode.number}화</span>
            </nav>
            <h1 className="eh1">
              <span className="no">{episode.number}화</span>
              {episode.title && active && <span>{episode.title}</span>}
            </h1>
            <p className="est">
              <i aria-hidden="true" />
              {episodeLabel(episode)}
              {(episode.adDisclosure || active?.video.adDisclosure) &&
                " · 광고"}
            </p>
            {choices.length > 0 && (
              <div className="blk pb">
                <p className="lab">
                  편
                  <span>
                    지금 보는 편 <b>{active?.label}</b>
                  </span>
                </p>
                <div className="pgrid" aria-label="편 선택">
                  {choices.map((choice) => (
                    <Link
                      key={choice.key}
                      href={href + "?part=" + choice.key}
                      scroll={false}
                      aria-label={choice.label + " 보기"}
                      aria-current={
                        active?.key === choice.key ? "true" : undefined
                      }
                    >
                      {choice.short ? choice.key : choice.label}
                    </Link>
                  ))}
                </div>
                {!choices.some(({ key }) => key === "full") && (
                  <p className="full">
                    {episode.number}화 전체는 편이 모두 올라온 뒤 공개
                  </p>
                )}
              </div>
            )}
            <details className="blk syn sb">
              <summary>
                줄거리
                <span className="cv" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </span>
              </summary>
              <p>
                {(episode.summary ?? work.synopsis).map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </p>
            </details>
            <div className="blk ab">
              <p className="lab">
                전체 화<span>전 {work.episodes.length}화</span>
              </p>
              <ol className="alle">
                {work.episodes.map((item) =>
                  item.number === episode.number ? (
                    <li className="here" aria-current="page" key={item.number}>
                      {item.number}화<small>지금 여기</small>
                    </li>
                  ) : episodeState(item).status === "planned" ? (
                    <li className="soon" key={item.number}>
                      {item.number}화<small>공개 예정</small>
                    </li>
                  ) : (
                    <li key={item.number}>
                      <Link href={episodeHref(work.slug, item.number)}>
                        {item.number}화
                      </Link>
                    </li>
                  ),
                )}
              </ol>
            </div>
            <div className="blk cb2">
              <div className="chlinks">
                {studioChannels.map((channel) => (
                  <a
                    className="chl ext"
                    href={channel.profileUrl}
                    rel="noopener"
                    target="_blank"
                    key={channel.platform}
                  >
                    <StudioChannelIcon platform={channel.platform} />
                    {channel.platform === "instagram"
                      ? "인스타그램에서 팔로우"
                      : "유튜브에서 구독"}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
