import type { AppId } from "../wm/state";

/** Subjects that can appear in the shared About window. */
export type AboutSubjectId = Exclude<AppId, "about"> | "wancios";

export const DEFAULT_APP_VERSION = "1.0.0";

const SUBJECT_NAME_KEYS: Record<AboutSubjectId, string> = {
  wancios: "app.wancios",
  files: "app.filesExplorer",
  store: "app.store",
  terminal: "app.terminal",
  browser: "app.browser",
  search: "app.search",
  photos: "app.photos",
  documents: "app.documents",
};

const SUBJECT_DESC_KEYS: Record<AboutSubjectId, string> = {
  wancios: "about.desc.wancios",
  files: "about.desc.files",
  store: "about.desc.store",
  terminal: "about.desc.terminal",
  browser: "about.desc.browser",
  search: "about.desc.search",
  photos: "about.desc.photos",
  documents: "about.desc.documents",
};

export function isAboutSubjectId(value: string | undefined | null): value is AboutSubjectId {
  return !!value && value in SUBJECT_NAME_KEYS;
}

export function aboutSubjectNameKey(subject: AboutSubjectId): string {
  return SUBJECT_NAME_KEYS[subject];
}

export function aboutSubjectDescKey(subject: AboutSubjectId): string {
  return SUBJECT_DESC_KEYS[subject];
}

/** Icon id for DockAppIcon / AppIcon. */
export function aboutSubjectIconId(subject: AboutSubjectId): string {
  return subject === "wancios" ? "wancios" : subject;
}

export function aboutSubjectVersion(_subject: AboutSubjectId): string {
  return DEFAULT_APP_VERSION;
}
