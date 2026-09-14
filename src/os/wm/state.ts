import { snapBounds, type SnapZone } from "./snap";
import type { WorkArea } from "./workArea";
import { DOCK_CLEARANCE, maximizedBounds } from "./workArea";
import type { AboutSubjectId } from "../apps/about";

export type { SnapZone };

export type AppId =
  | "files"
  | "store"
  | "terminal"
  | "browser"
  | "search"
  | "photos"
  | "documents"
  | "about";

export type WindowMeta = {
  src?: string;
  name?: string;
  aboutOf?: AboutSubjectId;
};

export type WindowState = {
  id: string;
  appId: AppId;
  title: string;
  x: number;
  y: number;
  width: number;
  height: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
  /** Bounds before maximize, for restore */
  restore?: { x: number; y: number; width: number; height: number };
  /** Optional document/image payload, or About subject */
  meta?: WindowMeta;
};

export type WmState = {
  windows: WindowState[];
  nextZ: number;
  focusedId: string | null;
};

export type OpenWindowInput = {
  appId: AppId;
  title: string;
  width?: number;
  height?: number;
  x?: number;
  y?: number;
  meta?: WindowMeta;
  /** When true, always open a new window even for singleton apps */
  forceNew?: boolean;
};

/** Apps that may have many windows open at once (File explorer, document viewers). */
export const MULTI_INSTANCE_APPS: ReadonlySet<AppId> = new Set([
  "files",
  "photos",
  "documents",
]);

export type WmAction =
  | { type: "OPEN"; payload: OpenWindowInput; id: string }
  | { type: "FOCUS"; id: string }
  | { type: "CLOSE"; id: string }
  | { type: "MINIMIZE"; id: string }
  | { type: "RESTORE"; id: string }
  | { type: "TOGGLE_MAXIMIZE"; id: string; desktop: WorkArea }
  | {
      type: "UNMAXIMIZE_TO";
      id: string;
      x: number;
      y: number;
      width: number;
      height: number;
    }
  | { type: "MOVE"; id: string; x: number; y: number }
  | {
      type: "RESIZE";
      id: string;
      x: number;
      y: number;
      width: number;
      height: number;
    }
  | { type: "SNAP"; id: string; zone: SnapZone; desktop: WorkArea }
  | { type: "SET_TITLE"; id: string; title: string }
  | { type: "DOCK_LAUNCH"; appId: AppId; title: string }
  | { type: "BLUR_DESKTOP" };

export const MIN_WINDOW_WIDTH = 280;
export const MIN_WINDOW_HEIGHT = 160;

export const initialWmState: WmState = {
  windows: [],
  nextZ: 1,
  focusedId: null,
};

function aboutSubjectOf(meta: WindowState["meta"] | OpenWindowInput["meta"]): string {
  return meta?.aboutOf ?? "wancios";
}

function raise(windows: WindowState[], id: string, nextZ: number): {
  windows: WindowState[];
  nextZ: number;
} {
  return {
    windows: windows.map((w) => (w.id === id ? { ...w, z: nextZ, minimized: false } : w)),
    nextZ: nextZ + 1,
  };
}

function focusExisting(
  state: WmState,
  existing: WindowState,
  payload: OpenWindowInput,
): WmState {
  const raised = raise(state.windows, existing.id, state.nextZ);
  return {
    ...state,
    ...raised,
    focusedId: existing.id,
    windows: raised.windows.map((w) =>
      w.id === existing.id
        ? {
            ...w,
            title: payload.title,
            meta: payload.meta ?? w.meta,
          }
        : w,
    ),
  };
}

