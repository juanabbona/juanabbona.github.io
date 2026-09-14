export type StoreItemStatus = "available" | "sold";

export type StoreItem = {
  slug: string;
  title: string;
  price: string;
  description: string;
  images: string[];
  status: StoreItemStatus;
};

/**
 * Demo garage-sale catalog until real product photos land.
 * Single source for StoreApp and `/store` pages.
 */
export const STORE_CATALOG_IS_DEMO = true;

export const STORE_ITEMS: StoreItem[] = [
  {
    slug: "vintage-desk-lamp",
    title: "Vintage desk lamp",
    price: "UYU 1.200",
    description:
      "Warm brass desk lamp with adjustable arm. Works great; shade has light wear. Pickup in Montevideo.",
    images: [
      "/os/images/store-placeholder.svg",
      "/os/images/store-placeholder-2.svg",
    ],
    status: "available",
  },
  {
    slug: "mechanical-keyboard",
    title: "Mechanical keyboard",
    price: "UYU 2.800",
    description:
      "Tenkeyless board with tactile switches. Includes USB-C cable. Keys cleaned; a few shine from use.",
    images: [
      "/os/images/store-placeholder-2.svg",
      "/os/images/store-placeholder.svg",
    ],
    status: "available",
  },
  {
    slug: "film-camera",
    title: "35mm film camera",
    price: "UYU 3.500",
    description:
      "Manual SLR body + 50mm lens. Light seals replaced. No battery included. Sold as-is for enthusiasts.",
    images: ["/os/images/store-placeholder.svg"],
    status: "sold",
  },
  {
    slug: "monitor-arm",
    title: "Monitor arm",
    price: "UYU 900",
    description:
      "Single-arm VESA mount for 17–32″ screens. Clamp and grommet hardware included.",
    images: ["/os/images/store-placeholder-2.svg"],
    status: "available",
  },
];

export function getStoreItem(slug: string): StoreItem | undefined {
  return STORE_ITEMS.find((item) => item.slug === slug);
}

export function statusLabel(
  status: StoreItemStatus,
  locale: "en" | "es" = "en",
): string {
  if (locale === "es") {
    return status === "available" ? "Disponible" : "Vendido";
  }
  return status === "available" ? "Available" : "Sold";
}

export function localizedItemFields(
  item: StoreItem,
  t: (key: string) => string,
): Pick<StoreItem, "title" | "description"> {
  return {
    title: t(`store.item.${item.slug}.title`),
    description: t(`store.item.${item.slug}.description`),
  };
}

export function listStoreSlugs(): string[] {
  return STORE_ITEMS.map((item) => item.slug);
}

export function listAvailableItems(): StoreItem[] {
  return STORE_ITEMS.filter((item) => item.status === "available");
}

export function listSoldItems(): StoreItem[] {
  return STORE_ITEMS.filter((item) => item.status === "sold");
}
