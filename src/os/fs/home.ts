export type FsNode =
  | {
      kind: "folder";
      id: string;
      name: string;
      children: FsNode[];
    }
  | {
      kind: "file";
      id: string;
      name: string;
      mime: "image" | "document" | "text" | "other";
      src?: string;
      openWith?: "photos" | "documents" | "browser";
    };

/** Mac-like home folder tree. Assets under public/os/. */
export const homeFs: FsNode = {
  kind: "folder",
  id: "home",
  name: "juan",
  children: [
    {
      kind: "folder",
      id: "desktop",
      name: "Desktop",
      children: [],
    },
    {
      kind: "folder",
      id: "documents",
      name: "Documents",
      children: [
        {
          kind: "file",
          id: "cv",
          name: "CV.html",
          mime: "document",
          src: "/os/documents/cv.html",
          openWith: "documents",
        },
      ],
    },
    {
      kind: "folder",
      id: "downloads",
      name: "Downloads",
      children: [],
    },
    {
      kind: "folder",
      id: "images",
      name: "Images",
      children: [
        {
          kind: "file",
          id: "dog-1",
          name: "dog-1.svg",
          mime: "image",
          src: "/os/images/dog-1.svg",
          openWith: "photos",
        },
        {
          kind: "file",
          id: "dog-2",
          name: "dog-2.svg",
          mime: "image",
          src: "/os/images/dog-2.svg",
          openWith: "photos",
        },
      ],
    },
    { kind: "folder", id: "music", name: "Music", children: [] },
    { kind: "folder", id: "movies", name: "Movies", children: [] },
    { kind: "folder", id: "public", name: "Public", children: [] },
  ],
};

export function findNode(root: FsNode, id: string): FsNode | null {
  if (root.id === id) return root;
  if (root.kind !== "folder") return null;
  for (const child of root.children) {
    const hit = findNode(child, id);
    if (hit) return hit;
  }
  return null;
}

export function listHomeFolders(root: FsNode = homeFs): string[] {
  if (root.kind !== "folder") return [];
  return root.children.filter((c) => c.kind === "folder").map((c) => c.name);
}

export type OpenPayload =
  | { ok: true; openWith: "photos" | "documents" | "browser"; src: string; name: string }
  | { ok: false; reason: "not-found" | "folder" | "unsupported" };

export function resolveOpen(root: FsNode, id: string): OpenPayload {
  const node = findNode(root, id);
  if (!node) return { ok: false, reason: "not-found" };
  if (node.kind === "folder") return { ok: false, reason: "folder" };
  if (!node.openWith || !node.src) return { ok: false, reason: "unsupported" };
  return { ok: true, openWith: node.openWith, src: node.src, name: node.name };
}
