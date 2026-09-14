import { describe, expect, it } from "vitest";
import {
  compositeOver,
  contrastingInk,
  DESKTOP_MID_RGB,
  glassMenuInk,
  GLASS_FILL_ALPHA,
  GLASS_FILL_RGB,
  knockoutChipFill,
  relativeLuminance,
} from "./contrast";

describe("contrast", () => {
  it("composites translucent white over orange into a light surface", () => {
    const c = compositeOver(GLASS_FILL_RGB, GLASS_FILL_ALPHA, DESKTOP_MID_RGB);
    expect(relativeLuminance(c)).toBeGreaterThan(0.45);
  });

  it("picks dark ink on light glass-over-orange", () => {
    const ink = glassMenuInk();
    expect(ink.fg).toBe("#3d2c2e");
  });

  it("picks light ink on dark backgrounds", () => {
    const ink = contrastingInk({ r: 30, g: 30, b: 40 });
    expect(ink.fg).toBe("#fff8f3");
  });

  it("picks black knockout chip on light wallpaper", () => {
    expect(knockoutChipFill(DESKTOP_MID_RGB)).toBe("#000000");
  });

  it("picks white knockout chip on dark wallpaper", () => {
    expect(knockoutChipFill({ r: 30, g: 30, b: 40 })).toBe("#ffffff");
  });
});
