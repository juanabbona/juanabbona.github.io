import type { AppId } from "../wm/state";
import { translate } from "./messages";
import type { Locale, TranslateFn } from "./types";

const APP_KEYS: Record<AppId, string> = {
  files: "app.filesExplorer",
  store: "app.store",
  terminal: "app.terminal",
  browser: "app.browser",
  search: "app.search",
  photos: "app.photos",
  documents: "app.documents",
  about: "app.about",
};

export function appTitle(localeOrT: Locale | TranslateFn, appId: AppId): string {
  const key = APP_KEYS[appId];
  if (typeof localeOrT === "function") return localeOrT(key);
  return translate(localeOrT, key);
}

export function desktopTitle(localeOrT: Locale | TranslateFn): string {
  if (typeof localeOrT === "function") return localeOrT("app.desktop");
  return translate(localeOrT, "app.desktop");
}

export function dockApps(t: TranslateFn) {
  return [
    { appId: "search" as const, title: t("app.search"), label: t("app.search") },
    { appId: "files" as const, title: t("app.files"), label: t("app.files") },
    { appId: "store" as const, title: t("app.store"), label: t("app.store") },
    {
      appId: "terminal" as const,
      title: t("app.terminal"),
      label: t("app.terminal"),
    },
    {
      appId: "browser" as const,
      title: t("app.browser"),
      label: t("app.browser"),
    },
  ];
}
