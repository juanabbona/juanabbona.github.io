import { DESKTOP_MIN_WIDTH_PX } from "../consts";

export function isDesktopViewport(widthPx: number): boolean {
  return widthPx >= DESKTOP_MIN_WIDTH_PX;
}
