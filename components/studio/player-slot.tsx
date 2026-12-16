"use client";

import { useState } from "react";

export function PlayerSlot({
  embed,
  caption,
  children,
}: {
  embed?: string;
  caption: string;
  children?: React.ReactNode;
}) {
  const [loaded, setLoaded] = useState(false);
  return embed && loaded ? (
    <iframe
      src={embed}
      title={caption}
      allow="autoplay; encrypted-media; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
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
  );
}
