import { describe, expect, it } from "vitest";
import { clampMenuPosition } from "./types";

describe("clampMenuPosition", () => {
  it("keeps the menu inside the viewport", () => {
    expect(clampMenuPosition(900, 700, 180, 120, 1000, 800)).toEqual({
      x: 812,
      y: 672,
    });
  });

  it("does not go above the padding floor", () => {
    expect(clampMenuPosition(-20, -10, 100, 80, 500, 400)).toEqual({
      x: 8,
      y: 8,
    });
  });
});
