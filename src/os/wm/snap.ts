import { maximizedBounds, type WorkArea } from "./workArea";

/** Edge / corner snap target while dragging a window. */
export type SnapZone =
  | "left"
  | "right"
  | "top"
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type SnapBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
  /** True only for top-edge snap (maximize within work area). */
  maximized: boolean;
};

/** Distance from an edge that triggers half / maximize snap. */
export const SNAP_EDGE_PX = 18;

/** Distance from both edges that triggers a quarter snap (takes priority). */
export const SNAP_CORNER_PX = 36;

function usableArea(area: WorkArea) {
  return maximizedBounds(area);
}

/**
 * Detect snap zone from cursor position relative to the desktop pane (work area).
 * Corners win over edges. Top edge → maximize; left/right → halves; corners → quarters.
 * Edges use the full pane so bottom corners work over the dock band.
 */
export function detectSnapZone(
  cursorX: number,
  cursorY: number,
  area: WorkArea,
): SnapZone | null {
  const W = area.width;
  const H = area.height;
  if (W <= 0 || H <= 0) return null;

  const nearLeft = cursorX <= SNAP_CORNER_PX;
  const nearRight = cursorX >= W - SNAP_CORNER_PX;
  const nearTop = cursorY <= SNAP_CORNER_PX;
  const nearBottom = cursorY >= H - SNAP_CORNER_PX;

  if (nearTop && nearLeft) return "top-left";
  if (nearTop && nearRight) return "top-right";
  if (nearBottom && nearLeft) return "bottom-left";
  if (nearBottom && nearRight) return "bottom-right";

  if (cursorY <= SNAP_EDGE_PX) return "top";
  if (cursorX <= SNAP_EDGE_PX) return "left";
  if (cursorX >= W - SNAP_EDGE_PX) return "right";

  return null;
}

/**
 * Pixel bounds for a snap zone.
 * Maximize, side halves, and bottom quarters fill to the screen bottom (dock auto-hides).
 * Top quarters use the upper half of the full pane.
 */
export function snapBounds(zone: SnapZone, area: WorkArea): SnapBounds {
  const { x: ox, y: oy, width: W, height: fullH } = usableArea(area);
  const halfW = Math.floor(W / 2);
  const rightW = W - halfW;
  const topHalfH = Math.floor(fullH / 2);
  const bottomFullH = fullH - topHalfH;

  switch (zone) {
    case "top":
      return { x: ox, y: oy, width: W, height: fullH, maximized: true };
    case "left":
      return { x: ox, y: oy, width: halfW, height: fullH, maximized: false };
    case "right":
      return {
        x: ox + halfW,
        y: oy,
        width: rightW,
        height: fullH,
        maximized: false,
      };
    case "top-left":
      return { x: ox, y: oy, width: halfW, height: topHalfH, maximized: false };
    case "top-right":
      return {
        x: ox + halfW,
        y: oy,
        width: rightW,
        height: topHalfH,
        maximized: false,
      };
    case "bottom-left":
      return {
        x: ox,
        y: topHalfH,
        width: halfW,
        height: bottomFullH,
        maximized: false,
      };
    case "bottom-right":
      return {
        x: ox + halfW,
        y: topHalfH,
        width: rightW,
        height: bottomFullH,
        maximized: false,
      };
  }
}
