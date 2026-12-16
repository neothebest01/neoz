const siteName = "neoz.lol";

export const site = {
  name: siteName,
  title: "NeoZ - Main",
  description: "Website cá nhân của Neo. Khám phá các dự án và trải nghiệm số mình đang xây dựng.",
  domain: `https://${siteName}`,
  brand: "NeoZ",
  japaneseBrand: "ネオズ",
  icon: "/images/logo.png",
  launchYear: 2026,
  features: {
    discordPresence: true,
    musicPlayer: true,
    dynamicIsland: false,
    customCursor: true,
    smoothScroll: true,
  },
} as const;

export const indexable = process.env.SITE_INDEXABLE === "true" &&
  process.env.VERCEL_ENV !== "preview";
