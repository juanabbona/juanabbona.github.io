import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { SITE_TITLE } from "../../consts";
import {
  aboutSubjectNameKey,
  isAboutSubjectId,
  type AboutSubjectId,
} from "../../os/apps/about";
import { homeFs, resolveOpen } from "../../os/fs/home";
import { LocaleProvider, appTitle, useLocale } from "../../os/i18n";
import type { MenuActionId } from "../../os/menu/menus";
import {
  initialWmState,
  wmReducer,
  type AppId,
  type SnapZone,
  type WindowState,
} from "../../os/wm/state";
import { anyWindowOverlapsDock } from "../../os/wm/dock";
import { snapBounds } from "../../os/wm/snap";
import { DOCK_CLEARANCE, type WorkArea } from "../../os/wm/workArea";
import { AboutApp } from "./apps/AboutApp";
import {
  DocumentViewerApp,
  FilesApp,
  PhotosApp,
} from "./apps/FilesApps";
import {
  BrowserApp,
  SearchOverlay,
  TerminalApp,
} from "./apps/PhaseAApps";
import { StoreApp } from "./apps/StoreApp";
import { DesktopSurface } from "./Desktop";
import { Dock } from "./Dock";
import { MenuBar } from "./MenuBar";
import { OsWindow } from "./OsWindow";
import { ContextMenuProvider } from "./ContextMenu";
import { ShutdownOverlay } from "./ShutdownOverlay";
import { useMenuPresence } from "./useMenuPresence";

function aboutSubjectForWindow(win: WindowState | undefined): AboutSubjectId {
  if (!win) return "wancios";
  if (win.appId === "about") {
    return isAboutSubjectId(win.meta?.aboutOf) ? win.meta.aboutOf : "wancios";
  }
  return win.appId;
}

/** Menu bar follows the subject app while an About window is focused. */
function menuBarAppId(win: WindowState | undefined): AppId | null {
  if (!win) return null;
  if (win.appId === "about") {
    const subject = aboutSubjectForWindow(win);
    return subject === "wancios" ? null : subject;
  }
  return win.appId;
}

function AppBody({
  win,
  focused,
  focusEpoch,
  onOpenFile,
  onLaunch,
  onShutdown,
  onReboot,
  storeSlug,
}: {
  win: WindowState;
  focused: boolean;
  focusEpoch: number;
  onOpenFile: (id: string) => void;
  onLaunch: (appId: AppId, title?: string) => void;
  onShutdown?: () => void;
  onReboot?: () => void;
  storeSlug?: string | null;
}) {
  const { t } = useLocale();

  if (win.appId === "files") {
    return (
      <FilesApp
        focused={focused}
        onOpenFile={onOpenFile}
      />
    );
  }
  if (win.appId === "photos" && win.meta?.src && win.meta.name) {
    return <PhotosApp src={win.meta.src} name={win.meta.name} />;
  }
  if (win.appId === "documents" && win.meta?.src && win.meta.name) {
    return <DocumentViewerApp src={win.meta.src} name={win.meta.name} />;
  }
  if (win.appId === "terminal") {
    return (
      <TerminalApp
        focused={focused}
        focusEpoch={focusEpoch}
        onOpenApp={onLaunch}
        onShutdown={onShutdown}
        onReboot={onReboot}
      />
    );
  }
  if (win.appId === "browser") {
    return <BrowserApp />;
  }
  if (win.appId === "store") {
    return <StoreApp initialSlug={storeSlug} />;
  }
  if (win.appId === "about") {
    return <AboutApp subject={aboutSubjectForWindow(win)} />;
  }
  if (win.appId === "photos") {
    return (
      <div>
        <p className="font-semibold">{win.title}</p>
        <p className="mt-2">{t("stub.photos")}</p>
      </div>
    );
  }
  if (win.appId === "documents") {
    return (
      <div>
        <p className="font-semibold">{win.title}</p>
        <p className="mt-2">{t("stub.documents")}</p>
      </div>
    );
  }
  return (
    <div>
      <p className="font-semibold">{win.title}</p>
      <p className="mt-2 text-brand-brown/80">{t("stub.comingSoon")}</p>
    </div>
  );
}

