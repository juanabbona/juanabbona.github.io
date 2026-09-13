import { describe, expect, it } from "vitest";
import {
  getStoreItem,
  listAvailableItems,
  listSoldItems,
  listStoreSlugs,
  statusLabel,
  STORE_CATALOG_IS_DEMO,
  STORE_ITEMS,
} from "./items";

describe("store items", () => {
  it("exposes available and sold statuses with distinct labels", () => {
    expect(STORE_ITEMS.some((i) => i.status === "available")).toBe(true);
    expect(STORE_ITEMS.some((i) => i.status === "sold")).toBe(true);
    expect(statusLabel("available")).toBe("Available");
    expect(statusLabel("sold")).toBe("Sold");
  });

  it("resolves items by slug", () => {
    const item = getStoreItem("film-camera");
    expect(item?.title).toBe("35mm film camera");
    expect(getStoreItem("missing")).toBeUndefined();
  });

  it("lists every catalog slug", () => {
    expect(listStoreSlugs()).toEqual(STORE_ITEMS.map((i) => i.slug));
  });

  it("splits available and sold lists", () => {
    expect(listAvailableItems().every((i) => i.status === "available")).toBe(
      true,
    );
    expect(listSoldItems().every((i) => i.status === "sold")).toBe(true);
  });

  it("marks the catalog as demo until real photos land", () => {
    expect(STORE_CATALOG_IS_DEMO).toBe(true);
  });
});
