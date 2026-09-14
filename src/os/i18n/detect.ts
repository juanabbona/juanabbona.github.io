import type { Locale } from "./types";

/** IANA zones where Spanish is the primary language (location proxy). */
const SPANISH_TIMEZONES = new Set([
  "America/Montevideo",
  "America/Argentina/Buenos_Aires",
  "America/Argentina/Cordoba",
  "America/Argentina/Mendoza",
  "America/Argentina/Salta",
  "America/Bogota",
  "America/Lima",
  "America/Santiago",
  "America/Caracas",
  "America/La_Paz",
  "America/Asuncion",
  "America/Guayaquil",
  "America/Mexico_City",
  "America/Cancun",
  "America/Merida",
  "America/Monterrey",
  "America/Tijuana",
  "America/Guatemala",
  "America/El_Salvador",
  "America/Tegucigalpa",
  "America/Managua",
  "America/Costa_Rica",
  "America/Panama",
  "America/Havana",
  "America/Santo_Domingo",
  "America/Puerto_Rico",
  "Europe/Madrid",
  "Atlantic/Canary",
  "Africa/Ceuta",
]);

export function isSpanishTimezone(timeZone: string): boolean {
  if (SPANISH_TIMEZONES.has(timeZone)) return true;
  if (timeZone.startsWith("America/Argentina/")) return true;
  return false;
}

export function localeFromLanguages(languages: readonly string[]): Locale | null {
  for (const raw of languages) {
    const tag = raw.trim().toLowerCase();
    if (!tag) continue;
    if (tag === "es" || tag.startsWith("es-")) return "es";
    if (tag === "en" || tag.startsWith("en-")) return "en";
  }
  return null;
}

/**
 * Detect EN/ES from the user's location (timezone) and browser language.
 * Manual choice in localStorage is applied by the provider, not here.
 */
export function detectLocale(options?: {
  timeZone?: string;
  languages?: readonly string[];
}): Locale {
  const timeZone =
    options?.timeZone ??
    (typeof Intl !== "undefined"
      ? Intl.DateTimeFormat().resolvedOptions().timeZone
      : undefined);

  if (timeZone && isSpanishTimezone(timeZone)) return "es";

  const languages =
    options?.languages ??
    (typeof navigator !== "undefined"
      ? (navigator.languages?.length
          ? navigator.languages
          : [navigator.language].filter(Boolean))
      : []);

  return localeFromLanguages(languages) ?? "en";
}
