import type { Localized } from "./copy";
import { site } from "./site";

type Profile = {
  name: string;
  logo: string;
  avatar: string;
  username?: string;
  bio?: Localized;
  now?: Localized;
  location: Localized;
  timeZone: string;
  languages: Localized;
  interests: Localized[];
  focusAreas: Localized[];
  skills: string[];
  tools: string[];
  goals: Localized;
  discordId?: string;
};

export const profile: Profile = {
  name: "Neo",
  logo: "/logo.svg",
  avatar: site.icon,
  bio: {
    en: "I’m Neo, a freelance developer who loves technology and wants to understand how things work. For me, programming is a way to turn imagination into reality.",
    vi: "Mình là Neo, một lập trình viên tự do, một người đam mê công nghệ và luôn tò mò về cách mọi thứ vận hành. Với mình, lập trình không chỉ là viết code mà còn là cách biến trí tưởng tượng thành hiện thực.",
  },
  now: {
    en: "I’m working on personal projects, exploring new technologies, and learning more to improve my skills.",
    vi: "Hiện tại mình đang phát triển các dự án cá nhân và khám phá những công nghệ mới cũng như học hỏi thêm nhiều thứ để nâng cao kỹ năng của bản thân.",
  },
  location: { en: "Vietnam", vi: "Việt Nam" },
  timeZone: "UTC+07:00",
  languages: { en: "Vietnamese / English", vi: "Tiếng Việt / Tiếng Anh" },
  interests: [],
  focusAreas: [
    { en: "Web development", vi: "Phát triển web" },
    { en: "Discord bot development", vi: "Phát triển bot Discord" },
    { en: "Software development", vi: "Phát triển phần mềm" },
    { en: "AI development", vi: "Phát triển AI" },
    { en: "UI/UX design", vi: "Thiết kế UI/UX" },
    { en: "Backend development", vi: "Phát triển backend" },
    { en: "Frontend development", vi: "Phát triển frontend" },
  ],
  skills: ["JavaScript", "TypeScript", "Lua", "Python", "Java", "C#", "C++", "PHP", "SQL"],
  tools: ["Next.js", "React", "Node.js", "discord.js", "Tailwind CSS", "Three.js", "Git", "Playwright"],
  goals: {
    en: "I want to keep learning, improve my programming skills, and build products that reflect who I am. My goal is to become a full-stack developer who can turn creative ideas into useful products with real-world value.",
    vi: "Không ngừng học hỏi, nâng cao kỹ năng lập trình và phát triển những sản phẩm mang dấu ấn cá nhân. Mình hướng tới việc trở thành một full-stack developer, có khả năng biến những ý tưởng sáng tạo thành các sản phẩm hữu ích và có giá trị thực tế.",
  },
  discordId: process.env.NEXT_PUBLIC_DISCORD_USER_ID ?? "672624560126033952",
};
