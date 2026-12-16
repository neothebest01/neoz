import { ArrowUp } from "lucide-react";
import { copy, sectionHref, type Locale } from "@/config/copy";
import { site } from "@/config/site";
import type { Navigate } from "@/components/sections/Sections";

export function Footer({
  locale,
  navigate,
  year,
  preferences,
  showBackToTop,
}: {
  locale: Locale;
  navigate: Navigate;
  year: number;
  preferences: React.ReactNode;
  showBackToTop: boolean;
}) {
  const t = copy[locale];

  return (
    <footer className="site-footer">
      <div className="section-frame footer-inner">
        <small>
          © {year} {site.brand}. {t.copyright}
        </small>
        <div className="footer-preferences">{preferences}</div>
      </div>
      <a
        className="back-to-top"
        href={sectionHref("home")}
        aria-label={t.top}
        title={t.top}
        hidden={!showBackToTop}
        onClick={(event) => navigate(event, "home")}
      >
        <ArrowUp size={19} aria-hidden="true" />
      </a>
    </footer>
  );
}
