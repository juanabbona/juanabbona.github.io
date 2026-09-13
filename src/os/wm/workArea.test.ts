import { describe, expect, it } from "vitest";
import { maximizedBounds } from "./workArea";

describe("maximizedBounds", () => {
  it("fills the desktop pane edge-to-edge including the dock band", () => {
    expect(
      maximizedBounds({ width: 1200, height: 700, dockClearance: 100 }),
    ).toEqual({
      x: 0,
      y: 0,
      width: 1200,
      height: 700,
    });
  });
});
