export type Platform = "Discord" | "Facebook" | "GitHub" | "Spotify" | "Email" | "Phone" | "TikTok" | "Other";

export type Social = {
  platform: Platform;
  label?: string;
  url?: string;
  handle?: string;
};

const email = "otachienti169@gmail.com";
const phone = "0338760751";
export const socials: Social[] = [
  { platform: "Facebook", url: "https://www.facebook.com/share/1RpNcWCLo3/" },
  { platform: "GitHub", url: "https://github.com/neothebest01", handle: "@neothebest01" },
  { platform: "Discord", url: "https://discord.gg/cMCF2aNj" },
  { platform: "Email", url: `mailto:${email}`, handle: email },
  { platform: "Phone", url: `tel:+84${phone.slice(1)}`, handle: phone },
];

export function safeLink(value?: string, extraProtocol?: "mailto:" | "tel:"): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === extraProtocol) return url.href;
  } catch {
    return;
  }
}

export const configuredSocials = socials.flatMap((social) => {
  const protocol = social.platform === "Email" ? "mailto:" : social.platform === "Phone" ? "tel:" : undefined;
  const href = safeLink(social.url, protocol);
  const copy = protocol || social.platform === "Discord" ? social.handle?.trim() : undefined;
  return href || copy ? [{ ...social, href, copy }] : [];
});
