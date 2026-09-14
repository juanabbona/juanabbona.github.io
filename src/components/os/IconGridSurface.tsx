import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  DESKTOP_GRID,
  iconRect,
  normalizeRect,
  placeWithoutOverlap,
  rectsIntersect,
  type GridConfig,
  type Point,
  type Rect,
} from "../../os/desktop/grid";

export type IconGridEntry = {
  id: string;
  label: string;
  pos: Point;
};

type Props<T extends IconGridEntry> = {
  items: T[];
  onItemsChange: (items: T[]) => void;
  selected: Set<string>;
  onSelectedChange: (selected: Set<string>) => void;
  renderGlyph: (item: T, selected: boolean) => ReactNode;
  onActivate: (item: T) => void;
  onSurfaceContextMenu?: (e: React.MouseEvent) => void;
  onItemContextMenu?: (e: React.MouseEvent, item: T) => void;
  grid?: GridConfig;
  className?: string;
  ringOffsetClassName?: string;
};

export function IconGridSurface<T extends IconGridEntry>({
  items,
  onItemsChange,
  selected,
  onSelectedChange,
  renderGlyph,
  onActivate,
  onSurfaceContextMenu,
  onItemContextMenu,
  grid = DESKTOP_GRID,
  className = "absolute inset-0",
  ringOffsetClassName = "ring-offset-os-window",
}: Props<T>) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [marquee, setMarquee] = useState<Rect | null>(null);
  const dragRef = useRef<
    | { kind: "marquee"; start: Point }
    | {
        kind: "icons";
        pointerId: number;
        primaryId: string;
        start: Point;
        origins: Record<string, Point>;
        ids: string[];
        moved: boolean;
        additive: boolean;
      }
    | null
  >(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const clientToLocal = useCallback((clientX: number, clientY: number): Point => {
    const el = surfaceRef.current;
    if (!el) return { x: clientX, y: clientY };
    const r = el.getBoundingClientRect();
    return { x: clientX - r.left + el.scrollLeft, y: clientY - r.top + el.scrollTop };
  }, []);

  const onSurfacePointerDown = (e: ReactPointerEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("[data-icon-grid-item]")) return;
    onSelectedChange(new Set());
    const start = clientToLocal(e.clientX, e.clientY);
    dragRef.current = { kind: "marquee", start };
    setMarquee({ x: start.x, y: start.y, width: 0, height: 0 });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onIconPointerDown = (e: ReactPointerEvent, id: string) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    const start = clientToLocal(e.clientX, e.clientY);
    const additive = e.metaKey || e.ctrlKey || e.shiftKey;
    const nextSelected = new Set(selected);
    if (additive) {
      if (nextSelected.has(id)) nextSelected.delete(id);
      else nextSelected.add(id);
    } else if (!nextSelected.has(id)) {
      nextSelected.clear();
      nextSelected.add(id);
    }
    onSelectedChange(nextSelected);
    const ids = nextSelected.has(id) ? [...nextSelected] : [id];
    const origins: Record<string, Point> = {};
    for (const item of items) {
      if (ids.includes(item.id)) origins[item.id] = { ...item.pos };
    }
    dragRef.current = {
      kind: "icons",
      pointerId: e.pointerId,
      primaryId: id,
      start,
      origins,
      ids,
      moved: false,
      additive,
    };
    // Capture on the icon button so click/activate stay on this target.
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const cur = clientToLocal(e.clientX, e.clientY);
    if (drag.kind === "marquee") {
      const rect = normalizeRect(drag.start, cur);
      setMarquee(rect);
      onSelectedChange(
        new Set(
          items
            .filter((item) => rectsIntersect(iconRect(item.pos, grid), rect))
            .map((item) => item.id),
        ),
      );
      return;
    }
    const dx = cur.x - drag.start.x;
    const dy = cur.y - drag.start.y;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      drag.moved = true;
    }
    if (!drag.moved) return;
    onItemsChange(
      itemsRef.current.map((item) => {
        const origin = drag.origins[item.id];
        if (!origin) return item;
        return {
          ...item,
          pos: {
            x: Math.max(0, origin.x + dx),
            y: Math.max(0, origin.y + dy),
          },
        };
      }),
    );
  };

  const finishDrag = (e: ReactPointerEvent) => {
    const drag = dragRef.current;
    dragRef.current = null;
    setMarquee(null);
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    if (!drag) return;
    if (drag.kind === "marquee") return;
    if (drag.moved) {
      onItemsChange(placeWithoutOverlap(itemsRef.current, drag.ids, grid));
      return;
    }
    // Clean click (no drag). Surface pointer-capture used to swallow
    // button dblclick — open on click instead.
    if (drag.additive) return;
    const item = itemsRef.current.find((entry) => entry.id === drag.primaryId);
    if (item) onActivate(item);
  };

  return (
    <div
      ref={surfaceRef}
      className={className}
      onPointerDown={onSurfacePointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onContextMenu={(e) => {
        if ((e.target as HTMLElement).closest("[data-icon-grid-item]")) return;
        onSelectedChange(new Set());
        onSurfaceContextMenu?.(e);
      }}
      role="presentation"
    >
      {items.map((item) => {
        const isSelected = selected.has(item.id);
        return (
          <button
            key={item.id}
            type="button"
            data-icon-grid-item={item.id}
            className={`absolute flex flex-col items-center gap-1 text-center text-xs font-medium text-brand-brown focus:outline-none ${isSelected ? "z-[6]" : ""}`}
            style={{
              left: item.pos.x,
              top: item.pos.y,
              width: grid.iconW,
            }}
            onPointerDown={(e) => onIconPointerDown(e, item.id)}
            onPointerMove={onPointerMove}
            onPointerUp={finishDrag}
            onPointerCancel={finishDrag}
            onContextMenu={(e) => {
              onSelectedChange(new Set([item.id]));
              onItemContextMenu?.(e, item);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onActivate(item);
              }
            }}
            aria-label={item.label}
            aria-pressed={isSelected}
          >
            <span
              className={`relative inline-flex items-center justify-center overflow-visible ${
                isSelected
                  ? `ring-2 ring-brand-orange ring-offset-2 ${ringOffsetClassName}`
                  : ""
              }`}
            >
              {renderGlyph(item, isSelected)}
            </span>
            <span
              className={`max-w-full truncate rounded px-1 ${isSelected ? "bg-os-title-blue-light" : ""}`}
            >
              {item.label}
            </span>
          </button>
        );
      })}
      {marquee && marquee.width + marquee.height > 0 && (
        <div
          className="pointer-events-none absolute border border-brand-orange bg-brand-orange/20"
          style={{
            left: marquee.x,
            top: marquee.y,
            width: marquee.width,
            height: marquee.height,
          }}
        />
      )}
    </div>
  );
}
