"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { copy, defaultLocale, type Locale } from "@/config/copy";
import type { Project } from "@/config/projects";
import { readLocalePreference, writePreference } from "@/lib/preferences";
import { ProjectLinks, ProjectStatus } from "./ProjectContent";

export function ProjectDetails({ project }: { project: Project }) {
  const [locale, setLocale] = useState<Locale>(defaultLocale);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setLocale(readLocalePreference());
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = copy[locale];
  const otherLocale = locale === "en" ? "vi" : "en";

  return (
    <main className="project-detail section-frame">
      <header className="project-detail-nav">
        <Link href="/#projects" className="button button-outline">
          <ArrowLeft size={16} aria-hidden="true" /> {t.backToProjects}
        </Link>
        <button
          type="button"
          className="button button-outline"
          lang={otherLocale}
          onClick={() => {
            setLocale(otherLocale);
            writePreference("locale", otherLocale);
          }}
        >
          {otherLocale === "vi" ? "Tiếng Việt" : "English"}
        </button>
      </header>
      <article aria-labelledby="project-detail-heading">
        <div className="project-detail-intro">
          <div className="project-meta eyebrow">
            <span>{project.category[locale]}</span>
            <ProjectStatus status={project.status} locale={locale} />
          </div>
          <h1 id="project-detail-heading">{project.name}</h1>
          <p>{project.description[locale]}</p>
          <ProjectLinks project={project} locale={locale} />
        </div>
        <div className="project-detail-image">
          <Image src={project.thumbnail} alt={project.imageAlt[locale]} fill sizes="(max-width: 1100px) 90vw, 1000px" preload />
        </div>
        <div className="project-detail-grid">
          <section>
            <h2>{t.overview}</h2>
            <p>{project.overview[locale]}</p>
            <h2>{t.highlights}</h2>
            <ul className="project-highlights">
              {project.highlights.map((highlight) => <li key={highlight.en}>{highlight[locale]}</li>)}
            </ul>
          </section>
          <aside>
            <h2>{t.stack}</h2>
            <ul className="tags">
              {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          </aside>
        </div>
      </article>
    </main>
  );
}
