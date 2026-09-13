import { animate } from "@motionone/dom";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function dockAnchorRect(): DOMRect {
  const dock = document.querySelector<HTMLElement>('[aria-label="Dock"]');
  if (dock) return dock.getBoundingClientRect();
  const w = window.innerWidth;
  const h = window.innerHeight;
  return new DOMRect(w / 2 - 40, h - 64, 80, 48);
}

type Bounds = { x: number; y: number; width: number; height: number };

/** Genie-ish shrink toward the dock. */
export async function animateMinimize(
  el: HTMLElement,
  from: Bounds,
): Promise<void> {
  if (prefersReducedMotion()) return;
  const dock = dockAnchorRect();
  const targetX = dock.left + dock.width / 2 - from.width / 2;
  const targetY = dock.top + dock.height / 2 - from.height / 2;
  await animate(
    el,
    {
      left: [`${from.x}px`, `${targetX}px`],
      top: [`${from.y}px`, `${targetY}px`],
      scale: [1, 0.12],
      opacity: [1, 0],
    },
    { duration: 0.32, easing: [0.4, 0, 0.6, 1] },
  ).finished;
}

/** Expand from the dock back to window bounds. */
export async function animateRestore(
  el: HTMLElement,
  to: Bounds,
): Promise<void> {
  if (prefersReducedMotion()) {
    el.style.left = `${to.x}px`;
    el.style.top = `${to.y}px`;
    el.style.width = `${to.width}px`;
    el.style.height = `${to.height}px`;
    el.style.opacity = "1";
    el.style.transform = "";
    return;
  }
  const dock = dockAnchorRect();
  const fromX = dock.left + dock.width / 2 - to.width / 2;
  const fromY = dock.top + dock.height / 2 - to.height / 2;
  el.style.left = `${fromX}px`;
  el.style.top = `${fromY}px`;
  el.style.width = `${to.width}px`;
  el.style.height = `${to.height}px`;
  el.style.opacity = "0";
  el.style.transform = "scale(0.12)";
  await animate(
    el,
    {
      left: [`${fromX}px`, `${to.x}px`],
      top: [`${fromY}px`, `${to.y}px`],
      scale: [0.12, 1],
      opacity: [0, 1],
    },
    { duration: 0.34, easing: [0.2, 0.8, 0.2, 1] },
  ).finished;
  el.style.transform = "";
  el.style.opacity = "";
}
