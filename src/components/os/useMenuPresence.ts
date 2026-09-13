import { useEffect, useState } from "react";

/**
 * Keep a menu mounted through its exit animation.
 * `shown` flips true one frame after mount so CSS enter transitions run.
 */
export function useMenuPresence(open: boolean, durationMs = 170) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(open);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        setMounted(open);
        setShown(open);
        return;
      }
    }

    if (open) {
      setMounted(true);
      setShown(false);
      const id = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => setShown(true));
      });
      return () => window.cancelAnimationFrame(id);
    }

    setShown(false);
    const t = window.setTimeout(() => setMounted(false), durationMs);
    return () => window.clearTimeout(t);
  }, [open, durationMs]);

  return { mounted, shown };
}
