import {
  forwardRef,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { LucideIcon } from "lucide-react";
import { glassMenuInk, type GlassInk } from "../../os/theme/contrast";
import { resolveMenuIcon } from "../../os/menu/icons";
import type { MenuActionId } from "../../os/menu/menus";

export function useGlassMenuInk(): GlassInk {
  return useMemo(() => glassMenuInk(), []);
}

type PanelProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  role?: string;
  id?: string;
  "aria-label"?: string;
  /** When set, panel uses enter/exit animation classes driven by `open`. */
  animated?: boolean;
  open?: boolean;
  /** Context menus grow from the pointer; menubar menus from the top edge. */
  origin?: "top" | "pointer";
};

/** Frosted panel matching the dock glass, with contrast-aware ink. */
export const GlassMenuPanel = forwardRef<HTMLDivElement, PanelProps>(
  function GlassMenuPanel(
    {
      children,
      className = "",
      style,
      animated = false,
      open = true,
      origin = "top",
      ...rest
    },
    ref,
  ) {
    const ink = useGlassMenuInk();
    const animClass = animated
      ? `os-glass-menu-animated os-origin-${origin} ${open ? "is-open" : "is-closed"}`
      : "";
    return (
      <div
        ref={ref}
        className={`os-glass-menu ${animClass} ${className}`.trim()}
        style={
          {
            color: ink.fg,
            "--os-glass-fg": ink.fg,
            "--os-glass-muted": ink.muted,
            "--os-glass-hover": ink.hover,
            "--os-glass-separator": ink.separator,
            ...style,
          } as CSSProperties
        }
        {...rest}
      >
        {children}
      </div>
    );
  },
);

type ItemProps = {
  id: string;
  label: string;
  action?: MenuActionId | string;
  icon?: LucideIcon;
  disabled?: boolean;
  onClick?: () => void;
};

export function GlassMenuItem({
  id,
  label,
  action,
  icon,
  disabled,
  onClick,
}: ItemProps) {
  const Icon = icon ?? resolveMenuIcon(id, action);
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      className="os-glass-menu-item"
      onClick={onClick}
    >
      <Icon className="os-glass-menu-icon" strokeWidth={1.75} aria-hidden />
      <span className="min-w-0 flex-1 truncate text-left">{label}</span>
    </button>
  );
}

export function GlassMenuSeparator({ id }: { id: string }) {
  return <div role="separator" data-id={id} className="os-glass-menu-separator" />;
}
