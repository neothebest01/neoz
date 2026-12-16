import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { copy, type Locale } from "@/config/copy";
import { projectPath, type Project } from "@/config/projects";
import { safeLink } from "@/config/socials";
import { SocialIcon } from "@/components/ui/SocialIcon";

export function ProjectStatus({ status, locale }: { status: Project["status"]; locale: Locale }) {
  return (
    <span className="project-status" data-status={status}>
      <span className="signal" aria-hidden="true" />
      {copy[locale].statuses[status]}
    </span>
  );
}

export function ProjectLinks({
  project,
  locale,
  showDetails = false,
}: {
  project: Project;
  locale: Locale;
  showDetails?: boolean;
}) {
  const t = copy[locale];
  const source = safeLink(project.github);
  const demo = safeLink(project.demo);
  if (!showDetails && !source && !demo) return null;

  return (
    <div className="project-links">
      {showDetails && (
        <Link className="button button-solid" href={projectPath(project.id)}>
          {t.details} <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
      {source && (
        <a className="button button-outline" href={source} target="_blank" rel="noopener noreferrer">
          <SocialIcon platform="GitHub" size={16} />
          GitHub <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      )}
      {demo && (
        <a className="button button-outline" href={demo} target="_blank" rel="noopener noreferrer">
          {t.demo} <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}
