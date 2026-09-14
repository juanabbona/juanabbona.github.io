export type Locale = "en" | "es";

export const LOCALES: Locale[] = ["es", "en"];

export const LOCALE_LABEL: Record<Locale, string> = {
  en: "EN",
  es: "ES",
};

export type TranslateValues = Record<string, string | number>;

export type TranslateFn = (key: string, values?: TranslateValues) => string;
