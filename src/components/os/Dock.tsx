import { useEffect, useRef, useState } from "react";
import { DockAppIcon } from "../../os/apps/icons";
import { appTitle, dockApps, useLocale } from "../../os/i18n";
import type { AppId } from "../../os/wm/state";
import type { ContextMenuEntry } from "../../os/context/types";
import { handleContextMenu, useContextMenu } from "./ContextMenu";

type Props = {
  onLaunch: (appId: AppId, title?: string) => void;
  /** Slide off-screen when a window covers the dock band. */
  autoHidden?: boolean;
};

const BASE_SIZE = 48;
const GAP = 6.4; // 0.4rem
const PAD_X = 12; // 0.75rem
const MAX_SCALE = 1.52;
const INFLUENCE = 78;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Cosine falloff — neighbors gently grow with the hovered icon. */
function scaleAtDistance(distance: number): number {
  if (distance >= INFLUENCE) return 1;
  const t = 1 - distance / INFLUENCE;
  const mag = 0.5 - 0.5 * Math.cos(Math.PI * t);
  return 1 + (MAX_SCALE - 1) * mag;
}

function baseCenterX(index: number): number {
  return PAD_X + index * (BASE_SIZE + GAP) + BASE_SIZE / 2;
}

export function Dock({ onLaunch, autoHidden = false }: Props) {
  const { t } = useLocale();
  const apps = dockApps(t);
  const dockWidth =
    PAD_X * 2 + apps.length * BASE_SIZE + Math.max(0, apps.length - 1) * GAP;
  const { openContextMenu } = useContextMenu();
  const navRef = useRef<HTMLElement>(null);
  const [mouseX, setMouseX] = useState<number | null>(null);

  const menuFor = (appId: AppId, title: string): ContextMenuEntry[] => {
    const openLabel =
      appId === "search"
        ? t("dock.openSearch")
        : appId === "files"
          ? t("menu.newFilesWindow")
          : t("dock.openApp", { title });
    const entries: ContextMenuEntry[] = [
      {
        kind: "item",
        id: "open",
        label: openLabel,
        onSelect: () => onLaunch(appId, title),
      },
    ];
    if (appId === "files") {
      entries.push({
        kind: "item",
        id: "open-again",
        label: t("dock.openAnother"),
        onSelect: () => onLaunch("files", appTitle(t, "files")),
      });
    }
    return entries;
  };

  const active = mouseX != null && !prefersReducedMotion() && !autoHidden;
  const scales = apps.map((_, index) =>
    active ? scaleAtDistance(Math.abs(mouseX! - baseCenterX(index))) : 1,
  );

  useEffect(() => {
    if (autoHidden) setMouseX(null);
  }, [autoHidden]);

  return (
    <nav
      ref={navRef}
      className={`os-dock pointer-events-auto absolute bottom-6 left-1/2 z-[9990] flex ${autoHidden ? "is-auto-hidden" : ""}`}
      aria-label={t("dock.aria")}
      aria-hidden={autoHidden || undefined}
      onMouseMove={(e) => {
        if (autoHidden || prefersReducedMotion()) return;
        const nav = navRef.current;
        if (!nav) return;
        const rect = nav.getBoundingClientRect();
        if (rect.width <= 0) return;
        const ratio = (e.clientX - rect.left) / rect.width;
        setMouseX(ratio * dockWidth);
      }}
      onMouseLeave={() => setMouseX(null)}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        handleContextMenu(e, openContextMenu, [
          {
            kind: "item",
            id: "search",
            label: t("dock.openSearch"),
            onSelect: () => onLaunch("search", appTitle(t, "search")),
          },
          {
            kind: "item",
            id: "files",
            label: t("menu.newFilesWindow"),
            onSelect: () => onLaunch("files", appTitle(t, "files")),
          },
        ]);
      }}
    >
      {apps.map((app, index) => {
        const scale = scales[index];
        const width = BASE_SIZE * scale;

        return (
          <button
            key={app.appId}
            type="button"
            className="os-dock-item pointer-events-auto flex h-12 shrink-0 items-center justify-center focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-orange"
            style={{ width }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onLaunch(app.appId, app.title);
            }}
            onContextMenu={(e) =>
              handleContextMenu(e, openContextMenu, menuFor(app.appId, app.title))
            }
            aria-label={app.label}
            title={app.label}
          >
            <span
              className="os-dock-glyph-wrap pointer-events-none flex h-10 w-10 items-center justify-center"
              style={{
                transform: `scale(${scale})`,
              }}
            >
              <DockAppIcon appId={app.appId} className="os-dock-glyph h-10 w-10" />
            </span>
          </button>
        );
      })}
    </nav>
  );
}
