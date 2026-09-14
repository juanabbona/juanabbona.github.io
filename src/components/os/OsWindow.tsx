import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { DockAppIcon } from "../../os/apps/icons";
import {
  aboutSubjectIconId,
  isAboutSubjectId,
} from "../../os/apps/about";
import { Copy, Minus, Square, X } from "lucide-react";
import type { ContextMenuEntry } from "../../os/context/types";
import { animateMinimize, animateRestore, prefersReducedMotion } from "../../os/wm/animate";
import { useLocale } from "../../os/i18n";
import { usesDarkTitleBar, isFixedSizeWindow } from "../../os/wm/chrome";
import { detectSnapZone } from "../../os/wm/snap";
import {
  MIN_WINDOW_HEIGHT,
  MIN_WINDOW_WIDTH,
  type SnapZone,
  type WindowState,
} from "../../os/wm/state";
import type { WorkArea } from "../../os/wm/workArea";
import { handleContextMenu, useContextMenu } from "./ContextMenu";

type ResizeEdge = "e" | "s" | "se" | "w" | "n" | "ne" | "sw" | "nw";

type Props = {
  win: WindowState;
  focused: boolean;
  flush?: boolean;
  workArea: WorkArea;
  onFocus: () => void;
  onClose: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onMove: (x: number, y: number) => void;
  onResize: (bounds: { x: number; y: number; width: number; height: number }) => void;
  onUnmaximizeTo: (bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  }) => void;
  onSnapHint: (zone: SnapZone | null) => void;
  onSnap: (zone: SnapZone) => void;
  children: React.ReactNode;
};

const DRAG_RESTORE_THRESHOLD = 8;

