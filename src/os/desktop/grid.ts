export type GridConfig = {
  originX: number;
  originY: number;
  cellW: number;
  cellH: number;
  iconW: number;
  iconH: number;
};

export const DESKTOP_GRID: GridConfig = {
  originX: 16,
  originY: 16,
  cellW: 88,
  cellH: 96,
  iconW: 80,
  iconH: 88,
};

/** Same cell geometry; slightly tighter origin for in-window panes */
export const FILES_GRID: GridConfig = {
  originX: 12,
  originY: 12,
  cellW: 88,
  cellH: 96,
  iconW: 80,
  iconH: 88,
};

export type Point = { x: number; y: number };
export type Rect = { x: number; y: number; width: number; height: number };

export function snapToGrid(
  x: number,
  y: number,
  grid: GridConfig = DESKTOP_GRID,
): Point {
  const { originX, originY, cellW, cellH } = grid;
  const col = Math.round((x - originX) / cellW);
  const row = Math.round((y - originY) / cellH);
  return {
    x: originX + Math.max(0, col) * cellW,
    y: originY + Math.max(0, row) * cellH,
  };
}

export function gridSlot(
  col: number,
  row: number,
  grid: GridConfig = DESKTOP_GRID,
): Point {
  return {
    x: grid.originX + col * grid.cellW,
    y: grid.originY + row * grid.cellH,
  };
}

export function iconRect(pos: Point, grid: GridConfig = DESKTOP_GRID): Rect {
  return {
    x: pos.x,
    y: pos.y,
    width: grid.iconW,
    height: grid.iconH,
  };
}

export function normalizeRect(a: Point, b: Point): Rect {
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  return {
    x,
    y,
    width: Math.abs(a.x - b.x),
    height: Math.abs(a.y - b.y),
  };
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export function layoutInRows(
  count: number,
  columns: number,
  grid: GridConfig = DESKTOP_GRID,
): Point[] {
  const cols = Math.max(1, columns);
  return Array.from({ length: count }, (_, i) =>
    gridSlot(i % cols, Math.floor(i / cols), grid),
  );
}

/** Integer column/row for a position after snapping to the grid. */
export function gridIndices(
  pos: Point,
  grid: GridConfig = DESKTOP_GRID,
): { col: number; row: number } {
  const snapped = snapToGrid(pos.x, pos.y, grid);
  return {
    col: Math.max(0, Math.round((snapped.x - grid.originX) / grid.cellW)),
    row: Math.max(0, Math.round((snapped.y - grid.originY) / grid.cellH)),
  };
}

export function cellKey(col: number, row: number): string {
  return `${col},${row}`;
}

/**
 * Nearest free grid slot to `desired`, searching outward in rings.
 * Occupied keys use {@link cellKey}. Columns/rows are clamped to ≥ 0.
 * Prefers same-row neighbors before vertical ones at equal distance.
 */
export function findNearestFreeSlot(
  desired: Point,
  occupied: ReadonlySet<string>,
  grid: GridConfig = DESKTOP_GRID,
  maxRadius = 64,
): Point {
  const { col: startCol, row: startRow } = gridIndices(desired, grid);

  for (let radius = 0; radius <= maxRadius; radius++) {
    const ring: { col: number; row: number; score: number }[] = [];
    for (let dc = -radius; dc <= radius; dc++) {
      for (let dr = -radius; dr <= radius; dr++) {
        if (radius > 0 && Math.max(Math.abs(dc), Math.abs(dr)) !== radius) {
          continue;
        }
        const col = Math.max(0, startCol + dc);
        const row = Math.max(0, startRow + dr);
        if (occupied.has(cellKey(col, row))) continue;
        // Prefer closer Euclidean, then same row, then left-to-right.
        const score =
          dc * dc + dr * dr + Math.abs(dr) * 0.01 + Math.abs(dc) * 0.0001;
        ring.push({ col, row, score });
      }
    }
    ring.sort(
      (a, b) => a.score - b.score || a.row - b.row || a.col - b.col,
    );
    if (ring[0]) return gridSlot(ring[0].col, ring[0].row, grid);
  }

  return gridSlot(startCol, startRow, grid);
}

/**
 * Snap moving icons onto the grid without stacking on static icons or each other.
 * Returns a full item list with updated positions for `movingIds`.
 */
export function placeWithoutOverlap<T extends { id: string; pos: Point }>(
  items: T[],
  movingIds: readonly string[],
  grid: GridConfig = DESKTOP_GRID,
): T[] {
  const moving = new Set(movingIds);
  const occupied = new Set<string>();

  for (const item of items) {
    if (moving.has(item.id)) continue;
    const { col, row } = gridIndices(item.pos, grid);
    occupied.add(cellKey(col, row));
  }

  const movers = items
    .filter((item) => moving.has(item.id))
    .sort((a, b) => a.pos.y - b.pos.y || a.pos.x - b.pos.x);

  const placed = new Map<string, Point>();
  for (const item of movers) {
    const free = findNearestFreeSlot(item.pos, occupied, grid);
    const { col, row } = gridIndices(free, grid);
    occupied.add(cellKey(col, row));
    placed.set(item.id, free);
  }

  return items.map((item) => {
    const pos = placed.get(item.id);
    return pos ? { ...item, pos } : item;
  });
}
