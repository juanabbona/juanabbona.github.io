import { describe, expect, it } from "vitest";
import { DARK_TITLE_BAR_APPS, usesDarkTitleBar } from "./chrome";

describe("window chrome", () => {
  it("uses a dark title bar for Terminal only for now", () => {
    expect(usesDarkTitleBar("terminal")).toBe(true);
    expect(usesDarkTitleBar("files")).toBe(false);
    expect(usesDarkTitleBar("store")).toBe(false);
    expect(DARK_TITLE_BAR_APPS.has("terminal")).toBe(true);
  });
});
