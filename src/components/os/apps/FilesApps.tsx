import { useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  FileText,
  Film,
  Folder,
  Home,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Monitor,
  Music,
  type LucideIcon,
  Users,
} from "lucide-react";
import type { ContextMenuEntry } from "../../../os/context/types";
import {
  FILES_GRID,
  layoutInRows,
  type Point,
} from "../../../os/desktop/grid";
import { findNode, homeFs, type FsNode } from "../../../os/fs/home";
import { useLocale, type TranslateFn } from "../../../os/i18n";
import { handleContextMenu, useContextMenu } from "../ContextMenu";
import { IconGridSurface, type IconGridEntry } from "../IconGridSurface";

export type FilesViewMode = "icons" | "list";

type FolderNode = Extract<FsNode, { kind: "folder" }>;

type Props = {
  focused?: boolean;
  onOpenFile: (id: string) => void;
};

const SIDEBAR_IDS = [
  "desktop",
  "documents",
  "downloads",
  "images",
  "music",
  "movies",
] as const;

function folderLabel(node: FsNode, t: TranslateFn): string {
  if (node.id === "home") return t("files.home");
  const sidebarKey = `files.sidebar.${node.id}`;
  const translated = t(sidebarKey);
  return translated === sidebarKey ? node.name : translated;
}

function entryLabel(node: FsNode, t: TranslateFn): string {
  return node.kind === "folder" ? folderLabel(node, t) : node.name;
}

function folderIconFor(id: string): LucideIcon {
  switch (id) {
    case "home":
      return Home;
    case "desktop":
      return Monitor;
    case "documents":
      return FileText;
    case "downloads":
      return Download;
    case "images":
      return ImageIcon;
    case "music":
      return Music;
    case "movies":
      return Film;
    case "public":
      return Users;
    default:
      return Folder;
  }
}

function FolderGlyph({
  id,
  large,
  className = "",
}: {
  id: string;
  large?: boolean;
  className?: string;
}) {
  const Icon = folderIconFor(id);
  const showBadge = Icon !== Folder;

  if (large) {
    return (
      <span
        className={`relative inline-flex h-12 w-12 items-center justify-center text-brand-orange ${className}`}
        aria-hidden
      >
        <Folder
          className="h-12 w-12 fill-brand-orange stroke-brand-orange"
          strokeWidth={1.25}
        />
        {showBadge && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center pt-2">
            <Icon className="h-4 w-4 text-white" strokeWidth={2.4} />
          </span>
        )}
      </span>
    );
  }

  return (
    <span
      className={`relative inline-flex h-4 w-4 items-center justify-center text-brand-orange ${className}`}
      aria-hidden
    >
      <Folder
        className="h-4 w-4 fill-brand-orange stroke-brand-orange"
        strokeWidth={1.5}
      />
      {showBadge && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center pt-0.5">
          <Icon className="h-2 w-2 text-white" strokeWidth={2.75} />
        </span>
      )}
    </span>
  );
}

