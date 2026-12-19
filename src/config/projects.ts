import type { Localized } from "./copy";
import { site } from "./site";

export type Project = {
  id: string;
  name: string;
  thumbnail: string;
  imageAlt: Localized;
  description: Localized;
  overview: Localized;
  highlights: Localized[];
  category: Localized;
  stack: string[];
  status: "development" | "published" | "active" | "completed" | "archived";
  github?: string;
  demo?: string;
};

export const projects: Project[] = [
  {
    id: "axo",
    name: "Axo",
    thumbnail: "/images/axo-cover.webp",
    imageAlt: {
      en: "Illustration of a robotic axolotl lit in violet",
      vi: "Minh họa kỳ giông robot dưới ánh sáng tím",
    },
    description: {
      en: "A multipurpose Discord bot for community support, moderation, and automation.",
      vi: "Bot Discord đa năng hỗ trợ cộng đồng, quản trị và tự động hóa.",
    },
    overview: {
      en: "Axo brings common server tasks into one configurable bot. Server owners can set up support tickets, welcome messages, and moderation features for specific channels and roles.",
      vi: "Axo gom các tác vụ quản lý máy chủ vào một bot có thể tùy chỉnh. Quản trị viên có thể cấu hình ticket hỗ trợ, lời chào và tính năng kiểm duyệt cho từng kênh và vai trò.",
    },
    highlights: [
      { en: "Support tickets and spam moderation", vi: "Ticket hỗ trợ và kiểm duyệt spam" },
      { en: "Member welcomes and server boost notifications", vi: "Chào thành viên mới và thông báo boost máy chủ" },
      { en: "Optional AI chat in configured channels", vi: "Trò chuyện AI tùy chọn trong các kênh được cấu hình" },
    ],
    category: { en: "Discord bot", vi: "Bot Discord" },
    stack: ["JavaScript", "Node.js", "discord.js"],
    status: "published",
    github: "https://github.com/neothebest01/axo",
  },
  {
    id: "neoz",
    name: site.name,
    thumbnail: "/images/neoz-home-preview.webp",
    imageAlt: {
      en: "Screenshot of the neoz.lol homepage with its floating header and luminous 3D energy core",
      vi: "Ảnh chụp trang chủ neoz.lol với thanh điều hướng nổi và lõi năng lượng 3D phát sáng",
    },
    description: {
      en: "A bilingual portfolio with an interactive 3D energy core.",
      vi: "Portfolio song ngữ có lõi năng lượng 3D tương tác.",
    },
    overview: {
      en: "neoz.lol is my personal space for sharing the projects I build. It combines a bilingual interface with a real-time graphics experiment and adapts to mobile screens and reduced-motion preferences.",
      vi: "neoz.lol là nơi mình giới thiệu các dự án đang xây dựng. Website kết hợp giao diện song ngữ với thử nghiệm đồ họa thời gian thực, có bố cục cho điện thoại và hỗ trợ giảm chuyển động.",
    },
    highlights: [
      { en: "A 3D energy core that reacts to hover, drag, and click", vi: "Lõi năng lượng 3D phản hồi khi rê chuột, kéo và nhấn" },
      { en: "English and Vietnamese with saved preferences", vi: "Giao diện Anh–Việt lưu tùy chọn người dùng" },
    ],
    category: { en: "Personal website", vi: "Website cá nhân" },
    stack: ["Next.js", "TypeScript", "Three.js", "Tailwind CSS"],
    status: "development",
  },
];

export function projectPath(id: string) {
  return `/projects/${id}`;
}