export function OsWindow({
  win,
  focused,
  flush = false,
  workArea,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  onResize,
  onUnmaximizeTo,
  onSnapHint,
  onSnap,
  children,
}: Props) {
  const { t } = useLocale();
  const { openContextMenu } = useContextMenu();
  const frameRef = useRef<HTMLElement>(null);
  const drag = useRef<{
    ox: number;
    oy: number;
    sx: number;
    sy: number;
    pendingRestore: boolean;
    restored: boolean;
  } | null>(null);
  const snapZoneRef = useRef<SnapZone | null>(null);
  const resize = useRef<{
    edge: ResizeEdge;
    ox: number;
    oy: number;
    start: { x: number; y: number; width: number; height: number };
  } | null>(null);
  const [interacting, setInteracting] = useState(false);
  const [unsnapAnimating, setUnsnapAnimating] = useState(false);
  const [parked, setParked] = useState(win.minimized);
  const animatingRef = useRef(false);
  const unsnapTimerRef = useRef<number | null>(null);
  const pendingUnsnapRef = useRef<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const prevMinimized = useRef(win.minimized);

  useLayoutEffect(() => {
    return () => {
      if (unsnapTimerRef.current != null) {
        window.clearTimeout(unsnapTimerRef.current);
      }
    };
  }, []);

  /** Apply restore bounds after the unsnap transition class is committed. */
  useLayoutEffect(() => {
    const pending = pendingUnsnapRef.current;
    if (!unsnapAnimating || !pending) return;
    const el = frameRef.current;
    // Force a reflow so width/height transitions run from the snapped size.
    if (el) void el.offsetWidth;
    pendingUnsnapRef.current = null;
    onUnmaximizeTo(pending);
  }, [unsnapAnimating, onUnmaximizeTo]);

  useLayoutEffect(() => {
    const el = frameRef.current;
    const wasMinimized = prevMinimized.current;
    prevMinimized.current = win.minimized;

    if (win.minimized && !wasMinimized) {
      setParked(true);
      return;
    }

    if (!el) return;

    if (!win.minimized && wasMinimized && !animatingRef.current) {
      animatingRef.current = true;
      setParked(false);
      setInteracting(true);
      void animateRestore(el, {
        x: win.x,
        y: win.y,
        width: win.width,
        height: win.height,
      }).finally(() => {
        animatingRef.current = false;
        setInteracting(false);
        el.style.left = `${win.x}px`;
        el.style.top = `${win.y}px`;
        el.style.width = `${win.width}px`;
        el.style.height = `${win.height}px`;
        el.style.transform = "";
        el.style.opacity = "";
      });
    }
  }, [win.minimized, win.x, win.y, win.width, win.height]);

  const onPointerDownTitle = useCallback(
    (e: ReactPointerEvent) => {
      if (parked) return;
      if ((e.target as HTMLElement).closest("button")) return;
      onFocus();
      setInteracting(true);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      snapZoneRef.current = null;
      drag.current = {
        ox: e.clientX,
        oy: e.clientY,
        sx: win.x,
        sy: win.y,
        // Maximize or side/corner snap — both stash prior bounds in restore.
        pendingRestore: win.maximized || Boolean(win.restore),
        restored: false,
      };
    },
    [onFocus, parked, win.maximized, win.restore, win.x, win.y],
  );

  const onPointerMoveTitle = useCallback(
    (e: ReactPointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.ox;
      const dy = e.clientY - d.oy;

      if (d.pendingRestore && !d.restored) {
        if (Math.hypot(dx, dy) < DRAG_RESTORE_THRESHOLD) return;

        const restore = win.restore ?? {
          x: win.x,
          y: win.y,
          width: Math.min(480, Math.max(MIN_WINDOW_WIDTH, workArea.width - 80)),
          height: Math.min(320, Math.max(MIN_WINDOW_HEIGHT, workArea.height - 120)),
        };

        const desktop = frameRef.current?.offsetParent as HTMLElement | null;
        const desk = desktop?.getBoundingClientRect();
        const pointerX = desk ? e.clientX - desk.left : e.clientX;
        const pointerY = desk ? e.clientY - desk.top : e.clientY;

        // Keep the cursor over the same relative point on the restored title bar.
        const frac =
          win.width > 0 ? Math.min(1, Math.max(0, (pointerX - win.x) / win.width)) : 0.5;
        const nextX = Math.round(pointerX - restore.width * frac);
        const nextY = Math.max(0, Math.round(pointerY - 18));
        const next = {
          x: nextX,
          y: nextY,
          width: restore.width,
          height: restore.height,
        };

        d.restored = true;
        d.pendingRestore = false;
        d.ox = e.clientX;
        d.oy = e.clientY;
        d.sx = nextX;
        d.sy = nextY;

        if (prefersReducedMotion()) {
          onUnmaximizeTo(next);
          return;
        }

        pendingUnsnapRef.current = next;
        setUnsnapAnimating(true);
        if (unsnapTimerRef.current != null) {
          window.clearTimeout(unsnapTimerRef.current);
        }
        unsnapTimerRef.current = window.setTimeout(() => {
          setUnsnapAnimating(false);
          unsnapTimerRef.current = null;
        }, 320);
        return;
      }

      onMove(d.sx + dx, Math.max(0, d.sy + dy));

      if (isFixedSizeWindow(win.appId)) return;

      const desktop = frameRef.current?.offsetParent as HTMLElement | null;
      if (!desktop) return;
      const rect = desktop.getBoundingClientRect();
      const zone = detectSnapZone(
        e.clientX - rect.left,
        e.clientY - rect.top,
        workArea,
      );
      if (zone !== snapZoneRef.current) {
        snapZoneRef.current = zone;
        onSnapHint(zone);
      }
    },
    [
      onMove,
      onSnapHint,
      onUnmaximizeTo,
      win.appId,
      win.restore,
      win.width,
      win.x,
      win.y,
      workArea,
    ],
  );

  const onPointerUpTitle = useCallback(
    (e: ReactPointerEvent) => {
      const zone = isFixedSizeWindow(win.appId) ? null : snapZoneRef.current;
      drag.current = null;
      snapZoneRef.current = null;
      onSnapHint(null);
      if (zone) onSnap(zone);
      setInteracting(false);
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    },
    [onSnap, onSnapHint, win.appId],
  );

  const onResizePointerDown = useCallback(
    (edge: ResizeEdge, e: ReactPointerEvent) => {
      if (win.maximized || parked || isFixedSizeWindow(win.appId)) return;
      e.stopPropagation();
      e.preventDefault();
      onFocus();
      setInteracting(true);
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      resize.current = {
        edge,
        ox: e.clientX,
        oy: e.clientY,
        start: { x: win.x, y: win.y, width: win.width, height: win.height },
      };
    },
    [onFocus, parked, win.appId, win.maximized, win.x, win.y, win.width, win.height],
  );

  const onResizePointerMove = useCallback(
    (e: ReactPointerEvent) => {
      const r = resize.current;
      if (!r) return;
      const dx = e.clientX - r.ox;
      const dy = e.clientY - r.oy;
      let { x, y, width, height } = r.start;

      const east = r.edge === "e" || r.edge === "ne" || r.edge === "se";
      const west = r.edge === "w" || r.edge === "nw" || r.edge === "sw";
      const north = r.edge === "n" || r.edge === "ne" || r.edge === "nw";
      const south = r.edge === "s" || r.edge === "se" || r.edge === "sw";

      if (east) width = r.start.width + dx;
      if (south) height = r.start.height + dy;
      if (west) {
        width = r.start.width - dx;
        x = r.start.x + dx;
      }
      if (north) {
        height = r.start.height - dy;
        y = r.start.y + dy;
      }

      if (width < MIN_WINDOW_WIDTH) {
        if (west) x = r.start.x + r.start.width - MIN_WINDOW_WIDTH;
        width = MIN_WINDOW_WIDTH;
      }
      if (height < MIN_WINDOW_HEIGHT) {
        if (north) y = r.start.y + r.start.height - MIN_WINDOW_HEIGHT;
        height = MIN_WINDOW_HEIGHT;
      }
      y = Math.max(0, y);

      onResize({ x, y, width, height });
    },
    [onResize],
  );

  const onResizePointerUp = useCallback((e: ReactPointerEvent) => {
    resize.current = null;
    setInteracting(false);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
  }, []);

  const handleMinimize = useCallback(async () => {
    const el = frameRef.current;
    if (!el || animatingRef.current || parked) {
      onMinimize();
      return;
    }
    animatingRef.current = true;
    setInteracting(true);
    try {
      await animateMinimize(el, {
        x: win.x,
        y: win.y,
        width: win.width,
        height: win.height,
      });
    } finally {
      animatingRef.current = false;
      setInteracting(false);
      setParked(true);
      onMinimize();
    }
  }, [onMinimize, parked, win.x, win.y, win.width, win.height]);

  const animateBounds = !interacting && !parked && !prefersReducedMotion();
  const animateUnsnap = unsnapAnimating && !parked && !prefersReducedMotion();
  const darkTitle = usesDarkTitleBar(win.appId);
  const fixedSize = isFixedSizeWindow(win.appId);

  const windowChromeMenu = (): ContextMenuEntry[] => {
    if (fixedSize) {
      return [
        {
          kind: "item",
          id: "close",
          label: t("chrome.close"),
          onSelect: () => onClose(),
        },
      ];
    }
    return [
      {
        kind: "item",
        id: "minimize",
        label: t("chrome.minimize"),
        onSelect: () => void handleMinimize(),
      },
      {
        kind: "item",
        id: "zoom",
        label: win.maximized ? t("chrome.restore") : t("chrome.maximize"),
        onSelect: () => onToggleMaximize(),
      },
      { kind: "separator", id: "sep-win" },
      {
        kind: "item",
        id: "close",
        label: t("chrome.close"),
        onSelect: () => onClose(),
      },
    ];
  };

  return (
    <section
      ref={frameRef}
      role="dialog"
      aria-label={win.title}
      aria-modal={false}
      aria-hidden={parked || undefined}
      className={`os-window-frame os-bevel absolute flex flex-col bg-os-window ${focused && !parked ? "is-focused" : ""} ${animateBounds ? "os-window-animate-bounds" : ""} ${animateUnsnap ? "os-window-unsnap-size" : ""} ${darkTitle ? "is-dark-chrome" : ""} ${flush && win.appId === "terminal" ? "is-transparent" : ""}`}
      style={{
        left: win.x,
        top: win.y,
        width: win.width,
        height: win.height,
        zIndex: 100 + win.z,
        visibility: parked ? "hidden" : "visible",
        pointerEvents: parked ? "none" : "auto",
      }}
      onMouseDown={parked ? undefined : onFocus}
    >
      <div
        className={`os-title-bar-glass flex h-9 shrink-0 cursor-default items-center gap-2 pl-2.5 pr-1.5 text-xs select-none ${darkTitle ? "is-dark" : ""} ${win.maximized ? "is-fullscreen" : ""} ${!focused && !win.maximized ? "is-inactive" : ""}`}
        onPointerDown={onPointerDownTitle}
        onPointerMove={onPointerMoveTitle}
        onPointerUp={onPointerUpTitle}
        onPointerCancel={onPointerUpTitle}
        onDoubleClick={() => {
          if (!parked && !fixedSize) onToggleMaximize();
        }}
        onContextMenu={(e) => {
          if (parked) return;
          onFocus();
          handleContextMenu(e, openContextMenu, windowChromeMenu());
        }}
      >
        <span className="flex min-w-0 flex-1 items-center gap-1.5">
          <DockAppIcon
            appId={
              win.appId === "about" && isAboutSubjectId(win.meta?.aboutOf)
                ? aboutSubjectIconId(win.meta.aboutOf)
                : win.appId
            }
            className="h-5 w-5 shrink-0"
          />
          <span className="truncate font-semibold tracking-wide">{win.title}</span>
        </span>
        <span className="flex shrink-0 items-center gap-1.5 pr-0.5">
          {!fixedSize && (
            <>
              <button
                type="button"
                className="os-win-btn focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-orange"
                aria-label={t("chrome.minimizeAria", { title: win.title })}
                onClick={(e) => {
                  e.stopPropagation();
                  void handleMinimize();
                }}
                onPointerDown={(e) => e.stopPropagation()}
              >
                <Minus aria-hidden strokeWidth={2.5} />
              </button>
              <button
                type="button"
                className="os-win-btn focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-orange"
                aria-label={
                  win.maximized
                    ? t("chrome.restoreAria", { title: win.title })
                    : t("chrome.maximizeAria", { title: win.title })
                }
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMaximize();
                }}
                onPointerDown={(e) => e.stopPropagation()}
              >
                {win.maximized ? (
                  <Copy aria-hidden strokeWidth={2.25} />
                ) : (
                  <Square aria-hidden strokeWidth={2.25} />
                )}
              </button>
            </>
          )}
          <button
            type="button"
            className="os-win-btn os-win-btn-close focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-orange"
            aria-label={t("chrome.closeAria", { title: win.title })}
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <X aria-hidden strokeWidth={2.5} />
          </button>
        </span>
      </div>
      <div
        className={
          flush
            ? "min-h-0 flex-1 overflow-hidden"
            : "os-bevel-inset m-1 min-h-0 flex-1 overflow-auto bg-os-window p-3 text-sm text-brand-brown"
        }
      >
        {children}
      </div>

      {!win.maximized && !parked && !fixedSize && (
        <>
          {(
            ["n", "s", "e", "w"] as ResizeEdge[]
          ).map((edge) => (
            <ResizeHandle
              key={edge}
              edge={edge}
              onPointerDown={onResizePointerDown}
              onPointerMove={onResizePointerMove}
              onPointerUp={onResizePointerUp}
            />
          ))}
          {(
            ["nw", "ne", "sw", "se"] as ResizeEdge[]
          ).map((edge) => (
            <ResizeHandle
              key={edge}
              edge={edge}
              corner
              onPointerDown={onResizePointerDown}
              onPointerMove={onResizePointerMove}
              onPointerUp={onResizePointerUp}
            />
          ))}
        </>
      )}
    </section>
  );
}

