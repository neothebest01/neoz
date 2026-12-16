const siteName = "neoz.lol";

export const site = {
  name: siteName,
  title: "NeoZ — Beyond the Void",
  description: "Personal website of Neo. Explore my identity, projects, and digital experiences.",
  domain: `https://${siteName}`,
  brand: "NeoZ",
  launchYear: 2026,
  heroStill: "/images/black-hole.svg",
  features: {
    blackHole: true,
    discordPresence: true,
    musicPlayer: true,
    dynamicIsland: false,
    customCursor: true,
    particles: true,
    smoothScroll: true,
  },
} as const;

export const indexable = process.env.SITE_INDEXABLE === "true" &&
  process.env.VERCEL_ENV !== "preview";
