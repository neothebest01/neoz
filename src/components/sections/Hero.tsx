import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { RadiantCore } from "@/components/effects/radiant-core/RadiantCore";
import { copy, type Locale } from "@/config/copy";
import { profile } from "@/config/profile";
import { site } from "@/config/site";
import type { Navigate } from "@/lib/navigation";

type HeroProps = {
  locale: Locale;
  navigate: Navigate;
  still: boolean;
  bass: React.RefObject<number>;
};

const roleTypingStep = 56;
const roleHoldTime = 4000;

function HeroRole({ text, still }: { text: string; still: boolean }) {
  const [cycle, setCycle] = useState(0);
  const normalized = text.normalize("NFC");

  useEffect(() => {
    if (still) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setCycle((previous) => previous + 1);
    }, normalized.length * roleTypingStep + roleHoldTime);
    return () => window.clearInterval(timer);
  }, [normalized, still]);

  return (
    <p className="hero-role">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" key={cycle}>
        {Array.from(normalized.matchAll(/\S+|\s+/g), (match) => {
          const [word] = match;
          const offset = match.index ?? 0;
          if (/^\s+$/.test(word)) return word;

          return (
            <span className="hero-role-word" key={offset}>
              {Array.from(word, (letter, index) => (
                <span
                  className="hero-role-letter"
                  key={index}
                  style={{ animationDelay: `${(offset + index) * roleTypingStep}ms` }}
                >
                  {letter}
                </span>
              ))}
            </span>
          );
        })}
      </span>
    </p>
  );
}

export function Hero({ locale, navigate, still, bass }: HeroProps) {
  const t = copy[locale];
  return (
    <section className="hero section-frame" id="home" aria-labelledby="home-heading">
      <div className="hero-grid">
        <div className="hero-copy">
          <p className="eyebrow hero-kicker">
            <span className="signal" /> {t.heroLabel} / {site.launchYear}
          </p>
          <h1 id="home-heading" tabIndex={-1}>
            {t.greeting}
            <br />
            <span>{profile.name}.</span>
          </h1>
          <HeroRole key={locale} text={t.role} still={still} />
          <p className="hero-description">{t.description}</p>
          <div className="hero-actions">
            <a
              className="button button-solid"
              href="#projects"
              onClick={(event) => navigate(event, "projects")}
            >
              {t.explore}
              <ArrowUpRight size={17} />
            </a>
            <a
              className="button button-outline"
              href="#about"
              onClick={(event) => navigate(event, "about")}
            >
              {t.aboutCta}
              <ArrowDownRight size={17} />
            </a>
          </div>
        </div>
        <figure className="hero-figure">
          <RadiantCore still={still} label={t.figure} bass={bass} />
        </figure>
      </div>
      <div className="hero-ticker" aria-hidden="true" lang="ja">
        <div className="hero-ticker-track">
          {[0, 1].map((group) => (
            <div className="hero-ticker-group" key={group}>
              {Array.from({ length: 14 }, (_, index) => <span key={index}>{site.japaneseBrand}</span>)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
