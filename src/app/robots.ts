import type { MetadataRoute } from "next";
import { indexable, site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  // Let crawlers read the noindex metadata on preview deployments.
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(indexable && { sitemap: new URL("/sitemap.xml", site.domain).href }),
  };
}
