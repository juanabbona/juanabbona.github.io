import { DOCK_CLEARANCE, type WorkArea } from "./workArea";

export type DockOverlapWindow = {
  x: number;
  y: number;
  width: number;
  height: number;
  minimized: boolean;
};

/** Bottom band reserved for the dock within the desktop pane. */
export function dockBandTop(area: WorkArea): number {
  const clearance = Math.max(0, area.dockClearance ?? DOCK_CLEARANCE);
  return Math.max(0, area.height - clearance);
}

/** True when a visible window intersects the dock’s vertical band. */
export function windowOverlapsDock(
  win: DockOverlapWindow,
  area: WorkArea,
): boolean {
  if (win.minimized) return false;
  if (area.height <= 0 || area.width <= 0) return false;
  const bandTop = dockBandTop(area);
  // Small slack so a flush maximize/snap edge doesn’t hide the dock.
  return win.y + win.height > bandTop + 6;
}

export function anyWindowOverlapsDock(
  windows: readonly DockOverlapWindow[],
  area: WorkArea,
): boolean {
  return windows.some((win) => windowOverlapsDock(win, area));
}
