import Image from "next/image";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Copy,
  Globe2,
  Terminal,
} from "lucide-react";
import { BlackHole } from "@/components/effects/BlackHole";
import { DiscordPresence } from "@/components/discord/DiscordPresence";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { copy, type Locale, type Section } from "@/config/copy";
import { profile } from "@/config/profile";
import { projects } from "@/config/projects";
import { site } from "@/config/site";
import { configuredSocials, safeLink } from "@/config/socials";
import type { PresenceView } from "@/hooks/usePresence";

export type Navigate = (event: React.MouseEvent<HTMLAnchorElement>, section: Section) => void;

type SectionProps = { locale: Locale };
type HeroProps = SectionProps & {
  navigate: Navigate;
  still: boolean;
  appearance: "full" | "light";
  bass: React.RefObject<number>;
};

export function Hero({ locale, navigate, still, appearance, bass }: HeroProps) {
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
          <p className="hero-role">{t.role}</p>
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
          <BlackHole still={still} appearance={appearance} label={t.figure} bass={bass} />
          <figcaption className="eyebrow">{t.figure}</figcaption>
        </figure>
      </div>
      <div className="hero-meta">
        <p className="eyebrow hero-location">
          <Globe2 size={14} /> {profile.location[locale]} <span aria-hidden="true">/</span>{" "}
          {profile.timeZone}
        </p>
        <a
          className="eyebrow scroll-cue"
          href="#about"
          onClick={(event) => navigate(event, "about")}
        >
          {t.scroll}
          <ArrowDown size={15} />
        </a>
        <div className="hero-socials">
          {configuredSocials
            .filter(
              (entry) =>
                entry.href &&
                ["Discord", "Facebook", "GitHub", "Spotify", "Email"].includes(entry.platform),
            )
            .map((entry) => (
              <a
                key={entry.platform}
                href={entry.href}
                aria-label={entry.label ?? entry.platform}
                target={entry.platform === "Email" ? undefined : "_blank"}
                rel="noopener noreferrer"
              >
                <SocialIcon platform={entry.platform} size={16} />
              </a>
            ))}
          <span className="hero-jp" lang="ja">
            {profile.japaneseName}
          </span>
        </div>
      </div>
    </section>
  );
}

function SectionTitle({
  id,
  number,
  label,
  title,
}: {
  id: Section;
  number: string;
  label: string;
  title: string;
}) {
  return (
    <header className="section-title" data-reveal>
      <p className="eyebrow">
        <span>{number}</span> / {label}
      </p>
      <h2 id={`${id}-heading`} tabIndex={-1}>
        {title}
      </h2>
    </header>
  );
}