export function wmReducer(state: WmState, action: WmAction): WmState {
  switch (action.type) {
    case "OPEN": {
      // About is unique per subject app, but multiple About windows may coexist.
      if (action.payload.appId === "about") {
        const subject = aboutSubjectOf(action.payload.meta);
        const existing = state.windows.find(
          (w) =>
            w.appId === "about" &&
            aboutSubjectOf(w.meta) === subject &&
            !w.minimized,
        );
        if (existing) return focusExisting(state, existing, action.payload);
        const minimized = state.windows.find(
          (w) => w.appId === "about" && aboutSubjectOf(w.meta) === subject,
        );
        if (minimized) return focusExisting(state, minimized, action.payload);
      } else {
        const multi =
          action.payload.forceNew || MULTI_INSTANCE_APPS.has(action.payload.appId);
        if (!multi) {
          const existing = state.windows.find(
            (w) => w.appId === action.payload.appId && !w.minimized,
          );
          if (existing) return focusExisting(state, existing, action.payload);
          const minimized = state.windows.find(
            (w) => w.appId === action.payload.appId,
          );
          if (minimized) return focusExisting(state, minimized, action.payload);
        }
      }
      const defaults =
        action.payload.appId === "files"
          ? { width: 640, height: 420 }
          : action.payload.appId === "store"
            ? { width: 620, height: 520 }
            : action.payload.appId === "about"
              ? { width: 320, height: 300 }
              : { width: 480, height: 320 };
      const win: WindowState = {
        id: action.id,
        appId: action.payload.appId,
        title: action.payload.title,
        x: action.payload.x ?? 80 + (state.windows.length % 5) * 28,
        y: action.payload.y ?? 48 + (state.windows.length % 5) * 28,
        width: action.payload.width ?? defaults.width,
        height: action.payload.height ?? defaults.height,
        z: state.nextZ,
        minimized: false,
        maximized: false,
        meta: action.payload.meta,
      };
      return {
        windows: [...state.windows, win],
        nextZ: state.nextZ + 1,
        focusedId: win.id,
      };
    }
    case "DOCK_LAUNCH": {
      return wmReducer(state, {
        type: "OPEN",
        id: `${action.appId}-${Date.now()}`,
        payload: { appId: action.appId, title: action.title },
      });
    }
    case "FOCUS": {
      if (!state.windows.some((w) => w.id === action.id)) return state;
      const raised = raise(state.windows, action.id, state.nextZ);
      return { ...state, ...raised, focusedId: action.id };
    }
    case "CLOSE": {
      const windows = state.windows.filter((w) => w.id !== action.id);
      return {
        ...state,
        windows,
        focusedId: state.focusedId === action.id ? windows.at(-1)?.id ?? null : state.focusedId,
      };
    }
    case "MINIMIZE": {
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id ? { ...w, minimized: true } : w,
        ),
        focusedId: state.focusedId === action.id ? null : state.focusedId,
      };
    }
    case "RESTORE": {
      if (!state.windows.some((w) => w.id === action.id)) return state;
      const raised = raise(state.windows, action.id, state.nextZ);
      return { ...state, ...raised, focusedId: action.id };
    }
    case "TOGGLE_MAXIMIZE": {
      const win = state.windows.find((w) => w.id === action.id);
      if (!win) return state;
      const raised = raise(state.windows, action.id, state.nextZ);
      if (win.maximized && win.restore) {
        return {
          ...state,
          ...raised,
          focusedId: action.id,
          windows: raised.windows.map((w) =>
            w.id === action.id
              ? {
                  ...w,
                  maximized: false,
                  x: win.restore!.x,
                  y: win.restore!.y,
                  width: win.restore!.width,
                  height: win.restore!.height,
                  restore: undefined,
                }
              : w,
          ),
        };
      }
      return {
        ...state,
        ...raised,
        focusedId: action.id,
        windows: raised.windows.map((w) =>
          w.id === action.id
            ? {
                ...w,
                maximized: true,
                restore:
                  w.restore ?? {
                    x: w.x,
                    y: w.y,
                    width: w.width,
                    height: w.height,
                  },
                ...maximizedBounds({
                  width: action.desktop.width,
                  height: action.desktop.height,
                  dockClearance:
                    action.desktop.dockClearance ?? DOCK_CLEARANCE,
                }),
              }
            : w,
        ),
      };
    }
    case "UNMAXIMIZE_TO": {
      const win = state.windows.find((w) => w.id === action.id);
      // Maximized or side/corner-snapped (restore retained) windows.
      if (!win || (!win.maximized && !win.restore)) return state;
      const raised = raise(state.windows, action.id, state.nextZ);
      return {
        ...state,
        ...raised,
        focusedId: action.id,
        windows: raised.windows.map((w) =>
          w.id === action.id
            ? {
                ...w,
                maximized: false,
                restore: undefined,
                x: action.x,
                y: Math.max(0, action.y),
                width: Math.max(MIN_WINDOW_WIDTH, action.width),
                height: Math.max(MIN_WINDOW_HEIGHT, action.height),
              }
            : w,
        ),
      };
    }
    case "MOVE": {
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id && !w.maximized ? { ...w, x: action.x, y: action.y } : w,
        ),
      };
    }
    case "RESIZE": {
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id && !w.maximized
            ? {
                ...w,
                x: action.x,
                y: action.y,
                width: Math.max(MIN_WINDOW_WIDTH, action.width),
                height: Math.max(MIN_WINDOW_HEIGHT, action.height),
                restore: undefined,
              }
            : w,
        ),
      };
    }
    case "SNAP": {
      const win = state.windows.find((w) => w.id === action.id);
      if (!win || win.maximized) return state;
      const target = snapBounds(action.zone, action.desktop);
      const raised = raise(state.windows, action.id, state.nextZ);
      if (target.maximized) {
        return {
          ...state,
          ...raised,
          focusedId: action.id,
          windows: raised.windows.map((w) =>
            w.id === action.id
              ? {
                  ...w,
                  maximized: true,
                  restore:
                    w.restore ?? {
                      x: w.x,
                      y: w.y,
                      width: w.width,
                      height: w.height,
                    },
                  x: target.x,
                  y: target.y,
                  width: target.width,
                  height: target.height,
                }
              : w,
          ),
        };
      }
      return {
        ...state,
        ...raised,
        focusedId: action.id,
        windows: raised.windows.map((w) =>
          w.id === action.id
            ? {
                ...w,
                maximized: false,
                restore:
                  w.restore ?? {
                    x: w.x,
                    y: w.y,
                    width: w.width,
                    height: w.height,
                  },
                x: target.x,
                y: target.y,
                width: Math.max(MIN_WINDOW_WIDTH, target.width),
                height: Math.max(MIN_WINDOW_HEIGHT, target.height),
              }
            : w,
        ),
      };
    }
    case "SET_TITLE": {
      const current = state.windows.find((w) => w.id === action.id);
      if (!current || current.title === action.title) return state;
      return {
        ...state,
        windows: state.windows.map((w) =>
          w.id === action.id ? { ...w, title: action.title } : w,
        ),
      };
    }
    case "BLUR_DESKTOP": {
      return { ...state, focusedId: null };
    }
    default:
      return state;
  }
}
