import { describe, expect, it } from "vitest";
import {
  buildInquireLinks,
  buildInquireMailto,
  buildInquireTelegram,
} from "./inquire";
import { getStoreItem } from "./items";

const item = getStoreItem("vintage-desk-lamp")!;

describe("store inquire", () => {
  it("builds a mailto that includes the item title", () => {
    const href = buildInquireMailto(item);
    expect(href.startsWith("mailto:hey@juanabbona.com?")).toBe(true);
    expect(href).toContain(encodeURIComponent(item.title));
  });

  it("returns null telegram when base is unset", () => {
    expect(buildInquireTelegram(item, "")).toBeNull();
    expect(buildInquireLinks(item).telegram).toBeNull();
  });

  it("includes title and slug when telegram is configured", () => {
    const href = buildInquireTelegram(item, "https://t.me/juanabbona");
    expect(href).toContain("https://t.me/juanabbona?");
    expect(href).toContain(encodeURIComponent(item.title));
    expect(href).toContain(encodeURIComponent(item.slug));
  });
});
