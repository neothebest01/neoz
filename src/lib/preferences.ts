import { defaultLocale, type Locale } from "@/config/copy";

export function readLocalePreference(): Locale {
  const saved = readPreference("locale");
  return saved === "en" || saved === "vi" ? saved : defaultLocale;
}

export function readPreference(key: string) {
  try { return localStorage.getItem(`neoz.${key}`); } catch { return null; }
}

export function writePreference(key: string, value: string) {
  try { localStorage.setItem(`neoz.${key}`, value); } catch { /* Private browsing or storage disabled. */ }
}
