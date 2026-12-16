import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { copy, sections, type Locale, type Section } from "@/config/copy";
import { profile } from "@/config/profile";
import { site } from "@/config/site";
import { configuredSocials } from "@/config/socials";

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
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const desktopNav = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closingFor = useRef<Section | null>(null);
  const restore = useRef<(() => void) | null>(null);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 680px)");
    function closeOnDesktop() {
      const panel = dialog.current;
      if (mobile.matches || !panel?.open) return;
      if (timer.current) clearTimeout(timer.current);
      timer.current = null;
      delete panel.dataset.closing;
      panel.close();
    }

    mobile.addEventListener("change", closeOnDesktop);
    return () => {
      mobile.removeEventListener("change", closeOnDesktop);
      if (timer.current) clearTimeout(timer.current);
      restore.current?.();
    };
  }, []);

  function open() {
    const panel = dialog.current;
    if (!panel || panel.open) return;
    const scroll = window.scrollY;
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
    panel.showModal();
    panel.querySelector<HTMLButtonElement>(".menu-close")?.focus({ preventScroll: true });
  }

  function close(section?: Section) {
    const panel = dialog.current;
    if (!panel || !panel.open || timer.current) return;
    closingFor.current = section ?? null;
    const animate = !performance && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate) {
      panel.close();
      return;
    }
    panel.dataset.closing = "true";
    timer.current = setTimeout(() => {
      timer.current = null;
      delete panel.dataset.closing;
      panel.close();
    }, 600);
  }

  function afterClose() {
    restore.current?.();
    if (closingFor.current) navigate(closingFor.current);
    else if (trigger.current?.getClientRects().length)
      trigger.current.focus({ preventScroll: true });
    else
      desktopNav.current
        ?.querySelector<HTMLAnchorElement>('[aria-current="location"]')
        ?.focus({ preventScroll: true });
  }

  function follow(event: React.MouseEvent<HTMLAnchorElement>, action: () => void) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    action();
  }

  return (
    <>
      <header className={`site-header${atHome ? "" : " site-header-raised"}`}>
        <div className="header-inner section-frame">
          <a
            className="brand"
            href="#home"
            aria-label={`${site.name} — ${t.nav.home}`}
            onClick={(event) => follow(event, () => navigate("home"))}
          >
            <Image src={profile.logo} width={92} height={35} alt="" priority />
          </a>
          <nav className="header-nav" aria-label={t.menu} ref={desktopNav}>
            {sections.map((section) => (
              <a
                key={section}
                href={`#${section}`}
                aria-current={section === active ? "location" : undefined}
                onClick={(event) => follow(event, () => navigate(section))}
              >
                {t.nav[section]}
              </a>
            ))}
          </nav>
          <button
            className="menu-button mobile-menu-button"
            ref={trigger}
            aria-label={t.open}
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
        aria-labelledby="site-menu-title"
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
                    href={`#${section}`}
                    aria-current={section === active ? "location" : undefined}
                    onClick={(event) => follow(event, () => close(section))}
                  >
                    <span className="eyebrow">0{index + 1}</span>
                    <span>{t.nav[section]}</span>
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
                  (entry) => entry.href && ["Discord", "GitHub", "Email"].includes(entry.platform),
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
    </>
  );
}
