import { describe, expect, it } from "vitest";
import {
  DESKTOP_GRID,
  findNearestFreeSlot,
  gridSlot,
  layoutInRows,
  normalizeRect,
  placeWithoutOverlap,
  rectsIntersect,
  snapToGrid,
} from "./grid";

describe("desktop grid", () => {
  it("snaps to nearest cell", () => {
    const snapped = snapToGrid(
      DESKTOP_GRID.originX + 10,
      DESKTOP_GRID.originY + 12,
    );
    expect(snapped).toEqual(gridSlot(0, 0));
  });

  it("snaps into the next column when past midpoint", () => {
    const mid = DESKTOP_GRID.originX + DESKTOP_GRID.cellW * 0.6;
    expect(snapToGrid(mid, DESKTOP_GRID.originY).x).toBe(gridSlot(1, 0).x);
  });

  it("detects marquee intersection", () => {
    const icon = { x: 16, y: 16, width: 80, height: 88 };
    const marquee = normalizeRect({ x: 0, y: 0 }, { x: 40, y: 40 });
    expect(rectsIntersect(icon, marquee)).toBe(true);
    expect(
      rectsIntersect(icon, normalizeRect({ x: 200, y: 200 }, { x: 240, y: 240 })),
    ).toBe(false);
  });

  it("layouts items in rows", () => {
    const positions = layoutInRows(5, 3);
    expect(positions).toEqual([
      gridSlot(0, 0),
      gridSlot(1, 0),
      gridSlot(2, 0),
      gridSlot(0, 1),
      gridSlot(1, 1),
    ]);
  });

  it("finds the next free slot when the target is occupied", () => {
    const occupied = new Set(["0,0"]);
    expect(findNearestFreeSlot(gridSlot(0, 0), occupied)).toEqual(
      gridSlot(1, 0),
    );
  });

  it("refuses to stack a dropped icon on another", () => {
    const items = [
      { id: "a", pos: gridSlot(0, 0) },
      { id: "b", pos: gridSlot(0, 0) },
    ];
    const next = placeWithoutOverlap(items, ["b"]);
    expect(next.find((i) => i.id === "a")!.pos).toEqual(gridSlot(0, 0));
    expect(next.find((i) => i.id === "b")!.pos).toEqual(gridSlot(1, 0));
  });

  it("keeps multi-drag icons from landing on the same cell", () => {
    const items = [
      { id: "a", pos: gridSlot(2, 0) },
      { id: "b", pos: gridSlot(2, 0) },
      { id: "c", pos: gridSlot(0, 0) },
    ];
    const next = placeWithoutOverlap(items, ["a", "b"]);
    const cells = next
      .filter((i) => i.id === "a" || i.id === "b")
      .map((i) => `${i.pos.x},${i.pos.y}`);
    expect(new Set(cells).size).toBe(2);
    expect(next.find((i) => i.id === "c")!.pos).toEqual(gridSlot(0, 0));
  });
});
