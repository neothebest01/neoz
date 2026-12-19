"use client";

import { useEffect, useState } from "react";

export function SiteLoader({ brand }: { brand: string }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const finish = () => setReady(true);
    if (document.readyState === "complete") {
      const frame = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(frame);
    }

    window.addEventListener("load", finish, { once: true });
    return () => window.removeEventListener("load", finish);
  }, []);

  return (
    <div className="site-loader" data-ready={ready} aria-hidden="true">
      <div className="site-loader-mark">
        <div className="site-loader-name" lang="ja">
          {Array.from(brand, (character) => <span key={character}>{character}</span>)}
        </div>
        <div className="site-loader-track"><span /></div>
      </div>
    </div>
  );
}