export function About({ locale, presence }: SectionProps & { presence: PresenceView }) {
  const t = copy[locale];
  return (
    <section className="content-section section-frame" id="about" aria-labelledby="about-heading">
      <SectionTitle id="about" number="01" label={t.identity} title={t.about} />
      <div className="about-grid" data-stagger>
        <article className="profile-panel">
          <div className="profile-intro">
            <Image src={profile.avatar} width={84} height={84} alt="" className="profile-avatar" />
            <div>
              <h3>
                {profile.name} <span lang="ja">{profile.japaneseName}</span>
              </h3>
              {profile.username && <p className="minor">@{profile.username}</p>}
              <p>{profile.bio?.[locale] ?? t.role}</p>
            </div>
          </div>
          <dl className="profile-facts">
            <div>
              <dt>{t.location}</dt>
              <dd>
                {profile.location[locale]} · {profile.timeZone}
              </dd>
            </div>
            <div>
              <dt>{t.languages}</dt>
              <dd>{profile.languages[locale]}</dd>
            </div>
            {!!profile.interests.length && (
              <div>
                <dt>{t.interests}</dt>
                <dd>{profile.interests.map((item) => item[locale]).join(" · ")}</dd>
              </div>
            )}
          </dl>
          {!!configuredSocials.length && (
            <div className="profile-socials">
              {configuredSocials
                .filter((entry) => entry.href)
                .map((entry) => (
                  <a
                    key={entry.label ?? entry.platform}
                    href={entry.href}
                    aria-label={entry.label ?? entry.platform}
                    target={entry.platform === "Email" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                  >
                    <SocialIcon platform={entry.platform} />
                  </a>
                ))}
            </div>
          )}
        </article>
        {profile.now && (
          <aside className="now-panel">
            <h3>
              <span className="signal" aria-hidden="true" />
              {t.now}
            </h3>
            <p>{profile.now[locale]}</p>
          </aside>
        )}
        <DiscordPresence locale={locale} view={presence} />
        {!!profile.skills.length && (
          <aside className="skills-panel">
            <h3>
              <Terminal size={18} /> {t.stack}
            </h3>
            <ul className="tags">
              {profile.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </section>
  );
}

export function Projects({ locale }: SectionProps) {
  const t = copy[locale];
  return (
    <section
      className="content-section section-frame"
      id="projects"
      aria-labelledby="projects-heading"
    >
      <SectionTitle id="projects" number="02" label={t.development} title={t.projects} />
      <div className="project-grid" data-stagger>
        {projects.map((project) => {
          const source = safeLink(project.github);
          const demo = safeLink(project.demo);
          return (
            <article className="project-card" key={project.id}>
              <div className="project-image">
                <Image
                  src={project.thumbnail}
                  alt=""
                  fill
                  sizes="(max-width: 680px) 90vw, (max-width: 1450px) 45vw, 600px"
                />
              </div>
              <div className="project-body">
                <div className="project-meta eyebrow">
                  <span>{project.category[locale]}</span>
                  {project.status && (
                    <span className="project-status">
                      <span className="signal" /> {t.statuses[project.status]}
                    </span>
                  )}
                </div>
                <h3>{project.name}</h3>
                <p>{project.description[locale]}</p>
                {!!project.stack.length && (
                  <ul className="tags">
                    {project.stack.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                {(source || demo) && (
                  <div className="project-links">
                    {source && (
                      <a href={source} target="_blank" rel="noopener noreferrer">
                        {t.code}
                        <ArrowUpRight size={15} />
                      </a>
                    )}
                    {demo && (
                      <a href={demo} target="_blank" rel="noopener noreferrer">
                        {t.demo}
                        <ArrowUpRight size={15} />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function Contact({ locale, notify }: SectionProps & { notify: (message: string) => void }) {
  const t = copy[locale];
  async function copyText(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      notify(t.copied);
    } catch {
      notify(t.copyFailed);
    }
  }

  return (
    <section
      className="content-section contact-section section-frame"
      id="contact"
      aria-labelledby="contact-heading"
    >
      <SectionTitle id="contact" number="03" label={t.communication} title={t.contact} />
      <p className="contact-lead" data-reveal>
        {t.contactText}
      </p>
      {configuredSocials.length ? (
        <ul className="contact-list" data-stagger>
          {configuredSocials.map((entry) => {
            const label = entry.label ?? entry.platform;
            const title = (
              <>
                <span className="social-icon">
                  <SocialIcon platform={entry.platform} />
                </span>
                <span>{label}</span>
              </>
            );
            return (
              <li key={label}>
                <div className="contact-entry">
                  {entry.href ? (
                    <a
                      href={entry.href}
                      target={entry.platform === "Email" ? undefined : "_blank"}
                      rel="noopener noreferrer"
                    >
                      {title}
                      <ArrowUpRight size={16} />
                    </a>
                  ) : (
                    <span>{title}</span>
                  )}
                  {entry.handle && <span className="contact-handle">{entry.handle}</span>}
                </div>
                {entry.copy && (
                  <button
                    className="icon-button"
                    aria-label={`${t.copy} ${label}`}
                    onClick={() => copyText(entry.copy!)}
                  >
                    <Copy size={16} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="empty-contact" data-reveal>
          <ArrowRight size={17} aria-hidden="true" />
          {t.emptyContact}
        </p>
      )}
    </section>
  );
}
