/** Layout constants for the WanciOS desktop work area (below menu, above dock). */

export const MENU_BAR_HEIGHT = 32;

/** Approximate dock stack: bottom offset + chrome + icons + gap above dock */
export const DOCK_CLEARANCE = 104;

export type WorkArea = {
  width: number;
  height: number;
  /** Bottom inset reserved for the dock (within the desktop pane). */
  dockClearance?: number;
};

export function maximizedBounds(area: WorkArea): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  // Full desktop pane — covers the dock band so auto-hide can kick in.
  return {
    x: 0,
    y: 0,
    width: Math.max(0, area.width),
    height: Math.max(120, area.height),
  };
}
