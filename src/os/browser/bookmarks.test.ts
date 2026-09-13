import { describe, expect, it } from "vitest";
import { listBookmarkTitles } from "./bookmarks";

describe("bookmarks", () => {
  it("includes LinkedIn and GitHub", () => {
    const titles = listBookmarkTitles();
    expect(titles).toContain("LinkedIn");
    expect(titles).toContain("GitHub");
    expect(titles).toContain("Store");
  });
});
