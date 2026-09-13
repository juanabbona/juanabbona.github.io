import { DOCK_APPS } from "../apps/registry";
import { homeFs, type FsNode } from "../fs/home";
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

export function runSearch(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];

  for (const app of DOCK_APPS) {
    if (app.label.toLowerCase().includes(q) || app.appId.includes(q)) {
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
    if (
      item.title.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    ) {
      hits.push({ kind: "store", slug: item.slug, title: item.title });
    }
  }

  return hits;
}
