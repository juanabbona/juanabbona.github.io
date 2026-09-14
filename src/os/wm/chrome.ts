import type { AppId } from "./state";

/** Apps whose window chrome uses a dark title bar. */
export const DARK_TITLE_BAR_APPS: ReadonlySet<AppId> = new Set(["terminal"]);

/** Apps that cannot be resized or zoomed (dialog-style). */
export const FIXED_SIZE_APPS: ReadonlySet<AppId> = new Set(["about"]);

export function usesDarkTitleBar(appId: AppId): boolean {
  return DARK_TITLE_BAR_APPS.has(appId);
}

export function isFixedSizeWindow(appId: AppId): boolean {
  return FIXED_SIZE_APPS.has(appId);
}
