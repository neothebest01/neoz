import { Link2, Mail, Phone } from "lucide-react";
import { siDiscord, siFacebook, siGithub, siSpotify, siTiktok } from "simple-icons";
import type { Platform } from "@/config/socials";

const brands = {
  Discord: siDiscord,
  Facebook: siFacebook,
  GitHub: siGithub,
  Spotify: siSpotify,
  TikTok: siTiktok,
};

export function SocialIcon({ platform, size = 18 }: { platform: Platform; size?: number }) {
  if (platform === "Email") return <Mail size={size} aria-hidden="true" />;
  if (platform === "Phone") return <Phone size={size} aria-hidden="true" />;
  if (platform === "Other") return <Link2 size={size} aria-hidden="true" />;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={brands[platform].path} />
    </svg>
  );
}
