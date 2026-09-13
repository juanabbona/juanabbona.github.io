import { EMAIL, GITHUB_URL, LINKEDIN_URL } from "../../consts";

export type Bookmark = { title: string; url: string; external?: boolean };

export const bookmarks: Bookmark[] = [
  { title: "WanciOS Home", url: "/", external: false },
  { title: "Store", url: "/store", external: false },
  { title: "LinkedIn", url: LINKEDIN_URL, external: true },
  { title: "GitHub", url: GITHUB_URL, external: true },
  { title: "Email", url: `mailto:${EMAIL}`, external: true },
];

export function listBookmarkTitles(): string[] {
  return bookmarks.map((b) => b.title);
}
