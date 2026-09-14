import type { TranslateFn } from "../i18n/types";
import type { AppId } from "../wm/state";

export type MenuActionId =
  | "about"
  | "about-wancios"
  | "shut-down"
  | "reboot"
  | "close-window"
  | "minimize-window"
  | "hide-app"
  | "hide-others"
  | "show-all"
  | "quit-app"
  | "open-files"
  | "open-terminal"
  | "open-browser"
  | "open-store"
  | "open-search"
  | "files-view-icons"
  | "files-view-list"
  | "noop";

export type MenuItem =
  | {
      kind?: "item";
      id: string;
      label: string;
      action: MenuActionId;
      disabled?: boolean;
    }
  | { kind: "separator"; id: string };

export type MenuDefinition = {
  id: string;
  label: string;
  items: MenuItem[];
};

export function appDisplayName(appId: AppId | null, t: TranslateFn): string {
  if (!appId) return t("app.desktop");
  const keys: Record<AppId, string> = {
    files: "app.filesExplorer",
    store: "app.store",
    terminal: "app.terminal",
    browser: "app.browser",
    search: "app.search",
    photos: "app.photos",
    documents: "app.documents",
    about: "app.about",
  };
  return t(keys[appId]);
}

function appMenu(name: string, t: TranslateFn): MenuDefinition {
  return {
    id: "app",
    label: name,
    items: [
      {
        id: "about",
        label: t("menu.aboutApp", { name }),
        action: "about",
      },
      { kind: "separator", id: "sep-app-1" },
      {
        id: "hide-app",
        label: t("menu.hideApp", { name }),
        action: "hide-app",
      },
      {
        id: "hide-others",
        label: t("menu.hideOthers"),
        action: "hide-others",
      },
      {
        id: "show-all",
        label: t("menu.showAll"),
        action: "show-all",
      },
      { kind: "separator", id: "sep-app-2" },
      {
        id: "quit-app",
        label: t("menu.quitApp", { name }),
        action: "quit-app",
      },
    ],
  };
}

function fileMenu(appId: AppId, t: TranslateFn): MenuDefinition {
  const items: MenuItem[] = [];

  switch (appId) {
    case "files":
      items.push({
        id: "new-window",
        label: t("menu.newFilesWindow"),
        action: "open-files",
      });
      break;
    case "store":
      items.push({
        id: "browse",
        label: t("menu.browseCatalog"),
        action: "open-store",
      });
      break;
    case "browser":
      items.push({
        id: "search",
        label: t("menu.search"),
        action: "open-search",
      });
      break;
    case "terminal":
      items.push({
        id: "new",
        label: t("menu.newCommand"),
        action: "noop",
        disabled: true,
      });
      break;
    default:
      items.push({
        id: "search",
        label: t("menu.search"),
        action: "open-search",
      });
      break;
  }

  items.push(
    { kind: "separator", id: "sep-file" },
    {
      id: "close",
      label: t("menu.closeWindow"),
      action: "close-window",
    },
  );

  return { id: "file", label: t("menu.file"), items };
}

function viewMenu(appId: AppId, t: TranslateFn): MenuDefinition {
  const items: MenuItem[] =
    appId === "files"
      ? [
          {
            id: "as-icons",
            label: t("menu.asIcons"),
            action: "files-view-icons",
          },
          {
            id: "as-list",
            label: t("menu.asList"),
            action: "files-view-list",
          },
        ]
      : [
          {
            id: "actual",
            label: t("menu.actualSize"),
            action: "noop",
            disabled: true,
          },
        ];

  return { id: "view", label: t("menu.view"), items };
}

function windowMenu(t: TranslateFn): MenuDefinition {
  return {
    id: "window",
    label: t("menu.window"),
    items: [
      {
        id: "minimize",
        label: t("menu.minimize"),
        action: "minimize-window",
      },
      {
        id: "show-all-windows",
        label: t("menu.showAll"),
        action: "show-all",
      },
    ],
  };
}

/** App-specific menus after the standard App / File / View / Window set. */
function extraMenus(appId: AppId, t: TranslateFn): MenuDefinition[] {
  switch (appId) {
    case "files":
      return [
        {
          id: "edit",
          label: t("menu.edit"),
          items: [
            {
              id: "copy",
              label: t("menu.copy"),
              action: "noop",
              disabled: true,
            },
          ],
        },
        {
          id: "go",
          label: t("menu.go"),
          items: [{ id: "home", label: t("menu.home"), action: "open-files" }],
        },
      ];
    case "terminal":
      return [
        {
          id: "shell",
          label: t("menu.shell"),
          items: [
            {
              id: "clear",
              label: t("menu.clearScrollback"),
              action: "noop",
              disabled: true,
            },
          ],
        },
        {
          id: "edit",
          label: t("menu.edit"),
          items: [
            {
              id: "copy",
              label: t("menu.copy"),
              action: "noop",
              disabled: true,
            },
          ],
        },
      ];
    case "browser":
      return [
        {
          id: "bookmarks",
          label: t("menu.bookmarks"),
          items: [
            {
              id: "show",
              label: t("menu.showBookmarks"),
              action: "open-browser",
            },
          ],
        },
      ];
    default:
      return [];
  }
}

/**
 * Standard Mac-style bar: App name → File → View → Window → extras.
 * Desktop (no focused app): no menus.
 */
export function menusForApp(
  appId: AppId | null,
  t: TranslateFn,
): MenuDefinition[] {
  if (!appId) return [];

  const name = appDisplayName(appId, t);
  return [
    appMenu(name, t),
    fileMenu(appId, t),
    viewMenu(appId, t),
    windowMenu(t),
    ...extraMenus(appId, t),
  ];
}
