/** Contrast helpers for glass UI over colored backdrops. */

export type RGB = { r: number; g: number; b: number };

export type GlassInk = {
  fg: string;
  muted: string;
  hover: string;
  separator: string;
};

/** Dock / menu glass fill (matches `.os-dock` / `.os-glass-menu`). */
export const GLASS_FILL_RGB: RGB = { r: 255, g: 255, b: 255 };
export const GLASS_FILL_ALPHA = 0.42;

/** Mid peach wallpaper tone used under the desktop glass. */
export const DESKTOP_MID_RGB: RGB = { r: 0xf5, g: 0xa0, b: 0x7a };

export function compositeOver(fg: RGB, fgAlpha: number, bg: RGB): RGB {
  const a = Math.min(1, Math.max(0, fgAlpha));
  return {
    r: Math.round(fg.r * a + bg.r * (1 - a)),
    g: Math.round(fg.g * a + bg.g * (1 - a)),
    b: Math.round(fg.b * a + bg.b * (1 - a)),
  };
}

function channelToLinear(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance (0–1). */
export function relativeLuminance(rgb: RGB): number {
  const r = channelToLinear(rgb.r);
  const g = channelToLinear(rgb.g);
  const b = channelToLinear(rgb.b);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Pick ink colors that contrast with `bg`.
 * Light surfaces get dark brown; dark surfaces get cream.
 */
export function contrastingInk(bg: RGB): GlassInk {
  if (relativeLuminance(bg) > 0.45) {
    return {
      fg: "#3d2c2e",
      muted: "rgba(61, 44, 46, 0.55)",
      hover: "rgba(61, 44, 46, 0.1)",
      separator: "rgba(61, 44, 46, 0.18)",
    };
  }
  return {
    fg: "#fff8f3",
    muted: "rgba(255, 248, 243, 0.7)",
    hover: "rgba(255, 248, 243, 0.14)",
    separator: "rgba(255, 248, 243, 0.22)",
  };
}

/** Effective ink for glass menus composited over the desktop mid-tone. */
export function glassMenuInk(backdrop: RGB = DESKTOP_MID_RGB): GlassInk {
  return contrastingInk(
    compositeOver(GLASS_FILL_RGB, GLASS_FILL_ALPHA, backdrop),
  );
}
