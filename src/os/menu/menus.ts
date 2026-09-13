import type { AppId } from "../wm/state";

export type MenuActionId =
  | "about"
  | "close-window"
  | "minimize-window"
  | "open-files"
  | "open-terminal"
  | "open-browser"
  | "open-store"
  | "open-search"
  | "files-view-icons"
  | "files-view-list"
  | "noop";

export type MenuItem = {
  id: string;
  label: string;
  action: MenuActionId;
  disabled?: boolean;
};

export type MenuDefinition = {
  id: string;
  label: string;
  items: MenuItem[];
};

export function appDisplayName(appId: AppId | null): string {
  if (!appId) return "Desktop";
  const names: Record<AppId, string> = {
    files: "File explorer",
    store: "Store",
    terminal: "Terminal",
    browser: "Browser",
    search: "Search",
    photos: "Photos",
    documents: "Documents",
    about: "About WanciOS",
  };
  return names[appId];
}

function appMenus(appId: AppId): MenuDefinition[] {
  switch (appId) {
    case "files":
      return [
        {
          id: "file",
          label: "File",
          items: [
            { id: "new-window", label: "New File Explorer Window", action: "open-files" },
            { id: "close", label: "Close Window", action: "close-window" },
          ],
        },
        {
          id: "edit",
          label: "Edit",
          items: [{ id: "copy", label: "Copy", action: "noop", disabled: true }],
        },
        {
          id: "view",
          label: "View",
          items: [
            { id: "as-icons", label: "as Icons", action: "files-view-icons" },
            { id: "as-list", label: "as List", action: "files-view-list" },
          ],
        },
        {
          id: "go",
          label: "Go",
          items: [{ id: "home", label: "Home", action: "open-files" }],
        },
      ];
    case "terminal":
      return [
        {
          id: "shell",
          label: "Shell",
          items: [
            { id: "new", label: "New Command…", action: "noop", disabled: true },
            { id: "close", label: "Close Window", action: "close-window" },
          ],
        },
        {
          id: "edit",
          label: "Edit",
          items: [
            {
              id: "clear",
              label: "Clear Scrollback",
              action: "noop",
              disabled: true,
            },
          ],
        },
        {
          id: "window",
          label: "Window",
          items: [
            { id: "minimize", label: "Minimize", action: "minimize-window" },
          ],
        },
      ];
    case "browser":
      return [
        {
          id: "file",
          label: "File",
          items: [{ id: "close", label: "Close Window", action: "close-window" }],
        },
        {
          id: "bookmarks",
          label: "Bookmarks",
          items: [
            { id: "show", label: "Show All Bookmarks", action: "open-browser" },
          ],
        },
      ];
    case "store":
      return [
        {
          id: "store-menu",
          label: "Store",
          items: [
            { id: "browse", label: "Browse Catalog", action: "open-store" },
            { id: "close", label: "Close Window", action: "close-window" },
          ],
        },
      ];
    case "photos":
    case "documents":
      return [
        {
          id: "file",
          label: "File",
          items: [{ id: "close", label: "Close Window", action: "close-window" }],
        },
        {
          id: "view",
          label: "View",
          items: [
            { id: "actual", label: "Actual Size", action: "noop", disabled: true },
          ],
        },
      ];
    case "about":
      return [
        {
          id: "file",
          label: "File",
          items: [{ id: "close", label: "Close", action: "close-window" }],
        },
      ];
    case "search":
      return [];
    default:
      return [];
  }
}

/** Active app name first (bold in the bar), then that app’s menus. Desktop: name only. */
export function menusForApp(appId: AppId | null): MenuDefinition[] {
  if (!appId) return [];

  const name = appDisplayName(appId);
  const appMenu: MenuDefinition = {
    id: "app",
    label: name,
    items: [
      {
        id: "about",
        label: `About ${name}`,
        action: "about",
      },
      { id: "search", label: "Search…", action: "open-search" },
      {
        id: "close",
        label: "Close Window",
        action: "close-window",
      },
    ],
  };
  return [appMenu, ...appMenus(appId)];
}
