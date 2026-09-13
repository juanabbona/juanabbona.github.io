import { describe, expect, it } from "vitest";
import { isDesktopViewport } from "../os/viewport";

describe("isDesktopViewport", () => {
  it("treats widths under 768 as mobile", () => {
    expect(isDesktopViewport(767)).toBe(false);
    expect(isDesktopViewport(320)).toBe(false);
  });

  it("treats widths 768 and above as desktop", () => {
    expect(isDesktopViewport(768)).toBe(true);
    expect(isDesktopViewport(1280)).toBe(true);
  });
});
