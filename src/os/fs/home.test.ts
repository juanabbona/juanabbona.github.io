import { describe, expect, it } from "vitest";
import { homeFs, listHomeFolders, resolveOpen } from "./home";

describe("homeFs", () => {
  it("lists expected top-level home folders", () => {
    expect(listHomeFolders()).toEqual([
      "Desktop",
      "Documents",
      "Downloads",
      "Images",
      "Music",
      "Movies",
      "Public",
    ]);
  });

  it("resolving an image path yields Photos launch payload", () => {
    const r = resolveOpen(homeFs, "dog-1");
    expect(r).toEqual({
      ok: true,
      openWith: "photos",
      src: "/os/images/dog-1.svg",
      name: "dog-1.svg",
    });
  });

  it("resolving CV path yields Document Viewer launch payload", () => {
    const r = resolveOpen(homeFs, "cv");
    expect(r).toEqual({
      ok: true,
      openWith: "documents",
      src: "/os/documents/cv.html",
      name: "CV.html",
    });
  });

  it("unknown path returns a safe not-found result", () => {
    expect(resolveOpen(homeFs, "nope")).toEqual({
      ok: false,
      reason: "not-found",
    });
  });
});
