import { ArrowUp } from "lucide-react";
import { copy, type Locale } from "@/config/copy";
import { site } from "@/config/site";
import type { Navigate } from "@/components/sections/Sections";

export function Footer({ locale, navigate, year, preferences }: { locale: Locale; navigate: Navigate; year: number; preferences: React.ReactNode }) {
  return <footer className="site-footer"><div className="section-frame footer-inner">
    <small>© {year} {site.brand}. {copy[locale].copyright}</small>
    <div className="footer-preferences">{preferences}</div>
    <a href="#home" onClick={(event) => navigate(event, "home")}>{copy[locale].top}<ArrowUp size={15} /></a>
  </div></footer>;
}
