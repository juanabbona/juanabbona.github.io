import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import type { IconType } from "react-icons";
import { GITHUB_URL, LINKEDIN_URL } from "../../consts";
import { DESKTOP_GRID, gridSlot } from "../../os/desktop/grid";
import type { ContextMenuEntry } from "../../os/context/types";
import { appTitle, useLocale } from "../../os/i18n";
import type { AppId } from "../../os/wm/state";
import { handleContextMenu, useContextMenu } from "./ContextMenu";
import { IconGridSurface, type IconGridEntry } from "./IconGridSurface";

type DesktopIcon = IconGridEntry & {
  href: string;
  accent: string;
  Icon: IconType;
};

const DEFAULT_ICONS: DesktopIcon[] = [
  {
    id: "linkedin",
    label: "LinkedIn",
    href: LINKEDIN_URL,
    accent: "#8aa8d8",
    Icon: FaLinkedin,
    pos: gridSlot(0, 0),
  },
  {
    id: "github",
    label: "GitHub",
    href: GITHUB_URL,
    accent: "#9a8a8e",
    Icon: FaGithub,
    pos: gridSlot(0, 1),
  },
];

type Props = {
  onDesktopFocus: () => void;
  onLaunch: (appId: AppId, title?: string) => void;
};

export function DesktopSurface({ onDesktopFocus, onLaunch }: Props) {
  const { t } = useLocale();
  const { openContextMenu } = useContextMenu();
  const [icons, setIcons] = useState<DesktopIcon[]>(DEFAULT_ICONS);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const cleanUpByName = () => {
    const sorted = [...icons].sort((a, b) => a.label.localeCompare(b.label));
    setIcons(
      sorted.map((icon, i) => ({
        ...icon,
        pos: gridSlot(0, i),
      })),
    );
  };

  const desktopMenu = (): ContextMenuEntry[] => [
    {
      kind: "item",
      id: "new-finder",
      label: t("menu.newFilesWindow"),
      onSelect: () => onLaunch("files", appTitle(t, "files")),
    },
    {
      kind: "item",
      id: "open-terminal",
      label: t("desktop.openTerminal"),
      onSelect: () => onLaunch("terminal", appTitle(t, "terminal")),
    },
    {
      kind: "item",
      id: "open-browser",
      label: t("desktop.openBrowser"),
      onSelect: () => onLaunch("browser", appTitle(t, "browser")),
    },
    { kind: "separator", id: "sep-1" },
    {
      kind: "item",
      id: "search",
      label: t("menu.search"),
      onSelect: () => onLaunch("search", appTitle(t, "search")),
    },
    { kind: "separator", id: "sep-2" },
    {
      kind: "item",
      id: "cleanup",
      label: t("desktop.cleanUp"),
      onSelect: cleanUpByName,
    },
  ];

  const iconMenu = (icon: DesktopIcon): ContextMenuEntry[] => [
    {
      kind: "item",
      id: "open",
      label: t("desktop.open"),
      onSelect: () => window.open(icon.href, "_blank", "noopener,noreferrer"),
    },
    {
      kind: "item",
      id: "copy",
      label: t("desktop.copyLink"),
      onSelect: () => {
        void navigator.clipboard?.writeText(icon.href);
      },
    },
    { kind: "separator", id: "sep-icon" },
    {
      kind: "item",
      id: "cleanup",
      label: t("desktop.cleanUp"),
      onSelect: cleanUpByName,
    },
  ];

  const iconsById = useMemo(() => {
    const map = new Map(icons.map((i) => [i.id, i]));
    return map;
  }, [icons]);

  return (
    <IconGridSurface
      items={icons}
      onItemsChange={(next) => {
        setIcons(
          next.map((item) => {
            const prev = iconsById.get(item.id);
            return prev ? { ...prev, pos: item.pos } : (item as DesktopIcon);
          }),
        );
      }}
      selected={selected}
      onSelectedChange={(next) => {
        onDesktopFocus();
        setSelected(next);
      }}
      grid={DESKTOP_GRID}
      className="absolute inset-0 z-[5]"
      ringOffsetClassName="ring-offset-os-desktop"
      renderGlyph={(item) => {
        const BrandIcon = item.Icon;
        return (
          <span
            className="os-bevel relative flex h-12 w-12 items-center justify-center overflow-visible text-white"
            style={{ backgroundColor: item.accent }}
          >
            <BrandIcon className="h-7 w-7" aria-hidden />
            <ExternalLink
              className="pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5 translate-x-1/2 translate-y-1/2 text-brand-brown drop-shadow-[0_0_1px_rgba(255,255,255,0.9)]"
              strokeWidth={2.5}
              aria-hidden
            />
          </span>
        );
      }}
      onActivate={(item) => {
        window.open(item.href, "_blank", "noopener,noreferrer");
      }}
      onSurfaceContextMenu={(e) => {
        onDesktopFocus();
        handleContextMenu(e, openContextMenu, desktopMenu());
      }}
      onItemContextMenu={(e, item) => {
        onDesktopFocus();
        handleContextMenu(e, openContextMenu, iconMenu(item));
      }}
    />
  );
}
