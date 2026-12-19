import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { copy, sectionHref, sections, type Locale, type Section } from "@/config/copy";
import { profile } from "@/config/profile";
import { site } from "@/config/site";
import { configuredSocials } from "@/config/socials";
import { useMedia } from "@/hooks/useMedia";

function dismissDialog(panel: HTMLDialogElement) {
  if (panel.dataset.fallback) {
    panel.removeAttribute("open");
    delete panel.dataset.fallback;
    panel.dispatchEvent(new Event("close"));
  } else {
    panel.close();
  }
}

export function NavigationMenu({
  active,
  locale,
  performance,
  preferences,
  navigate,
  atHome,
}: {
  active: Section;
  locale: Locale;
  performance: boolean;
  preferences: React.ReactNode;
  navigate: (section: Section) => void;
  atHome: boolean;
}) {
  const t = copy[locale];
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const desktopNav = useRef<HTMLElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closingFor = useRef<Section | null>(null);
  const restore = useRef<(() => void) | null>(null);
  const mobile = useMedia("(max-width: 680px)");

  useEffect(() => {
    const nav = desktopNav.current;
    const highlight = indicator.current;
    if (!nav || !highlight || mobile) return;

    let frame = 0;

    function positionIndicator() {
      if (!nav || !highlight) return;
      const link = nav.querySelector<HTMLAnchorElement>('a:hover')
        ?? nav.querySelector<HTMLAnchorElement>('a:focus-visible')
        ?? nav.querySelector<HTMLAnchorElement>('a[aria-current="location"]');
      if (!link?.offsetWidth) return;
      highlight.style.width = `${link.offsetWidth}px`;
      highlight.style.transform = `translateX(${link.offsetLeft}px)`;
      nav.querySelector("a[data-highlighted]")?.removeAttribute("data-highlighted");
      link.dataset.highlighted = "true";
      nav.dataset.indicatorReady = "true";
    }

    function afterFocus() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(positionIndicator);
    }

    positionIndicator();
    const observer = new ResizeObserver(positionIndicator);
    observer.observe(nav);
    for (const link of nav.querySelectorAll("a")) observer.observe(link);
    nav.addEventListener("pointerover", positionIndicator);
    nav.addEventListener("pointerleave", positionIndicator);
    nav.addEventListener("focusin", positionIndicator);
    nav.addEventListener("focusout", afterFocus);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      nav.removeEventListener("pointerover", positionIndicator);
      nav.removeEventListener("pointerleave", positionIndicator);
      nav.removeEventListener("focusin", positionIndicator);
      nav.removeEventListener("focusout", afterFocus);
    };
  }, [active, mobile]);

  useEffect(() => {
    const panel = dialog.current;
    if (mobile || !panel?.hasAttribute("open")) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    delete panel.dataset.closing;
    dismissDialog(panel);
  }, [mobile]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      restore.current?.();
    },
    [],
  );

  function open() {
    const panel = dialog.current;
    if (!panel || panel.hasAttribute("open")) return;
    const scroll = window.scrollY;
    try {
      panel.showModal?.();
    } catch {
      // The fixed panel remains available if this browser cannot enter the top layer.
    }
    if (!panel.hasAttribute("open")) {
      panel.dataset.fallback = "true";
      panel.setAttribute("open", "");
    }
    const body = document.body;
    body.style.top = `-${scroll}px`;
    body.classList.add("menu-open");
    restore.current = () => {
      body.classList.remove("menu-open");
      body.style.top = "";
      window.scrollTo({ top: scroll, behavior: "instant" });
      restore.current = null;
    };
    closingFor.current = null;
    setExpanded(true);
    panel.querySelector<HTMLButtonElement>(".menu-close")?.focus({ preventScroll: true });
  }

  function close(section?: Section) {
    const panel = dialog.current;
    if (!panel || !panel.hasAttribute("open") || timer.current) return;
    closingFor.current = section ?? null;
    const animate = !performance && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate) {
      dismissDialog(panel);
      return;
    }
    panel.dataset.closing = "true";
    timer.current = setTimeout(() => {
      timer.current = null;
      delete panel.dataset.closing;
      dismissDialog(panel);
    }, 600);
  }

  function afterClose() {
    setExpanded(false);
    restore.current?.();
    if (closingFor.current) navigate(closingFor.current);
    else if (trigger.current?.getClientRects().length)
      trigger.current.focus({ preventScroll: true });
    else
      desktopNav.current
        ?.querySelector<HTMLAnchorElement>('[aria-current="location"]')
        ?.focus({ preventScroll: true });
  }

  function onDialogKey(event: React.KeyboardEvent<HTMLDialogElement>) {
    if (!event.currentTarget.dataset.fallback) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
    if (event.key !== "Tab") return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>("a[href], button, input");
    const first = controls[0];
    const last = controls[controls.length - 1];
    const from = event.shiftKey ? first : last;
    if (document.activeElement === from) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  }

  function follow(event: React.MouseEvent<HTMLAnchorElement>, action: () => void) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    if (!performance && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const label = event.currentTarget.querySelector<HTMLElement>(".header-link-label");
      label?.getAnimations?.().forEach((animation) => animation.cancel());
      label?.animate?.(
        [
          { transform: "scale(1)" },
          { transform: "scale(1.1)", offset: 0.4 },
          { transform: "scale(1)" },
        ],
        { duration: 260, easing: "ease-out" },
      );
    }
    action();
  }

  return (
    <>
      <header className={`site-header${atHome ? "" : " site-header-raised"}`}>
        <div className="header-inner section-frame">
          <a
            className="brand"
            href={sectionHref("home")}
            aria-label={`${site.name} — ${t.nav.home}`}
            onClick={(event) => follow(event, () => navigate("home"))}
          >
            <Image src={profile.logo} width={92} height={35} alt="" priority />
          </a>
          <nav className="header-nav" aria-label={t.menu} ref={desktopNav}>
            <span className="header-nav-indicator" ref={indicator} aria-hidden="true" />
            {sections.map((section) => (
              <a
                key={section}
                href={sectionHref(section)}
                aria-current={section === active ? "location" : undefined}
                onClick={(event) => follow(event, () => navigate(section))}
              >
                <span className="header-link-label">{t.nav[section]}</span>
              </a>
            ))}
          </nav>
          <button
            className="menu-button mobile-menu-button"
            type="button"
            ref={trigger}
            aria-label={t.open}
            aria-expanded={expanded}
            aria-haspopup="dialog"
            aria-controls="site-menu"
            onClick={open}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>
      <dialog
        id="site-menu"
        className="navigation-dialog"
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="site-menu-title"
        onKeyDown={onDialogKey}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={afterClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="navigation-inner">
          <header className="navigation-top">
            <p className="eyebrow" id="site-menu-title">
              <span className="signal" /> {t.menu}
            </p>
            <button className="menu-button menu-close" aria-label={t.close} onClick={() => close()}>
              <span />
              <span />
              <span />
            </button>
          </header>
          <nav aria-labelledby="site-menu-title">
            <ol>
              {sections.map((section, index) => (
                <li key={section} style={{ "--index": index } as React.CSSProperties}>
                  <a
                    href={sectionHref(section)}
                    aria-current={section === active ? "location" : undefined}
                    onClick={(event) => follow(event, () => close(section))}
                  >
                    <span className="eyebrow">0{index + 1}</span>
                    <span className="header-link-label">{t.nav[section]}</span>
                    <ArrowUpRight size={25} />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
          <footer className="navigation-bottom">
            {preferences}
            <div className="navigation-socials">
              {configuredSocials
                .filter(
                  (entry) =>
                    entry.href &&
                    ["Discord", "Facebook", "GitHub", "Email"].includes(entry.platform),
                )
                .map((entry) => (
                  <a
                    key={entry.platform}
                    href={entry.href}
                    target={entry.platform === "Email" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                  >
                    {entry.platform}
                    <ArrowUpRight size={13} />
                  </a>
                ))}
              <span>
                <ArrowDownRight size={13} />
                {profile.timeZone}
              </span>
            </div>
          </footer>
        </div>
      </dialog>
      <div className="navigation-fallback-backdrop" aria-hidden="true" onClick={() => close()} />
    </>
  );
}