function WanciOSShell() {
  const { locale, t } = useLocale();
  const [wm, dispatch] = useReducer(wmReducer, initialWmState);
  const [workArea, setWorkArea] = useState<WorkArea>({
    width: 1280,
    height: 800,
    dockClearance: DOCK_CLEARANCE,
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const searchPresence = useMenuPresence(searchOpen, 240);
  const [focusEpoch, setFocusEpoch] = useState(0);
  const [snapHint, setSnapHint] = useState<SnapZone | null>(null);
  const [dockPeek, setDockPeek] = useState(false);
  const [storeSlug, setStoreSlug] = useState<string | null>(null);
  const [powerMode, setPowerMode] = useState<"shutdown" | "reboot" | null>(
    null,
  );
  const desktopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const measure = () => {
      const desktop = desktopRef.current;
      const width = desktop?.clientWidth ?? window.innerWidth;
      const height = desktop?.clientHeight ?? window.innerHeight;
      setWorkArea({ width, height, dockClearance: DOCK_CLEARANCE });
    };
    measure();
    window.addEventListener("resize", measure);
    const ro =
      typeof ResizeObserver !== "undefined" && desktopRef.current
        ? new ResizeObserver(measure)
        : null;
    if (desktopRef.current && ro) ro.observe(desktopRef.current);
    return () => {
      window.removeEventListener("resize", measure);
      ro?.disconnect();
    };
  }, []);

  const dockObstructed = useMemo(
    () => anyWindowOverlapsDock(wm.windows, workArea),
    [wm.windows, workArea],
  );

  useEffect(() => {
    if (!dockObstructed) {
      setDockPeek(false);
      return;
    }
    const onMove = (e: MouseEvent) => {
      const desktop = desktopRef.current;
      if (!desktop) return;
      const rect = desktop.getBoundingClientRect();
      const fromBottom = rect.bottom - e.clientY;
      const reveal = workArea.dockClearance ?? DOCK_CLEARANCE;
      setDockPeek(fromBottom <= reveal);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [dockObstructed, workArea.dockClearance]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (searchOpen) {
        setSearchOpen(false);
        return;
      }
      if (wm.focusedId) dispatch({ type: "CLOSE", id: wm.focusedId });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [wm.focusedId, searchOpen]);

  const focused = useMemo(
    () => wm.windows.find((w) => w.id === wm.focusedId),
    [wm.windows, wm.focusedId],
  );

  const launch = useCallback(
    (appId: AppId, title?: string) => {
      if (appId === "search") {
        setSearchOpen((open) => !open);
        return;
      }
      if (appId === "store") {
        setStoreSlug(null);
      }
      dispatch({
        type: "DOCK_LAUNCH",
        appId,
        title: title ?? appTitle(t, appId),
      });
    },
    [t],
  );

  const openAbout = useCallback(
    (subject: AboutSubjectId) => {
      const name = t(aboutSubjectNameKey(subject));
      dispatch({
        type: "OPEN",
        id: `about-${Date.now()}`,
        payload: {
          appId: "about",
          title: t("menu.aboutApp", { name }),
          width: 320,
          height: 300,
          meta: { aboutOf: subject },
        },
      });
    },
    [t],
  );

  const openStore = useCallback(
    (slug?: string | null) => {
      setStoreSlug(slug ?? null);
      dispatch({
        type: "DOCK_LAUNCH",
        appId: "store",
        title: appTitle(t, "store"),
      });
    },
    [t],
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (!params.has("store")) return;
    const slug = params.get("store");
    openStore(slug && slug.length > 0 ? slug : null);
  }, [openStore]);

  // Retitle open windows when language changes.
  useEffect(() => {
    for (const win of wm.windows) {
      if (win.appId === "photos" || win.appId === "documents") {
        const name = win.meta?.name;
        if (!name) continue;
        const next =
          win.appId === "photos"
            ? t("viewer.titlePhotos", { name })
            : t("viewer.titleDocuments", { name });
        if (next !== win.title) {
          dispatch({ type: "SET_TITLE", id: win.id, title: next });
        }
        continue;
      }
      if (win.appId === "about") {
        const subject = aboutSubjectForWindow(win);
        const next = t("menu.aboutApp", {
          name: t(aboutSubjectNameKey(subject)),
        });
        if (next !== win.title) {
          dispatch({ type: "SET_TITLE", id: win.id, title: next });
        }
        continue;
      }
      const next = appTitle(t, win.appId);
      if (next !== win.title) {
        dispatch({ type: "SET_TITLE", id: win.id, title: next });
      }
    }
    // Only when locale changes — not on every window mutation.
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional locale-driven retitle
  }, [locale, t]);

  const handleOpenFile = useCallback(
    (fileId: string) => {
      const result = resolveOpen(homeFs, fileId);
      if (!result.ok) return;
      const appId = result.openWith === "photos" ? "photos" : "documents";
      const title =
        appId === "photos"
          ? t("viewer.titlePhotos", { name: result.name })
          : t("viewer.titleDocuments", { name: result.name });
      dispatch({
        type: "OPEN",
        id: `${appId}-${fileId}-${Date.now()}`,
        payload: {
          appId,
          title,
          width: 520,
          height: 400,
          meta: { src: result.src, name: result.name },
        },
      });
    },
    [t],
  );

  const closeAllWindows = useCallback(() => {
    for (const win of wm.windows) {
      dispatch({ type: "CLOSE", id: win.id });
    }
    setSearchOpen(false);
  }, [wm.windows]);

  const beginShutdown = useCallback(() => {
    closeAllWindows();
    setPowerMode("shutdown");
  }, [closeAllWindows]);

  const beginReboot = useCallback(() => {
    closeAllWindows();
    setPowerMode("reboot");
  }, [closeAllWindows]);

  const onMenuAction = useCallback(
    (action: MenuActionId) => {
      const focusedWin = wm.windows.find((w) => w.id === wm.focusedId);
      switch (action) {
        case "about":
          openAbout(aboutSubjectForWindow(focusedWin));
          break;
        case "about-wancios":
          openAbout("wancios");
          break;
        case "shut-down":
          beginShutdown();
          break;
        case "reboot":
          beginReboot();
          break;
        case "close-window":
          if (wm.focusedId) dispatch({ type: "CLOSE", id: wm.focusedId });
          break;
        case "minimize-window":
        case "hide-app":
          if (wm.focusedId) dispatch({ type: "MINIMIZE", id: wm.focusedId });
          break;
        case "hide-others":
          for (const win of wm.windows) {
            if (win.id !== wm.focusedId && !win.minimized) {
              dispatch({ type: "MINIMIZE", id: win.id });
            }
          }
          break;
        case "show-all":
          for (const win of wm.windows) {
            if (win.minimized) dispatch({ type: "RESTORE", id: win.id });
          }
          break;
        case "quit-app":
          if (focusedWin) {
            for (const win of wm.windows) {
              if (win.appId === focusedWin.appId) {
                dispatch({ type: "CLOSE", id: win.id });
              }
            }
          }
          break;
        case "open-files":
          launch("files");
          break;
        case "open-terminal":
          launch("terminal");
          break;
        case "open-browser":
          launch("browser");
          break;
        case "open-store":
          openStore();
          break;
        case "open-search":
          setSearchOpen(true);
          break;
        case "files-view-icons":
          window.dispatchEvent(
            new CustomEvent("wancios-files-command", {
              detail: { view: "icons" },
            }),
          );
          break;
        case "files-view-list":
          window.dispatchEvent(
            new CustomEvent("wancios-files-command", {
              detail: { view: "list" },
            }),
          );
          break;
        default:
          break;
      }
    },
    [beginReboot, beginShutdown, launch, openAbout, openStore, wm.focusedId, wm.windows],
  );

  const snapPreview = snapHint ? snapBounds(snapHint, workArea) : null;

  return (
    <ContextMenuProvider>
      <div
        className="os-desktop-bg os-animated relative flex h-dvh w-full flex-col overflow-hidden text-brand-brown"
        role="application"
        aria-label={t("shell.desktopAria", { title: SITE_TITLE })}
        onContextMenu={(e) => {
          if (!(e.target as HTMLElement).closest("input, textarea, a, iframe")) {
            e.preventDefault();
          }
        }}
      >
        <MenuBar
          activeAppId={menuBarAppId(focused)}
          fullscreen={wm.windows.some((w) => w.maximized && !w.minimized)}
          onMenuAction={onMenuAction}
        />
        <div ref={desktopRef} className="relative min-h-0 flex-1">
          <DesktopSurface
            onDesktopFocus={() => dispatch({ type: "BLUR_DESKTOP" })}
            onLaunch={launch}
          />
          {wm.windows.map((win) =>
            win.appId === "search" ? null : (
              <OsWindow
                key={win.id}
                win={win}
                focused={win.id === wm.focusedId}
                flush={
                  win.appId === "files" ||
                  win.appId === "terminal" ||
                  win.appId === "store" ||
                  win.appId === "about"
                }
                workArea={workArea}
                onFocus={() => {
                  dispatch({ type: "FOCUS", id: win.id });
                  setFocusEpoch((n) => n + 1);
                }}
                onClose={() => dispatch({ type: "CLOSE", id: win.id })}
                onMinimize={() => dispatch({ type: "MINIMIZE", id: win.id })}
                onToggleMaximize={() =>
                  dispatch({
                    type: "TOGGLE_MAXIMIZE",
                    id: win.id,
                    desktop: workArea,
                  })
                }
                onMove={(x, y) => dispatch({ type: "MOVE", id: win.id, x, y })}
                onResize={(bounds) =>
                  dispatch({ type: "RESIZE", id: win.id, ...bounds })
                }
                onUnmaximizeTo={(bounds) =>
                  dispatch({ type: "UNMAXIMIZE_TO", id: win.id, ...bounds })
                }
                onSnapHint={setSnapHint}
                onSnap={(zone) =>
                  dispatch({
                    type: "SNAP",
                    id: win.id,
                    zone,
                    desktop: workArea,
                  })
                }
              >
                <AppBody
                  win={win}
                  focused={win.id === wm.focusedId}
                  focusEpoch={focusEpoch}
                  onOpenFile={handleOpenFile}
                  onLaunch={launch}
                  onShutdown={beginShutdown}
                  onReboot={beginReboot}
                  storeSlug={win.appId === "store" ? storeSlug : null}
                />
              </OsWindow>
            ),
          )}
          {snapPreview ? (
            <div
              className="os-snap-preview pointer-events-none absolute z-[50]"
              aria-hidden
              style={{
                left: snapPreview.x,
                top: snapPreview.y,
                width: snapPreview.width,
                height: snapPreview.height,
              }}
            />
          ) : null}
          <Dock onLaunch={launch} autoHidden={dockObstructed && !dockPeek} />
        </div>
        {searchPresence.mounted && (
          <SearchOverlay
            open={searchPresence.shown}
            onLaunchApp={launch}
            onOpenFile={handleOpenFile}
            onOpenStore={(slug) => openStore(slug)}
            onClose={() => setSearchOpen(false)}
          />
        )}
        {powerMode && (
          <ShutdownOverlay
            mode={powerMode}
            onRestart={() => setPowerMode(null)}
          />
        )}
      </div>
    </ContextMenuProvider>
  );
}

export default function WanciOS() {
  return (
    <LocaleProvider>
      <WanciOSShell />
    </LocaleProvider>
  );
}