function HomeFolderTree({
  folder,
  depth,
  currentId,
  onSelect,
}: {
  folder: FolderNode;
  depth: number;
  currentId: string;
  onSelect: (id: string) => void;
}) {
  const { t } = useLocale();
  const childFolders = folder.children.filter(
    (c): c is FolderNode => c.kind === "folder",
  );
  const active = currentId === folder.id;
  return (
    <>
      <button
        type="button"
        role="menuitem"
        className={`flex w-full items-center gap-1.5 py-1.5 pr-3 text-left text-xs ${
          active
            ? "bg-os-title-blue-light font-semibold text-brand-brown"
            : "hover:bg-brand-orange-light/60"
        }`}
        style={{ paddingLeft: `${0.75 + depth * 0.85}rem` }}
        onClick={() => onSelect(folder.id)}
      >
        <FolderGlyph id={folder.id} />
        <span className="truncate">{folderLabel(folder, t)}</span>
      </button>
      {childFolders.map((child) => (
        <HomeFolderTree
          key={child.id}
          folder={child}
          depth={depth + 1}
          currentId={currentId}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}

function kindLabel(node: FsNode, t: TranslateFn): string {
  if (node.kind === "folder") return t("files.kind.folder");
  if (node.mime === "image") return t("files.kind.image");
  if (node.mime === "document") return t("files.kind.document");
  if (node.mime === "text") return t("files.kind.text");
  return t("files.kind.file");
}

function FileGlyph({ node, large }: { node: FsNode; large?: boolean }) {
  if (node.kind === "folder") {
    return <FolderGlyph id={node.id} large={large} />;
  }
  if (node.mime === "image") {
    return (
      <span
        className={`inline-flex items-center justify-center overflow-hidden rounded-lg ${
          large ? "h-12 w-12" : "h-5 w-5"
        }`}
        aria-hidden
      >
        {node.src ? (
          <img src={node.src} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImageIcon
            className={large ? "h-10 w-10 text-brand-orange" : "h-4 w-4 text-brand-orange"}
            strokeWidth={large ? 1.6 : 2}
          />
        )}
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center justify-center text-brand-orange ${
        large ? "h-12 w-12" : "h-5 w-5"
      }`}
      aria-hidden
    >
      <FileText
        className={large ? "h-10 w-10" : "h-4 w-4"}
        strokeWidth={large ? 1.6 : 2}
      />
    </span>
  );
}

export function FilesApp({ focused = true, onOpenFile }: Props) {
  const { t } = useLocale();
  const { openContextMenu } = useContextMenu();
  const [history, setHistory] = useState<string[]>(["home"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [viewMode, setViewMode] = useState<FilesViewMode>("icons");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [iconPositions, setIconPositions] = useState<Record<string, Point>>({});
  const [pathMenuOpen, setPathMenuOpen] = useState(false);
  const [sortKey, setSortKey] = useState<"name" | "kind">("name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const pathMenuRef = useRef<HTMLDivElement>(null);
  const iconPaneRef = useRef<HTMLDivElement>(null);

  const currentId = history[historyIndex] ?? "home";
  const node = useMemo(() => findNode(homeFs, currentId), [currentId]);

  const sortedChildren = useMemo(() => {
    if (!node || node.kind !== "folder") return [] as FsNode[];
    const items = [...node.children];
    const dir = sortDir === "asc" ? 1 : -1;
    items.sort((a, b) => {
      const aVal =
        sortKey === "name"
          ? entryLabel(a, t).toLowerCase()
          : kindLabel(a, t).toLowerCase();
      const bVal =
        sortKey === "name"
          ? entryLabel(b, t).toLowerCase()
          : kindLabel(b, t).toLowerCase();
      if (aVal < bVal) return -1 * dir;
      if (aVal > bVal) return 1 * dir;
      return a.name.localeCompare(b.name) * dir;
    });
    return items;
  }, [node, sortKey, sortDir, t]);

  const defaultPositions = useMemo(() => {
    const el = iconPaneRef.current;
    const width = el?.clientWidth ?? 480;
    const cols = Math.max(
      1,
      Math.floor((width - FILES_GRID.originX) / FILES_GRID.cellW),
    );
    return layoutInRows(sortedChildren.length, cols, FILES_GRID);
  }, [sortedChildren.length, currentId]);

  // Labels always follow the active locale; only positions live in state.
  const iconItems = useMemo<IconGridEntry[]>(
    () =>
      sortedChildren.map((child, i) => ({
        id: child.id,
        label: entryLabel(child, t),
        pos:
          iconPositions[child.id] ??
          defaultPositions[i] ??
          ({ x: 0, y: 0 } satisfies Point),
      })),
    [sortedChildren, t, iconPositions, defaultPositions],
  );

  useEffect(() => {
    setIconPositions({});
    setSelectedIds(new Set());
  }, [currentId, sortedChildren.length]);

  useEffect(() => {
    if (!pathMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!pathMenuRef.current?.contains(e.target as Node)) {
        setPathMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPathMenuOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKey);
    };
  }, [pathMenuOpen]);

  useEffect(() => {
    if (!focused) return;
    const onCmd = (e: Event) => {
      const detail = (e as CustomEvent<{ view?: FilesViewMode }>).detail;
      if (detail?.view) setViewMode(detail.view);
    };
    window.addEventListener("wancios-files-command", onCmd);
    return () => window.removeEventListener("wancios-files-command", onCmd);
  }, [focused]);

  const childrenById = useMemo(() => {
    const map = new Map(sortedChildren.map((c) => [c.id, c]));
    return map;
  }, [sortedChildren]);

  if (!node || node.kind !== "folder") {
    return <p className="p-3 text-sm">{t("files.notFound")}</p>;
  }

  const navigateTo = (folderId: string) => {
    const target = findNode(homeFs, folderId);
    if (!target || target.kind !== "folder") return;
    setHistory((h) => [...h.slice(0, historyIndex + 1), folderId]);
    setHistoryIndex((i) => i + 1);
    setSelectedIds(new Set());
  };

  const goBack = () => {
    if (historyIndex <= 0) return;
    setHistoryIndex((i) => i - 1);
    setSelectedIds(new Set());
  };

  const goForward = () => {
    if (historyIndex >= history.length - 1) return;
    setHistoryIndex((i) => i + 1);
    setSelectedIds(new Set());
  };

  const activate = (child: FsNode) => {
    if (child.kind === "folder") {
      navigateTo(child.id);
      return;
    }
    onOpenFile(child.id);
  };

  const folderBackgroundMenu = (): ContextMenuEntry[] => [
    {
      kind: "item",
      id: "as-icons",
      label: t("menu.asIcons"),
      disabled: viewMode === "icons",
      onSelect: () => setViewMode("icons"),
    },
    {
      kind: "item",
      id: "as-list",
      label: t("menu.asList"),
      disabled: viewMode === "list",
      onSelect: () => setViewMode("list"),
    },
    { kind: "separator", id: "sep-view" },
    {
      kind: "item",
      id: "go-home",
      label: t("files.goHome"),
      onSelect: () => navigateTo("home"),
    },
  ];

  const itemMenu = (child: FsNode): ContextMenuEntry[] => {
    const entries: ContextMenuEntry[] = [
      {
        kind: "item",
        id: "open",
        label: t("desktop.open"),
        onSelect: () => activate(child),
      },
    ];
    if (child.kind === "file") {
      entries.push({
        kind: "item",
        id: "copy-name",
        label: t("files.copyName"),
        onSelect: () => {
          void navigator.clipboard?.writeText(child.name);
        },
      });
      if (child.src) {
        entries.push({
          kind: "item",
          id: "copy-path",
          label: t("files.copyPath"),
          onSelect: () => {
            void navigator.clipboard?.writeText(child.src!);
          },
        });
      }
    } else {
      entries.push({
        kind: "item",
        id: "copy-name",
        label: t("files.copyName"),
        onSelect: () => {
          void navigator.clipboard?.writeText(child.name);
        },
      });
    }
    entries.push(
      { kind: "separator", id: "sep-item" },
      {
        kind: "item",
        id: "as-icons",
        label: t("menu.asIcons"),
        onSelect: () => setViewMode("icons"),
      },
      {
        kind: "item",
        id: "as-list",
        label: t("menu.asList"),
        onSelect: () => setViewMode("list"),
      },
    );
    return entries;
  };

  const canBack = historyIndex > 0;
  const canForward = historyIndex < history.length - 1;
  const count = node.children.length;
  const selectedId = [...selectedIds][0] ?? null;
  const selected = selectedId ? findNode(homeFs, selectedId) : null;

  const toggleSort = (key: "name" | "kind") => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
      return;
    }
    setSortKey(key);
    setSortDir("asc");
  };

  const pickFolder = (folderId: string) => {
    navigateTo(folderId);
    setPathMenuOpen(false);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-os-window text-sm text-brand-brown">
      {/* Toolbar — path aligns with content column under Favorites */}
      <div className="flex shrink-0 items-center border-b border-os-platinum-dark/25 bg-os-window py-3">
        <div className="flex w-[9.5rem] shrink-0 items-center gap-0.5 px-2">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              className="os-bevel flex h-7 w-8 items-center justify-center bg-os-platinum-light text-brand-brown disabled:opacity-40"
              aria-label={t("files.back")}
              disabled={!canBack}
              onClick={goBack}
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2.25} aria-hidden />
            </button>
            <button
              type="button"
              className="os-bevel flex h-7 w-8 items-center justify-center bg-os-platinum-light text-brand-brown disabled:opacity-40"
              aria-label={t("files.forward")}
              disabled={!canForward}
              onClick={goForward}
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2.25} aria-hidden />
            </button>
          </div>
          <button
            type="button"
            className="os-bevel ml-auto flex h-7 w-8 items-center justify-center bg-os-platinum-light text-brand-brown disabled:opacity-40"
            aria-label={t("files.home")}
            disabled={currentId === "home"}
            onClick={() => navigateTo("home")}
            title={t("files.home")}
          >
            <Home className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
          </button>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-1.5 pr-2">
          <div className="relative min-w-0 flex-1" ref={pathMenuRef}>
            <button
              type="button"
              className="os-bevel-inset flex w-full min-w-0 items-center gap-2 bg-brand-sand px-3 py-1 text-left text-xs font-medium"
              aria-haspopup="tree"
              aria-expanded={pathMenuOpen}
              aria-label={t("files.homeFolders")}
              onClick={() => setPathMenuOpen((o) => !o)}
            >
              <span className="min-w-0 flex-1 truncate">
                {folderLabel(node, t)}
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 shrink-0 opacity-70 transition-transform ${pathMenuOpen ? "rotate-180" : ""}`}
                strokeWidth={2.25}
                aria-hidden
              />
            </button>
            {pathMenuOpen && homeFs.kind === "folder" && (
              <div
                role="menu"
                className="os-bevel absolute left-0 right-0 top-full z-[40] mt-1 max-h-64 overflow-auto bg-os-platinum-light py-1 shadow-xl"
              >
                {homeFs.children
                  .filter((c): c is FolderNode => c.kind === "folder")
                  .map((folder) => (
                    <HomeFolderTree
                      key={folder.id}
                      folder={folder}
                      depth={0}
                      currentId={currentId}
                      onSelect={pickFolder}
                    />
                  ))}
              </div>
            )}
          </div>

          <div
            className={`os-view-toggle ${viewMode === "list" ? "is-list" : "is-icons"}`}
            role="group"
            aria-label={t("files.viewMode")}
          >
            <span className="os-view-toggle-thumb" aria-hidden />
            <button
              type="button"
              className={`os-view-toggle-btn ${viewMode === "icons" ? "is-active" : ""}`}
              aria-label={t("menu.asIcons")}
              aria-pressed={viewMode === "icons"}
              onClick={() => setViewMode("icons")}
              title={t("menu.asIcons")}
            >
              <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
            </button>
            <button
              type="button"
              className={`os-view-toggle-btn ${viewMode === "list" ? "is-active" : ""}`}
              aria-label={t("menu.asList")}
              aria-pressed={viewMode === "list"}
              onClick={() => setViewMode("list")}
              title={t("menu.asList")}
            >
              <List className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <aside className="flex w-[9.5rem] shrink-0 flex-col overflow-auto border-r border-os-platinum-dark/25 bg-os-window p-4">
          <p className="pb-2 text-[10px] font-bold tracking-wide text-brand-brown/70 uppercase">
            {t("files.favorites")}
          </p>
          <ul className="space-y-0.5">
            {SIDEBAR_IDS.map((id) => {
              const label = t(`files.sidebar.${id}`);
              const active = currentId === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`flex w-full items-center gap-1.5 rounded-xl px-1.5 py-1 text-left text-xs ${active ? "bg-os-title-blue-light text-brand-brown" : "hover:bg-brand-orange-light/60"}`}
                    onClick={() => navigateTo(id)}
                    onContextMenu={(e) =>
                      handleContextMenu(e, openContextMenu, [
                        {
                          kind: "item",
                          id: "open",
                          label: t("files.openQuoted", { name: label }),
                          onSelect: () => navigateTo(id),
                        },
                      ])
                    }
                  >
                    <FolderGlyph id={id} />
                    <span className="truncate">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Content */}
        <div
          ref={iconPaneRef}
          className="relative min-h-0 min-w-0 flex-1 overflow-auto bg-os-window"
          onContextMenu={(e) => {
            if ((e.target as HTMLElement).closest("[data-icon-grid-item],[data-files-item]"))
              return;
            setSelectedIds(new Set());
            handleContextMenu(e, openContextMenu, folderBackgroundMenu());
          }}
          role="presentation"
        >
          {node.children.length === 0 ? (
            <p className="p-4 text-xs text-brand-brown/70">{t("files.empty")}</p>
          ) : viewMode === "icons" ? (
            <div
              className="relative min-h-full w-full"
              style={{
                minHeight: Math.max(
                  FILES_GRID.originY +
                    Math.ceil(iconItems.length / 4) * FILES_GRID.cellH +
                    24,
                  200,
                ),
              }}
            >
              <IconGridSurface
                items={iconItems}
                onItemsChange={(next) => {
                  const map: Record<string, Point> = {};
                  for (const item of next) map[item.id] = item.pos;
                  setIconPositions(map);
                }}
                selected={selectedIds}
                onSelectedChange={setSelectedIds}
                grid={FILES_GRID}
                className="absolute inset-0"
                ringOffsetClassName="ring-offset-os-window"
                renderGlyph={(item) => {
                  const child = childrenById.get(item.id);
                  if (!child) return null;
                  return <FileGlyph node={child} large />;
                }}
                onActivate={(item) => {
                  const child = childrenById.get(item.id);
                  if (child) activate(child);
                }}
                onSurfaceContextMenu={(e) => {
                  handleContextMenu(e, openContextMenu, folderBackgroundMenu());
                }}
                onItemContextMenu={(e, item) => {
                  const child = childrenById.get(item.id);
                  if (child) handleContextMenu(e, openContextMenu, itemMenu(child));
                }}
              />
            </div>
          ) : (
            <table className="w-full border-collapse text-xs">
              <thead className="sticky top-0 bg-os-window">
                <tr className="text-left">
                  <th
                    className="px-2 py-1 font-semibold"
                    aria-sort={
                      sortKey === "name"
                        ? sortDir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                  >
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg px-1 py-0.5 hover:bg-brand-orange-light/50"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSort("name");
                      }}
                    >
                      {t("files.colName")}
                      {sortKey === "name" &&
                        (sortDir === "asc" ? (
                          <ChevronUp className="h-3 w-3 opacity-70" strokeWidth={2.5} aria-hidden />
                        ) : (
                          <ChevronDown className="h-3 w-3 opacity-70" strokeWidth={2.5} aria-hidden />
                        ))}
                    </button>
                  </th>
                  <th
                    className="w-28 px-2 py-1 font-semibold"
                    aria-sort={
                      sortKey === "kind"
                        ? sortDir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                  >
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg px-1 py-0.5 hover:bg-brand-orange-light/50"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSort("kind");
                      }}
                    >
                      {t("files.colKind")}
                      {sortKey === "kind" &&
                        (sortDir === "asc" ? (
                          <ChevronUp className="h-3 w-3 opacity-70" strokeWidth={2.5} aria-hidden />
                        ) : (
                          <ChevronDown className="h-3 w-3 opacity-70" strokeWidth={2.5} aria-hidden />
                        ))}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedChildren.map((child, i) => {
                  const isSel = selectedIds.has(child.id);
                  return (
                    <tr
                      key={child.id}
                      data-files-item={child.id}
                      className={`${isSel ? "bg-os-title-blue-light text-brand-brown" : i % 2 ? "bg-os-platinum-light/60" : ""} ${isSel ? "" : "hover:bg-brand-orange-light/60"}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedIds(new Set([child.id]));
                      }}
                      onContextMenu={(e) => {
                        setSelectedIds(new Set([child.id]));
                        handleContextMenu(e, openContextMenu, itemMenu(child));
                      }}
                      onDoubleClick={() => activate(child)}
                    >
                      <td className="px-2 py-0.5">
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 text-left focus:outline-none"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedIds(new Set([child.id]));
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            activate(child);
                          }}
                        >
                          <FileGlyph node={child} />
                          <span className="truncate">{entryLabel(child, t)}</span>
                        </button>
                      </td>
                      <td className="px-2 py-0.5 text-brand-brown/80">
                        {kindLabel(child, t)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Status bar */}
      <div className="flex shrink-0 items-center border-t border-os-platinum-dark/25 bg-os-window px-4 py-1 text-[11px] text-brand-brown/90">
        <span>
          {t(count === 1 ? "files.statusItem" : "files.statusItems", {
            count,
          })}
          {selected
            ? t("files.statusSelected", { name: entryLabel(selected, t) })
            : ""}
        </span>
      </div>
    </div>
  );
}

export function PhotosApp({ src, name }: { src: string; name: string }) {
  const { t } = useLocale();
  const { openContextMenu } = useContextMenu();
  return (
    <div
      className="flex h-full flex-col items-center justify-center gap-2"
      onContextMenu={(e) =>
        handleContextMenu(e, openContextMenu, [
          {
            kind: "item",
            id: "copy-name",
            label: t("files.copyName"),
            onSelect: () => {
              void navigator.clipboard?.writeText(name);
            },
          },
          {
            kind: "item",
            id: "open-tab",
            label: t("files.openInNewTab"),
            onSelect: () => window.open(src, "_blank", "noopener,noreferrer"),
          },
        ])
      }
    >
      <img src={src} alt={name} className="max-h-[85%] max-w-full object-contain" />
      <p className="text-sm text-brand-brown">{name}</p>
    </div>
  );
}

export function DocumentViewerApp({ src, name }: { src: string; name: string }) {
  const { t } = useLocale();
  const { openContextMenu } = useContextMenu();
  return (
    <div
      className="flex h-full flex-col"
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest("iframe")) return;
        handleContextMenu(e, openContextMenu, [
          {
            kind: "item",
            id: "copy-name",
            label: t("files.copyName"),
            onSelect: () => {
              void navigator.clipboard?.writeText(name);
            },
          },
          {
            kind: "item",
            id: "open-tab",
            label: t("files.openInNewTab"),
            onSelect: () => window.open(src, "_blank", "noopener,noreferrer"),
          },
        ]);
      }}
    >
      <p className="mb-1 text-sm text-brand-brown">{name}</p>
      <iframe
        title={name}
        src={src}
        className="min-h-0 flex-1 w-full border-0 bg-os-window"
      />
    </div>
  );
}