function ResizeHandle({
  edge,
  corner = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: {
  edge: ResizeEdge;
  corner?: boolean;
  onPointerDown: (edge: ResizeEdge, e: ReactPointerEvent) => void;
  onPointerMove: (e: ReactPointerEvent) => void;
  onPointerUp: (e: ReactPointerEvent) => void;
}) {
  const { t } = useLocale();
  const cursor =
    edge === "n" || edge === "s"
      ? "ns-resize"
      : edge === "e" || edge === "w"
        ? "ew-resize"
        : edge === "ne" || edge === "sw"
          ? "nesw-resize"
          : "nwse-resize";

  /** Edges leave a clear corner zone so diagonal resize wins. */
  const cornerInset = 14;
  const pos: CSSProperties =
    edge === "n"
      ? { top: 0, left: cornerInset, right: cornerInset, height: 6 }
      : edge === "s"
        ? { bottom: 0, left: cornerInset, right: cornerInset, height: 6 }
        : edge === "e"
          ? { right: 0, top: cornerInset, bottom: cornerInset, width: 6 }
          : edge === "w"
            ? { left: 0, top: cornerInset, bottom: cornerInset, width: 6 }
            : edge === "ne"
              ? { top: 0, right: 0, width: 16, height: 16 }
              : edge === "nw"
                ? { top: 0, left: 0, width: 16, height: 16 }
                : edge === "se"
                  ? { bottom: 0, right: 0, width: 22, height: 22 }
                  : { bottom: 0, left: 0, width: 16, height: 16 };

  return (
    <div
      role="separator"
      aria-orientation={
        edge === "n" || edge === "s"
          ? "horizontal"
          : edge === "e" || edge === "w"
            ? "vertical"
            : undefined
      }
      aria-label={t("chrome.resizeAria", {
        edge,
        kind: corner ? t("chrome.corner") : t("chrome.edge"),
      })}
      className={`absolute touch-none ${corner ? "z-20" : "z-10"}`}
      style={{ ...pos, cursor }}
      onPointerDown={(e) => onPointerDown(edge, e)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {edge === "se" && (
        <span
          className="pointer-events-none absolute right-1.5 bottom-1.5 flex h-3.5 w-3.5 items-center justify-center text-brand-brown/55"
          aria-hidden
        >
          <svg
            viewBox="0 0 12 12"
            className="h-3.5 w-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          >
            <path d="M8 11L11 8" />
            <path d="M5 11L11 5" />
            <path d="M2 11L11 2" />
          </svg>
        </span>
      )}
    </div>
  );
}
