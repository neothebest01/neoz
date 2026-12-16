"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import type Lenis from "lenis";
import { copy, sections, type Locale, type Section } from "@/config/copy";
import { site } from "@/config/site";
import { profile } from "@/config/profile";
import { tracks } from "@/config/music";
import { useMedia } from "@/hooks/useMedia";
import { usePresence } from "@/hooks/usePresence";
import { readPreference, writePreference } from "@/lib/preferences";
import { About, Contact, Hero, Projects, type Navigate } from "@/components/sections/Sections";
import { NavigationMenu } from "./NavigationMenu";
import { Footer } from "./Footer";
import { ScrollReveal } from "@/components/effects/ScrollReveal";
import type { NowPlaying } from "@/components/audio/Player";

const Cursor = dynamic(
  () => import("@/components/effects/CustomCursor").then((module) => module.CustomCursor),
  { ssr: false },
);
const Player = dynamic(() => import("@/components/audio/Player"), { ssr: false });
const Island = dynamic(() => import("./DynamicIsland").then((module) => module.DynamicIsland), {
  ssr: false,
});

export function Portfolio({ year }: { year: number }) {
  const [locale, setLocale] = useState<Locale>("en");
  const [performance, setPerformance] = useState(false);
  const [active, setActive] = useState<Section>("home");
  const [raised, setRaised] = useState(false);
  const [nowPlaying, setNowPlaying] = useState<NowPlaying>();
  const [toast, setToast] = useState<{ text: string }>();
  const reducedMotion = useMedia("(prefers-reduced-motion: reduce)", true);
  const finePointer = useMedia("(any-hover: hover) and (any-pointer: fine)");
  const compact = useMedia("(max-width: 800px), (pointer: coarse)");
  const still = reducedMotion || performance;
  const presence = usePresence(site.features.discordPresence ? profile.discordId : undefined);
  const lenis = useRef<Lenis | null>(null);
  const progress = useRef<HTMLDivElement>(null);
  const bass = useRef(0);
  const updateBass = useCallback((level: number) => {
    bass.current = level;
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setLocale(readPreference("locale") === "vi" ? "vi" : "en");
      setPerformance(readPreference("performance") === "true");
      // A reload while the menu locks scrolling can restore scrollY to zero.
      const section = sections.find((entry) => window.location.hash === `#${entry}`);
      if (window.scrollY === 0 && section && section !== "home") {
        document.getElementById(section)?.scrollIntoView();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    const preventContextMenu = (event: MouseEvent) => event.preventDefault();
    document.addEventListener("contextmenu", preventContextMenu);
    return () => document.removeEventListener("contextmenu", preventContextMenu);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(undefined), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (still || !site.features.smoothScroll) return;
    let cancelled = false;
    import("lenis")
      .then(({ default: Engine }) => {
        if (!cancelled)
          lenis.current = new Engine({ autoRaf: true, smoothWheel: false, syncTouch: false });
      })
      .catch(() => {
        /* Native anchor scrolling remains available. */
      });
    return () => {
      cancelled = true;
      lenis.current?.destroy();
      lenis.current = null;
    };
  }, [still]);

  useEffect(() => {
    let frame = 0;
    const nodes = sections.flatMap((section) => {
      const node = document.getElementById(section);
      return node ? [{ section, node }] : [];
    });

    function update() {
      frame = 0;
      // The modal freezes document scroll with a fixed body. Preserve the active section until it closes.
      if (document.body.classList.contains("menu-open")) return;
      const viewed = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const marker = Math.max(100, window.innerHeight * 0.28);
      let current: Section = "home";
      for (const { section, node } of nodes) {
        if (node.getBoundingClientRect().top <= marker) current = section;
      }
      if (max > 0 && viewed >= max - 3) current = "contact";
      setActive(current);
      setRaised(viewed > 24);
      if (progress.current)
        progress.current.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, viewed / max)) : 0})`;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  const go = useCallback(
    (section: Section) => {
      const node = document.getElementById(section);
      if (!node) return;
      if (location.hash !== `#${section}`) history.pushState(null, "", `#${section}`);
      document.getElementById(`${section}-heading`)?.focus({ preventScroll: true });
      if (lenis.current) {
        lenis.current.scrollTo(node, { offset: -79, duration: 0.75 });
      } else {
        node.scrollIntoView({
          behavior: still || !site.features.smoothScroll ? "instant" : "smooth",
        });
      }
    },
    [still],
  );

  const navigate: Navigate = (event, section) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    go(section);
  };

  const music = site.features.musicPlayer && tracks.length > 0;
  const preferences = (
    <div className="preferences">
      <div className="locale-switch">
        {(["en", "vi"] as const).map((language) => (
          <button
            key={language}
            type="button"
            lang={language}
            aria-label={language === "en" ? "English" : "Tiếng Việt"}
            aria-pressed={locale === language}
            onClick={() => {
              setLocale(language);
              writePreference("locale", language);
            }}
          >
            {language.toUpperCase()}
          </button>
        ))}
      </div>
      <label className="performance-control">
        <input
          type="checkbox"
          checked={performance}
          onChange={(event) => {
            const value = event.target.checked;
            setPerformance(value);
            writePreference("performance", String(value));
          }}
        />
        {copy[locale].performance}
      </label>
    </div>
  );

  return (
    <div className="portfolio" data-still={still} data-music={music}>
      <a className="skip-link" href="#main-content">
        {copy[locale].skip}
      </a>
      <NavigationMenu
        active={active}
        locale={locale}
        atHome={!raised}
        navigate={go}
        performance={performance}
        preferences={preferences}
      />
      <div ref={progress} className="scroll-progress" aria-hidden="true" />
      <main id="main-content" tabIndex={-1}>
        <Hero
          locale={locale}
          navigate={navigate}
          still={still}
          appearance={compact ? "light" : "full"}
          bass={bass}
        />
        <About locale={locale} presence={presence} />
        <Projects locale={locale} />
        <Contact locale={locale} notify={(text) => setToast({ text })} />
      </main>
      <Footer
        locale={locale}
        navigate={navigate}
        year={year}
        preferences={preferences}
        showBackToTop={raised}
      />
      <ScrollReveal enabled={!still} />
      {site.features.customCursor && !still && finePointer && <Cursor />}
      {music && (
        <Player
          locale={locale}
          tracks={tracks}
          motion={!still}
          onBass={updateBass}
          onChange={setNowPlaying}
        />
      )}
      {site.features.dynamicIsland && (
        <Island locale={locale} presence={presence} audio={nowPlaying} />
      )}
      <div className={toast ? "toast is-visible" : "toast"} role="status">
        {toast?.text}
      </div>
    </div>
  );
}
