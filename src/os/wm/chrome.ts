import type { AppId } from "./state";

/** Apps whose window chrome uses a dark title bar. */
export const DARK_TITLE_BAR_APPS: ReadonlySet<AppId> = new Set(["terminal"]);

export function usesDarkTitleBar(appId: AppId): boolean {
  return DARK_TITLE_BAR_APPS.has(appId);
}
