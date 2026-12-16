"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { site } from "@/config/site";

const BlackHoleCanvas = dynamic(() => import("./BlackHoleCanvas"), { ssr: false });

class GraphicsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function BlackHole({
  still,
  appearance,
  label,
  bass,
}: {
  still: boolean;
  appearance: "full" | "light";
  label: string;
  bass: RefObject<number>;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (still || !site.features.blackHole) return;
    const node = root.current;
    if (!node) return;
    const probe = requestAnimationFrame(() => {
      const gl = document.createElement("canvas").getContext("webgl2");
      setSupported(Boolean(gl));
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    });
    let visible = true;
    const sync = () => setActive(visible && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(node);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(probe);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [still]);

  return (
    <div className="black-hole" ref={root} role="img" aria-label={label}>
      <Image
        className="black-hole-still"
        src={site.heroStill}
        alt=""
        fill
        preload
        sizes="(max-width: 800px) 100vw, 65vw"
      />
      {!still && supported && site.features.blackHole && (
        <GraphicsBoundary>
          <BlackHoleCanvas active={active} appearance={appearance} root={root} bass={bass} />
        </GraphicsBoundary>
      )}
    </div>
  );
}
