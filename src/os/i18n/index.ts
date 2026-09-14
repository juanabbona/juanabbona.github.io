export type { Locale, TranslateFn, TranslateValues } from "./types";
export { LOCALES, LOCALE_LABEL } from "./types";
export { detectLocale, isSpanishTimezone, localeFromLanguages } from "./detect";
export {
  LOCALE_STORAGE_KEY,
  readStoredLocale,
  resolveInitialLocale,
  writeStoredLocale,
} from "./storage";
export { translate, intlLocale, catalogs, en, es } from "./messages";
export { LocaleProvider, useLocale, useLocaleOptional } from "./context";
export { appTitle, desktopTitle, dockApps } from "./apps";
