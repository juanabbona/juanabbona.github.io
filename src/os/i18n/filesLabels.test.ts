import { describe, expect, it } from "vitest";
import { homeFs, type FsNode } from "../fs/home";
import { translate } from "./messages";

function folderLabel(node: FsNode, locale: "en" | "es"): string {
  const t = (key: string) => translate(locale, key);
  if (node.id === "home") return t("files.home");
  const sidebarKey = `files.sidebar.${node.id}`;
  const translated = t(sidebarKey);
  return translated === sidebarKey ? node.name : translated;
}

describe("files folder labels", () => {
  it("translates home children in Spanish", () => {
    expect(homeFs.kind).toBe("folder");
    if (homeFs.kind !== "folder") return;
    const byId = Object.fromEntries(
      homeFs.children.map((c) => [c.id, folderLabel(c, "es")]),
    );
    expect(byId.desktop).toBe("Escritorio");
    expect(byId.documents).toBe("Documentos");
    expect(byId.downloads).toBe("Descargas");
    expect(byId.images).toBe("Imágenes");
    expect(byId.movies).toBe("Películas");
    expect(byId.music).toBe("Música");
    expect(byId.public).toBe("Público");
  });
});
