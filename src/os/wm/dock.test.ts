import { describe, expect, it } from "vitest";
import { anyWindowOverlapsDock, dockBandTop, windowOverlapsDock } from "./dock";

const area = { width: 1200, height: 800, dockClearance: 100 };

describe("dock auto-hide overlap", () => {
  it("computes the dock band top from clearance", () => {
    expect(dockBandTop(area)).toBe(700);
  });

  it("ignores minimized windows", () => {
    expect(
      windowOverlapsDock(
        { x: 0, y: 600, width: 400, height: 200, minimized: true },
        area,
      ),
    ).toBe(false);
  });

  it("detects windows that enter the dock band", () => {
    expect(
      windowOverlapsDock(
        { x: 100, y: 650, width: 400, height: 120, minimized: false },
        area,
      ),
    ).toBe(true);
  });

  it("allows windows that stay above the dock", () => {
    expect(
      windowOverlapsDock(
        { x: 0, y: 0, width: 1200, height: 700, minimized: false },
        area,
      ),
    ).toBe(false);
  });

  it("anyWindowOverlapsDock scans the list", () => {
    expect(
      anyWindowOverlapsDock(
        [
          { x: 0, y: 0, width: 200, height: 200, minimized: false },
          { x: 0, y: 720, width: 200, height: 100, minimized: false },
        ],
        area,
      ),
    ).toBe(true);
  });
});
