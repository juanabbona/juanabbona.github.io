import { describe, expect, it } from "vitest";
import { initialWmState, wmReducer, type AppId, type WmState } from "./state";

function open(state: WmState, appId: AppId = "terminal", id = "w1") {
  return wmReducer(state, {
    type: "OPEN",
    id,
    payload: { appId, title: appId },
  });
}

describe("wmReducer", () => {
  it("opens a window with unique id and top z-index", () => {
    const s = open(initialWmState);
    expect(s.windows).toHaveLength(1);
    expect(s.windows[0].id).toBe("w1");
    expect(s.windows[0].z).toBe(1);
    expect(s.focusedId).toBe("w1");
  });

  it("minimize then restore returns prior bounds", () => {
    let s = open(initialWmState);
    const before = { ...s.windows[0] };
    s = wmReducer(s, { type: "MINIMIZE", id: "w1" });
    expect(s.windows[0].minimized).toBe(true);
    s = wmReducer(s, { type: "RESTORE", id: "w1" });
    expect(s.windows[0].minimized).toBe(false);
    expect(s.windows[0].x).toBe(before.x);
    expect(s.windows[0].y).toBe(before.y);
    expect(s.windows[0].width).toBe(before.width);
    expect(s.windows[0].height).toBe(before.height);
  });

  it("maximize toggles and restore returns prior bounds", () => {
    let s = open(initialWmState);
    const before = { ...s.windows[0] };
    s = wmReducer(s, {
      type: "TOGGLE_MAXIMIZE",
      id: "w1",
      desktop: { width: 1000, height: 800 },
    });
    expect(s.windows[0].maximized).toBe(true);
    expect(s.windows[0].width).toBe(1000);
    expect(s.windows[0].x).toBe(0);
    expect(s.windows[0].y).toBe(0);
    expect(s.windows[0].height).toBe(800);
    s = wmReducer(s, {
      type: "TOGGLE_MAXIMIZE",
      id: "w1",
      desktop: { width: 1000, height: 800 },
    });
    expect(s.windows[0].maximized).toBe(false);
    expect(s.windows[0].x).toBe(before.x);
    expect(s.windows[0].y).toBe(before.y);
    expect(s.windows[0].width).toBe(before.width);
    expect(s.windows[0].height).toBe(before.height);
  });

  it("focusing a background window raises z-index", () => {
    let s = open(initialWmState, "terminal", "w1");
    s = open(s, "files", "w2");
    expect(s.windows.find((w) => w.id === "w2")!.z).toBeGreaterThan(
      s.windows.find((w) => w.id === "w1")!.z,
    );
    const zBefore = s.windows.find((w) => w.id === "w1")!.z;
    s = wmReducer(s, { type: "FOCUS", id: "w1" });
    expect(s.windows.find((w) => w.id === "w1")!.z).toBeGreaterThan(zBefore);
    expect(s.focusedId).toBe("w1");
  });

  it("close removes window from state", () => {
    let s = open(initialWmState);
    s = wmReducer(s, { type: "CLOSE", id: "w1" });
    expect(s.windows).toHaveLength(0);
    expect(s.focusedId).toBeNull();
  });

  it("blur desktop clears focus without closing windows", () => {
    let s = open(initialWmState);
    s = wmReducer(s, { type: "BLUR_DESKTOP" });
    expect(s.windows).toHaveLength(1);
    expect(s.focusedId).toBeNull();
  });

  it("allows multiple Files windows", () => {
    let s = open(initialWmState, "files", "f1");
    s = open(s, "files", "f2");
    expect(s.windows.filter((w) => w.appId === "files")).toHaveLength(2);
    expect(s.focusedId).toBe("f2");
  });

  it("keeps Terminal as a singleton", () => {
    let s = open(initialWmState, "terminal", "t1");
    s = open(s, "terminal", "t2");
    expect(s.windows).toHaveLength(1);
    expect(s.windows[0].id).toBe("t1");
  });

  it("updates window title", () => {
    let s = open(initialWmState, "files", "f1");
    s = wmReducer(s, { type: "SET_TITLE", id: "f1", title: "Documents" });
    expect(s.windows[0].title).toBe("Documents");
  });

  it("resizes a window with a floor on min size", () => {
    let s = open(initialWmState, "files", "f1");
    s = wmReducer(s, {
      type: "RESIZE",
      id: "f1",
      x: 40,
      y: 40,
      width: 50,
      height: 50,
    });
    expect(s.windows[0].width).toBeGreaterThanOrEqual(280);
    expect(s.windows[0].height).toBeGreaterThanOrEqual(160);
    expect(s.windows[0].x).toBe(40);
  });

  it("SNAP left tiles to half width and full screen height", () => {
    let s = open(initialWmState);
    const before = { ...s.windows[0] };
    s = wmReducer(s, {
      type: "SNAP",
      id: "w1",
      zone: "left",
      desktop: { width: 1000, height: 800, dockClearance: 100 },
    });
    expect(s.windows[0].maximized).toBe(false);
    expect(s.windows[0].x).toBe(0);
    expect(s.windows[0].width).toBe(500);
    expect(s.windows[0].height).toBe(800);
    expect(s.windows[0].restore).toEqual({
      x: before.x,
      y: before.y,
      width: before.width,
      height: before.height,
    });
  });

  it("SNAP top maximizes within work area", () => {
    let s = open(initialWmState);
    const before = { ...s.windows[0] };
    s = wmReducer(s, {
      type: "SNAP",
      id: "w1",
      zone: "top",
      desktop: { width: 1000, height: 800, dockClearance: 100 },
    });
    expect(s.windows[0].maximized).toBe(true);
    expect(s.windows[0].width).toBe(1000);
    expect(s.windows[0].height).toBe(800);
    expect(s.windows[0].restore).toEqual({
      x: before.x,
      y: before.y,
      width: before.width,
      height: before.height,
    });
  });

  it("UNMAXIMIZE_TO restores floating bounds under the drag", () => {
    let s = open(initialWmState);
    s = wmReducer(s, {
      type: "TOGGLE_MAXIMIZE",
      id: "w1",
      desktop: { width: 1000, height: 800, dockClearance: 100 },
    });
    s = wmReducer(s, {
      type: "UNMAXIMIZE_TO",
      id: "w1",
      x: 120,
      y: 40,
      width: 480,
      height: 320,
    });
    expect(s.windows[0].maximized).toBe(false);
    expect(s.windows[0].x).toBe(120);
    expect(s.windows[0].y).toBe(40);
    expect(s.windows[0].width).toBe(480);
    expect(s.windows[0].height).toBe(320);
    expect(s.windows[0].restore).toBeUndefined();
  });

  it("UNMAXIMIZE_TO restores original size after a side snap", () => {
    let s = open(initialWmState);
    const before = { ...s.windows[0] };
    s = wmReducer(s, {
      type: "SNAP",
      id: "w1",
      zone: "left",
      desktop: { width: 1000, height: 800, dockClearance: 100 },
    });
    s = wmReducer(s, {
      type: "UNMAXIMIZE_TO",
      id: "w1",
      x: 200,
      y: 50,
      width: before.width,
      height: before.height,
    });
    expect(s.windows[0].width).toBe(before.width);
    expect(s.windows[0].height).toBe(before.height);
    expect(s.windows[0].x).toBe(200);
    expect(s.windows[0].restore).toBeUndefined();
  });

  it("allows one About window per subject app", () => {
    let s = wmReducer(initialWmState, {
      type: "OPEN",
      id: "about-1",
      payload: {
        appId: "about",
        title: "About Files",
        meta: { aboutOf: "files" },
      },
    });
    s = wmReducer(s, {
      type: "OPEN",
      id: "about-2",
      payload: {
        appId: "about",
        title: "About Terminal",
        meta: { aboutOf: "terminal" },
      },
    });
    expect(s.windows).toHaveLength(2);
    expect(s.windows.map((w) => w.meta?.aboutOf).sort()).toEqual([
      "files",
      "terminal",
    ]);

    s = wmReducer(s, {
      type: "OPEN",
      id: "about-3",
      payload: {
        appId: "about",
        title: "About Files again",
        meta: { aboutOf: "files" },
      },
    });
    expect(s.windows).toHaveLength(2);
    expect(s.focusedId).toBe("about-1");
    expect(s.windows.find((w) => w.id === "about-1")?.title).toBe(
      "About Files again",
    );
  });
});
