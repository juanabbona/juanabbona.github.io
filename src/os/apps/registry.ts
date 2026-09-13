export const DOCK_APPS = [
  { appId: "search" as const, title: "Search", label: "Search" },
  { appId: "files" as const, title: "Files", label: "Files" },
  { appId: "store" as const, title: "Store", label: "Store" },
  { appId: "terminal" as const, title: "Terminal", label: "Terminal" },
  { appId: "browser" as const, title: "Browser", label: "Browser" },
];

export const STUB_COPY: Partial<Record<string, string>> = {
  store: "Garage sale coming soon. Catalog ships in a later wave.",
  photos: "Open an image from Files → Images.",
  documents: "Open your CV from Files → Documents.",
};
