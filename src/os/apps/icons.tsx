/** Shared dock / title-bar app glyphs */

import {
  FileText,
  Folder,
  Globe,
  Image as ImageIcon,
  Search,
  ShoppingBag,
  Terminal,
  type LucideIcon,
} from "lucide-react";

export function WanciOSIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden>
      <rect
        x="1.5"
        y="1.5"
        width="13"
        height="13"
        rx="3.5"
        fill="#f5a07a"
        stroke="#6b5558"
        strokeWidth="0.9"
      />
      <path
        d="M3.6 11.2 5.15 5.2h1.2L8 9.35 9.65 5.2h1.2L12.4 11.2h-1.3l-1.05-4.15L8.7 11.2H7.3L5.95 7.05 4.9 11.2H3.6z"
        fill="#fff8f3"
      />
    </svg>
  );
}

const APP_ICONS: Record<string, LucideIcon> = {
  files: Folder,
  store: ShoppingBag,
  terminal: Terminal,
  browser: Globe,
  search: Search,
  photos: ImageIcon,
  documents: FileText,
};

/** Distinct solid gradients for dock tiles */
const DOCK_TILE: Record<string, string> = {
  search: "linear-gradient(145deg, #ffd4c2 0%, #f5a07a 55%, #e8895c 100%)",
  files: "linear-gradient(145deg, #f0d78a 0%, #e8b84a 55%, #d4a017 100%)",
  store: "linear-gradient(145deg, #ffb08a 0%, #f58549 55%, #e06a2f 100%)",
  terminal: "linear-gradient(145deg, #6b7f78 0%, #4a5c56 55%, #2f3d38 100%)",
  browser: "linear-gradient(145deg, #a8c4e8 0%, #6b93c9 55%, #4a73b0 100%)",
  photos: "linear-gradient(145deg, #ffd4c2 0%, #f5a07a 100%)",
  documents: "linear-gradient(145deg, #e8e4f0 0%, #b8b0c4 100%)",
};

export function AppIcon({
  appId,
  className = "h-4 w-4",
}: {
  appId: string;
  className?: string;
}) {
  if (appId === "wancios" || appId === "about") {
    return <WanciOSIcon className={className} />;
  }

  const Icon = APP_ICONS[appId];
  if (!Icon) {
    return <span className="text-[10px] leading-none">•</span>;
  }

  return <Icon className={className} strokeWidth={1.75} aria-hidden />;
}

/** Gradient tile with outline glyph — dock + window title bars */
export function DockAppIcon({
  appId,
  className = "h-10 w-10",
}: {
  appId: string;
  className?: string;
}) {
  if (appId === "wancios" || appId === "about") {
    return <WanciOSIcon className={className} />;
  }

  const Icon = APP_ICONS[appId];
  const tile = DOCK_TILE[appId] ?? DOCK_TILE.files;
  if (!Icon) {
    return <span className="text-[10px] leading-none">•</span>;
  }

  return (
    <span
      className={`inline-flex items-center justify-center rounded-[22%] text-white shadow-sm ${className}`}
      style={{ backgroundImage: tile }}
      aria-hidden
    >
      <Icon
        className="h-[55%] w-[55%] fill-none stroke-white"
        strokeWidth={2.25}
      />
    </span>
  );
}
