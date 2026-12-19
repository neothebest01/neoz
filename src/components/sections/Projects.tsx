import Image from "next/image";
import { ProjectLinks, ProjectStatus } from "@/components/projects/ProjectContent";
import { copy, type Locale } from "@/config/copy";
import { projects } from "@/config/projects";
import { SectionTitle } from "./SectionTitle";

export function Projects({ locale }: { locale: Locale }) {
  const t = copy[locale];
  return (
    <section
      className="content-section section-frame"
      id="projects"
      aria-labelledby="projects-heading"
    >
      <SectionTitle id="projects" number="02" label={t.development} title={t.projects} />
      <div className="project-grid" data-stagger>
        {projects.map((project) => (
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
                <ProjectStatus status={project.status} locale={locale} />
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
              <ProjectLinks project={project} locale={locale} showDetails />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
