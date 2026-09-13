export type ContextMenuEntry =
  | {
      kind: "item";
      id: string;
      label: string;
      disabled?: boolean;
      onSelect: () => void;
    }
  | { kind: "separator"; id: string };

export type ContextMenuState = {
  x: number;
  y: number;
  entries: ContextMenuEntry[];
};

export function clampMenuPosition(
  x: number,
  y: number,
  menuWidth: number,
  menuHeight: number,
  viewportW: number,
  viewportH: number,
  pad = 8,
): { x: number; y: number } {
  return {
    x: Math.min(Math.max(pad, x), Math.max(pad, viewportW - menuWidth - pad)),
    y: Math.min(Math.max(pad, y), Math.max(pad, viewportH - menuHeight - pad)),
  };
}
