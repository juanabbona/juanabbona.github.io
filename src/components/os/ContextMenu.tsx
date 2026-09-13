import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import {
  clampMenuPosition,
  type ContextMenuEntry,
  type ContextMenuState,
} from "../../os/context/types";
import {
  GlassMenuItem,
  GlassMenuPanel,
  GlassMenuSeparator,
} from "./GlassMenu";
import { useMenuPresence } from "./useMenuPresence";

type OpenArgs = {
  clientX: number;
  clientY: number;
  entries: ContextMenuEntry[];
};

type Ctx = {
  openContextMenu: (args: OpenArgs) => void;
  closeContextMenu: () => void;
};

const ContextMenuCtx = createContext<Ctx | null>(null);

export function useContextMenu(): Ctx {
  const ctx = useContext(ContextMenuCtx);
  if (!ctx) {
    throw new Error("useContextMenu must be used within ContextMenuProvider");
  }
  return ctx;
}

/** Optional: surfaces outside provider can no-op safely during tests. */
export function useContextMenuOptional(): Ctx | null {
  return useContext(ContextMenuCtx);
}

export function ContextMenuProvider({ children }: { children: ReactNode }) {
  const [menu, setMenu] = useState<ContextMenuState | null>(null);
  const [open, setOpen] = useState(false);

  const closeContextMenu = useCallback(() => {
    setOpen(false);
  }, []);

  const openContextMenu = useCallback((args: OpenArgs) => {
    if (args.entries.length === 0) return;
    setMenu({
      x: args.clientX,
      y: args.clientY,
      entries: args.entries,
    });
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeContextMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, closeContextMenu]);

  const presence = useMenuPresence(open && menu != null);

  useEffect(() => {
    if (!presence.mounted) setMenu(null);
  }, [presence.mounted]);

  return (
    <ContextMenuCtx.Provider value={{ openContextMenu, closeContextMenu }}>
      {children}
      {menu && presence.mounted && (
        <ContextMenuPopover
          menu={menu}
          shown={presence.shown}
          onClose={closeContextMenu}
          onSelect={(entry) => {
            if (entry.kind !== "item" || entry.disabled) return;
            closeContextMenu();
            entry.onSelect();
          }}
        />
      )}
    </ContextMenuCtx.Provider>
  );
}

function ContextMenuPopover({
  menu,
  shown,
  onClose,
  onSelect,
}: {
  menu: ContextMenuState;
  shown: boolean;
  onClose: () => void;
  onSelect: (entry: ContextMenuEntry) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const [pos, setPos] = useState({ x: menu.x, y: menu.y });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos(
      clampMenuPosition(
        menu.x,
        menu.y,
        rect.width,
        rect.height,
        window.innerWidth,
        window.innerHeight,
      ),
    );
  }, [menu.x, menu.y, menu.entries]);

  useEffect(() => {
    if (!shown) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    document.addEventListener("mousedown", onDown, true);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      document.removeEventListener("mousedown", onDown, true);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [onClose, shown]);

  return (
    <div
      className="fixed inset-0 z-[10060]"
      role="presentation"
      onContextMenu={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <GlassMenuPanel
        ref={ref}
        id={labelId}
        role="menu"
        aria-label="Context menu"
        animated
        open={shown}
        origin="pointer"
        className="absolute min-w-[12.5rem] text-xs"
        style={{ left: pos.x, top: pos.y }}
      >
        {menu.entries.map((entry) =>
          entry.kind === "separator" ? (
            <GlassMenuSeparator key={entry.id} id={entry.id} />
          ) : (
            <GlassMenuItem
              key={entry.id}
              id={entry.id}
              label={entry.label}
              disabled={entry.disabled}
              onClick={() => onSelect(entry)}
            />
          ),
        )}
      </GlassMenuPanel>
    </div>
  );
}

/** Helper for surfaces: prevent native menu and open ours. */
export function handleContextMenu(
  e: ReactMouseEvent,
  open: Ctx["openContextMenu"],
  entries: ContextMenuEntry[],
) {
  e.preventDefault();
  e.stopPropagation();
  open({ clientX: e.clientX, clientY: e.clientY, entries });
}
