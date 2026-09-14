import {
  Bookmark,
  CircleHelp,
  Clipboard,
  Copy,
  Eraser,
  ExternalLink,
  Folder,
  FolderOpen,
  Globe,
  Home,
  Info,
  LayoutGrid,
  Link2,
  List,
  Maximize2,
  Minus,
  Power,
  RefreshCw,
  Search,
  ShoppingBag,
  Sparkles,
  Square,
  Terminal,
  X,
  type LucideIcon,
} from "lucide-react";
import type { MenuActionId } from "./menus";

const BY_ACTION: Partial<Record<MenuActionId, LucideIcon>> = {
  about: Info,
  "about-wancios": Info,
  "shut-down": Power,
  reboot: RefreshCw,
  "close-window": X,
  "minimize-window": Minus,
  "hide-app": Minus,
  "hide-others": Minus,
  "show-all": Maximize2,
  "quit-app": X,
  "open-files": Folder,
  "open-terminal": Terminal,
  "open-browser": Globe,
  "open-store": ShoppingBag,
  "open-search": Search,
  "files-view-icons": LayoutGrid,
  "files-view-list": List,
  noop: Square,
};

const BY_ID: Record<string, LucideIcon> = {
  about: Info,
  "about-wancios": Info,
  "shut-down": Power,
  reboot: RefreshCw,
  close: X,
  minimize: Minus,
  "hide-app": Minus,
  "hide-others": Minus,
  "show-all": Maximize2,
  "show-all-windows": Maximize2,
  "quit-app": X,
  maximize: Maximize2,
  zoom: Maximize2,
  restore: Copy,
  open: FolderOpen,
  "open-again": Folder,
  files: Folder,
  "new-window": Folder,
  home: Home,
  "go-home": Home,
  search: Search,
  spotlight: Search,
  terminal: Terminal,
  browser: Globe,
  store: ShoppingBag,
  "as-icons": LayoutGrid,
  "as-list": List,
  icons: LayoutGrid,
  list: List,
  copy: Clipboard,
  "copy-name": Clipboard,
  "copy-path": Clipboard,
  "copy-link": Link2,
  "copy-url": Link2,
  link: Link2,
  cleanup: Sparkles,
  "clean-up": Sparkles,
  help: CircleHelp,
  clear: Eraser,
  bookmarks: Bookmark,
  show: Bookmark,
  browse: ShoppingBag,
  actual: Maximize2,
  new: Terminal,
  external: ExternalLink,
  "open-external": ExternalLink,
};

/** Resolve a Lucide icon for a menu / context row. */
export function resolveMenuIcon(
  id: string,
  action?: MenuActionId | string,
): LucideIcon {
  if (action && action in BY_ACTION) {
    return BY_ACTION[action as MenuActionId]!;
  }
  const lower = id.toLowerCase();
  if (BY_ID[lower]) return BY_ID[lower];
  if (lower.includes("close")) return X;
  if (lower.includes("minimiz")) return Minus;
  if (lower.includes("maximiz") || lower.includes("zoom")) return Maximize2;
  if (lower.includes("restore")) return Copy;
  if (lower.includes("search")) return Search;
  if (lower.includes("folder") || lower.includes("files")) return Folder;
  if (lower.includes("terminal")) return Terminal;
  if (lower.includes("browser")) return Globe;
  if (lower.includes("store")) return ShoppingBag;
  if (lower.includes("icon")) return LayoutGrid;
  if (lower.includes("list")) return List;
  if (lower.includes("copy")) return Clipboard;
  if (lower.includes("link") || lower.includes("url")) return Link2;
  if (lower.includes("open")) return FolderOpen;
  if (lower.includes("home")) return Home;
  if (lower.includes("clean")) return Sparkles;
  if (lower.includes("help")) return CircleHelp;
  if (lower.includes("clear")) return Eraser;
  if (lower.includes("about")) return Info;
  return Square;
}
