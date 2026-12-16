import type { Localized } from "./copy";
import { site } from "./site";

export type Project = {
  id: string;
  name: string;
  thumbnail: string;
  description: Localized;
  category: Localized;
  stack: string[];
  status?: "development" | "active" | "completed" | "archived";
  github?: string;
  demo?: string;
};

export const projects: Project[] = [
  {
    id: "axo",
    name: "Axo",
    thumbnail: "/images/axo.svg",
    description: { en: "A multipurpose Discord bot.", vi: "Bot Discord đa năng." },
    category: { en: "Discord bot", vi: "Bot Discord" },
    stack: [],
  },
  {
    id: "neoz",
    name: site.name,
    thumbnail: "/images/neoz.svg",
    description: {
      en: "A personal website combining a portfolio, Discord identity, and a cinematic black hole.",
      vi: "Website cá nhân kết hợp portfolio, hồ sơ Discord và khung cảnh hố đen.",
    },
    category: { en: "Personal website", vi: "Website cá nhân" },
    stack: ["Next.js", "TypeScript", "Three.js"],
    status: "development",
  },
];
