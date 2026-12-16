import type { Metadata } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/noto-sans-jp/700.css";
import { profile } from "@/config/profile";
import { indexable, site } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  robots: { index: indexable, follow: indexable },
  icons: { icon: profile.logo },
  openGraph: { title: site.title, description: site.description, url: "/", siteName: "NEOZ.LOL", type: "website", locale: "en_US", alternateLocale: "vi_VN", images: [{ url: "/images/social.webp", width: 1200, height: 630, alt: "NeoZ — Beyond the Void" }] },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: ["/images/social.webp"] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
