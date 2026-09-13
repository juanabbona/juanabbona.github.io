import { describe, expect, it } from "vitest";
import { runSearch } from "./search";

describe("runSearch", () => {
  it("matches an app by name and returns launch action", () => {
    const hits = runSearch("term");
    expect(hits.some((h) => h.kind === "app" && h.appId === "terminal")).toBe(
      true,
    );
  });

  it("finds files by name", () => {
    const hits = runSearch("dog");
    expect(hits.some((h) => h.kind === "file")).toBe(true);
  });
});
