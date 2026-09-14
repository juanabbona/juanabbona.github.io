import { detectLocale } from "./detect";
import type { Locale } from "./types";
import { LOCALES } from "./types";

export const LOCALE_STORAGE_KEY = "wancios.locale";

export function readStoredLocale(): Locale | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (raw && (LOCALES as string[]).includes(raw)) return raw as Locale;
  } catch {
    /* private mode */
  }
  return null;
}

export function writeStoredLocale(locale: Locale): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* private mode */
  }
}

export function resolveInitialLocale(): Locale {
  return readStoredLocale() ?? detectLocale();
}
