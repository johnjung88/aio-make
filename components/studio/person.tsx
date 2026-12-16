import Link from "next/link";
import type { CSSProperties } from "react";
import {
  episodeHref,
  episodeLabel,
  episodeState,
  studioCast,
  studioPeople,
  studioPosts,
  studioWork,
  workHref,
  type StudioPerson,
} from "@/lib/studio/catalog";
import { PersonCard, PlayIcon, StudioPicture } from "./cards";
import { ScrollRow } from "./scroll-row";
import { StudioChannelIcon } from "./shell";
import styles from "./people.module.css";

function Invite({ person }: { person?: StudioPerson }) {
  const inquiry =
    "/contact?kind=influencer-ad" + (person ? "&person=" + person.slug : "");
  return (
    <aside className="band ask" aria-label="협업">
      <div className="wrap">
        <Link href={inquiry}>
          <span>
            {person ? "이 인플루언서와 협업하기" : "AI 인플루언서와 협업하기"}
          </span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </aside>
  );
}

export function StudioPeople() {
  return (
    <div className={styles.list}>
      <section className="band head" aria-labelledby="h-page">
        <div className="wrap">
          <h1 id="h-page">AI 인플루언서</h1>
          <p className="sub">AIO MAKE STUDIO가 운영하는 AI 인물과 계정</p>
          <p className="note">
            <i aria-hidden="true" />
            AI로 만든 인물입니다
          </p>
        </div>
      </section>
      <section className="band cast" aria-label="인물">
        <div className="wrap">
          <ul className="people">
            {studioPeople().map((person) => (
              <li key={person.slug}>
                <PersonCard person={person} heading="h2" />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Invite />
    </div>
  );
}

function Appearances({ person }: { person: StudioPerson }) {
  const credits = person.appearances.flatMap((item) => {
    if (!item.approved) return [];
    const work = studioWork(item.work);
    if (!work) return [];
    const episode = work.episodes.find(
      (episode) => episode.number === item.firstEpisode,
    );
    const role = studioCast(work).find(
      (role) =>
        role.personSlug === person.slug &&
        role.firstEpisode === item.firstEpisode,
    );
    return episode && role && episodeState(episode).status !== "planned"
      ? [{ work, episode, role }]
      : [];
  });
  if (!credits.length) return null;

  return (
    <section className="band sec works" aria-labelledby="h-works">
      <div className="wrap">
        <h2 className="shd" id="h-works">
          출연 작품
        </h2>
        <ul className="wlist">
          {credits.map(({ work, episode, role }) => (
            <li className="wc" key={work.slug + "-" + episode.number}>
              <div className="wpo">
                {work.poster && <StudioPicture image={work.poster} />}
              </div>
              <div className="wmain">
                <div className="tags">
                  <span>{work.genre}</span>
                  <span>시즌 {work.season}</span>
                  <span>전 {work.episodes.length}화</span>
                </div>
                <h3 className="wt">{work.title}</h3>
                <div className="role">
                  {role.portrait && (
                    <div className="rp">
                      <StudioPicture image={role.portrait} />
                    </div>
                  )}
                  <div>
                    <p className="rn">{role.name} 역</p>
                    <p className="rl">{role.description}</p>
                  </div>
                </div>
                <p className="wst">
                  <i aria-hidden="true" />
                  {episodeLabel(episode, true)}
                </p>
              </div>
              <div className="wacts">
                <Link className="wb1" href={workHref(work.slug)}>
                  작품 보기
                </Link>
                <Link
                  className="wb2"
                  href={episodeHref(work.slug, episode.number)}
                >
                  <PlayIcon />
                  {episode.number}화 보기
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function PersonDetail({
  person,
  review = false,
}: {
  person: StudioPerson;
  review?: boolean;
}) {
  const posts = studioPosts(person).slice(0, 6);
  const others = studioPeople().filter((item) => item.slug !== person.slug);

  return (
    <div
      className={styles.profile}
      style={
        person.portrait
          ? ({
              "--person-image": "url(" + person.portrait.src + ")",
            } as CSSProperties)
          : undefined
      }
    >
      <section className="band hero" aria-labelledby="h-name">
        <div className="wrap">
          <Link className="back" href="/influencers">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M15 5l-7 7 7 7" />
            </svg>
            AI 인플루언서
          </Link>
          <div className="face">
            <div className="who">
              <p className="tg">{person.category}</p>
              <h1 id="h-name">{person.accountName}</h1>
              {person.tagline && <p className="one">{person.tagline}</p>}
              <a
                className="btn ext"
                href={person.profileUrl}
                target="_blank"
                rel="noopener"
              >
                <StudioChannelIcon platform="instagram" />
                인스타그램에서 보기
              </a>
            </div>
            <div className="portrait">
              <div className="disc">
                {person.portrait && (
                  <StudioPicture image={person.portrait} priority />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="band sec body" aria-labelledby="h-intro">
        <div className="wrap">
          <h2 className="shd" id="h-intro">
            소개
          </h2>
          <div className="about">
            <div className="cat">
              <p className="k">카테고리</p>
              <p className="big">{person.field}</p>
              {person.specialty && <p className="sub">{person.specialty}</p>}
              {person.topics?.length ? (
                <ul className="kw" aria-label="다루는 주제">
                  {person.topics.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="say">
              <p className="lead">{person.intro}</p>
              {person.bio?.length ? (
                <p className="txt">
                  {person.bio.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>
      <Appearances person={person} />
      <section className="band sec postsec" aria-label="게시물">
        <div className="wrap">
          <div className="posts">
            <p className="lbl">
              <a
                className="ext"
                href={person.profileUrl}
                target="_blank"
                rel="noopener"
              >
                인스타그램 @{person.handle}
              </a>
            </p>
            {posts.length > 0 && (
              <ul className="grid6" aria-label="게시물">
                {posts.map((post) => (
                  <li className="tile" key={post.url}>
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noopener"
                      aria-label={
                        post.thumbnail.alt || "인스타그램 게시물 보기"
                      }
                    >
                      <StudioPicture image={post.thumbnail} />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {review && !posts.length && (
              <ul className="grid6" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <li className="tile" key={index}>
                    <StudioChannelIcon platform="instagram" />
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="mark">
            <i aria-hidden="true" />
            AI로 만든 인물입니다
          </p>
        </div>
      </section>
      {others.length > 0 && (
        <section className="band sec others" aria-labelledby="h-others">
          <div className="wrap">
            <h2 id="h-others">다른 AI 인플루언서</h2>
            <ScrollRow className="people" label="다른 AI 인플루언서">
              {others.map((item) => (
                <li key={item.slug}>
                  <PersonCard person={item} />
                </li>
              ))}
            </ScrollRow>
          </div>
        </section>
      )}
      <Invite person={person} />
    </div>
  );
}
