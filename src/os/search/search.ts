import { DOCK_APPS } from "../apps/registry";
import { homeFs, type FsNode } from "../fs/home";
import { dockApps } from "../i18n/apps";
import { translate } from "../i18n/messages";
import type { Locale, TranslateFn } from "../i18n/types";
import { STORE_ITEMS } from "../store/items";
import type { AppId } from "../wm/state";

export type SearchHit =
  | { kind: "app"; appId: AppId; title: string }
  | { kind: "file"; id: string; name: string; openWith?: string }
  | { kind: "store"; slug: string; title: string };

function walkFiles(node: FsNode, acc: FsNode[] = []): FsNode[] {
  if (node.kind === "file") {
    acc.push(node);
    return acc;
  }
  for (const child of node.children) walkFiles(child, acc);
  return acc;
}

function asTranslate(localeOrT?: Locale | TranslateFn): TranslateFn {
  if (typeof localeOrT === "function") return localeOrT;
  const locale = localeOrT ?? "en";
  return (key, values) => translate(locale, key, values);
}

export function runSearch(
  query: string,
  localeOrT?: Locale | TranslateFn,
): SearchHit[] {
  const t = asTranslate(localeOrT);
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];
  const apps = dockApps(t);

  for (const app of apps) {
    const en = DOCK_APPS.find((a) => a.appId === app.appId);
    if (
      app.label.toLowerCase().includes(q) ||
      app.appId.includes(q) ||
      en?.label.toLowerCase().includes(q)
    ) {
      hits.push({ kind: "app", appId: app.appId, title: app.title });
    }
  }

  for (const file of walkFiles(homeFs)) {
    if (file.kind === "file" && file.name.toLowerCase().includes(q)) {
      hits.push({
        kind: "file",
        id: file.id,
        name: file.name,
        openWith: file.openWith,
      });
    }
  }

  for (const item of STORE_ITEMS) {
    const title = t(`store.item.${item.slug}.title`);
    const description = t(`store.item.${item.slug}.description`);
    if (
      title.toLowerCase().includes(q) ||
      item.title.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q) ||
      description.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    ) {
      hits.push({ kind: "store", slug: item.slug, title });
    }
  }

  return hits;
}
