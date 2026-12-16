import type { Metadata } from "next";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "@fontsource/jetbrains-mono/700.css";
import "@fontsource/noto-sans-jp/700.css";
import { defaultLocale } from "@/config/copy";
import { indexable, site } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.domain),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  robots: { index: indexable, follow: indexable },
  icons: { icon: { url: site.icon, type: "image/png" } },
  openGraph: {
    title: site.title,
    description: site.description,
    url: "/",
    siteName: site.name,
    type: "website",
    locale: "vi_VN",
    alternateLocale: "en_US",
    images: [
      { url: "/images/social.webp", width: 1200, height: 630, alt: site.title },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/images/social.webp"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={defaultLocale}>
      <body>
        <div className="site-loader" aria-hidden="true">
          <div className="site-loader-mark">
            <div className="site-loader-name" lang="ja">
              {Array.from(site.japaneseBrand, (character) => <span key={character}>{character}</span>)}
            </div>
            <div className="site-loader-track"><span /></div>
          </div>
        </div>
        {children}
      </body>
    </html>
  );
}
