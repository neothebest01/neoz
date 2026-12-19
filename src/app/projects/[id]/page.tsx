import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetails } from "@/components/projects/ProjectDetails";
import { defaultLocale } from "@/config/copy";
import { projectPath, projects } from "@/config/projects";
import { site } from "@/config/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[id]">): Promise<Metadata> {
  const { id } = await params;
  const project = projects.find((entry) => entry.id === id);
  if (!project) notFound();

  const title = `${project.name} | ${site.brand}`;
  const url = projectPath(id);
  const description = project.description[defaultLocale];
  const images = [{ url: project.thumbnail, alt: project.imageAlt[defaultLocale] }];

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, siteName: site.name, locale: "vi_VN", alternateLocale: "en_US", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  const { id } = await params;
  const project = projects.find((entry) => entry.id === id);
  if (!project) notFound();
  return <ProjectDetails project={project} />;
}
