import type { MetadataRoute } from "next";
import { projectPath, projects } from "@/config/projects";
import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.domain },
    ...projects.map(({ id }) => ({ url: new URL(projectPath(id), site.domain).href })),
  ];
}
