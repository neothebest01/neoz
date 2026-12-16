import type { Localized } from "./copy";

type Profile = {
  name: string;
  japaneseName: string;
  logo: string;
  avatar: string;
  username?: string;
  bio?: Localized;
  location: Localized;
  timeZone: string;
  languages: Localized;
  interests: Localized[];
  skills: string[];
  discordId?: string;
};

export const profile: Profile = {
  name: "Neo",
  japaneseName: "ﾈｵ",
  logo: "/logo.svg",
  avatar: "/images/avatar.svg",
  location: { en: "Vietnam", vi: "Việt Nam" },
  timeZone: "UTC+07:00",
  languages: { en: "Vietnamese / English", vi: "Tiếng Việt / Tiếng Anh" },
  interests: [],
  skills: [],
  discordId: process.env.NEXT_PUBLIC_DISCORD_USER_ID,
};
