"use client";

import { useEffect, useRef, useState } from "react";
import { loadYoutube, youtubePlayer } from "@/components/tracking";
import styles from "./episode-release.module.css";

export function PlayerSlot({
  embed,
  caption,
  video,
  poster,
  external,
  children,
}: {
  embed?: string;
  caption: string;
  video?: string;
  poster?: string;
  external?: string;
  children?: React.ReactNode;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = host.current;
    if (!embed || !loaded || !container) return;
    const url = new URL(embed);
    url.searchParams.set("enablejsapi", "1");
    url.searchParams.set("origin", window.location.origin);
    url.searchParams.set("playsinline", "1");
    const iframe = document.createElement("iframe");
    iframe.title = caption;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allowFullscreen = true;
    iframe.src = url.href;
    container.appendChild(iframe);
    let player: ReturnType<typeof youtubePlayer> | undefined;
    let active = true;
    const timeout = window.setTimeout(() => setFailed(true), 12000);
    void loadYoutube()
      .then((api) => {
        if (!active) return;
        player = youtubePlayer(api, iframe, {
          onReady: () => {
            window.clearTimeout(timeout);
          },
          onError: () => setFailed(true),
        });
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      window.clearTimeout(timeout);
      player?.destroy();
      iframe.remove();
    };
  }, [caption, embed, loaded]);

  return (
    <>
      {embed && loaded ? (
        <div className={styles.youtube} ref={host} />
      ) : video ? (
        <video
          className={styles.video}
          src={video}
          poster={poster}
          aria-label={caption}
          controls
          playsInline
          preload="none"
          onError={() => setFailed(true)}
        />
      ) : (
        <>
          {children}
          {embed && (
            <button
              type="button"
              className="vplay"
              onClick={() => setLoaded(true)}
              aria-label={caption + " 재생"}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 3.5v17l14-8.5z" />
              </svg>
            </button>
          )}
        </>
      )}
      {failed && (
        <div className={styles.playbackError} role="status">
          지금 재생이 어렵습니다
          {embed && external && (
            <>
              {" "}
              ·{" "}
              <a href={external} target="_blank" rel="noopener">
                유튜브에서 보기
              </a>
            </>
          )}
        </div>
      )}
    </>
  );
}
