import { describe, expect, it } from "vitest";
import { detectSnapZone, snapBounds, SNAP_CORNER_PX, SNAP_EDGE_PX } from "./snap";

const area = { width: 1000, height: 800, dockClearance: 100 };
// usable height = 700

describe("detectSnapZone", () => {
  it("returns top for top edge (maximize)", () => {
    expect(detectSnapZone(500, SNAP_EDGE_PX - 1, area)).toBe("top");
  });

  it("returns left / right for side edges", () => {
    expect(detectSnapZone(SNAP_EDGE_PX - 1, 350, area)).toBe("left");
    expect(detectSnapZone(1000 - SNAP_EDGE_PX + 1, 350, area)).toBe("right");
  });

  it("prefers corners over edges", () => {
    expect(detectSnapZone(SNAP_CORNER_PX - 1, SNAP_CORNER_PX - 1, area)).toBe(
      "top-left",
    );
    expect(detectSnapZone(1000 - 2, SNAP_CORNER_PX - 1, area)).toBe("top-right");
    expect(detectSnapZone(2, 800 - 2, area)).toBe("bottom-left");
    expect(detectSnapZone(998, 798, area)).toBe("bottom-right");
  });

  it("returns null away from edges", () => {
    expect(detectSnapZone(400, 300, area)).toBeNull();
  });
});

describe("snapBounds", () => {
  it("maximizes to the full desktop pane on top", () => {
    expect(snapBounds("top", area)).toEqual({
      x: 0,
      y: 0,
      width: 1000,
      height: 800,
      maximized: true,
    });
  });

  it("side and bottom snaps fill to the screen bottom (cover dock)", () => {
    expect(snapBounds("left", area)).toMatchObject({
      x: 0,
      y: 0,
      width: 500,
      height: 800,
      maximized: false,
    });
    expect(snapBounds("right", area)).toMatchObject({
      x: 500,
      width: 500,
      height: 800,
    });
    expect(snapBounds("bottom-left", area)).toMatchObject({
      x: 0,
      y: 400,
      width: 500,
      height: 400,
    });
    expect(snapBounds("bottom-right", area)).toMatchObject({
      x: 500,
      y: 400,
      width: 500,
      height: 400,
    });
  });

  it("top quarters use the upper half of the full pane", () => {
    expect(snapBounds("top-left", area)).toMatchObject({
      width: 500,
      height: 400,
    });
  });
});
