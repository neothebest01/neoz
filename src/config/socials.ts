export type Platform = "Discord" | "GitHub" | "Spotify" | "Email" | "TikTok" | "Other";

export type Social = {
  platform: Platform;
  label?: string;
  url?: string;
  handle?: string;
};

// Add links you want to publish. Email uses a mailto: link.
export const socials: Social[] = [];

export function safeLink(value?: string, allowEmail = false): string | undefined {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || (allowEmail && url.protocol === "mailto:")) return url.href;
  } catch {
    return;
  }
}

export const configuredSocials = socials.flatMap((social) => {
  const href = safeLink(social.url, social.platform === "Email");
  const copy = social.platform === "Email" || social.platform === "Discord" ? social.handle?.trim() : undefined;
  return href || copy ? [{ ...social, href, copy }] : [];
});
