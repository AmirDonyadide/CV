import { useEffect } from "react";
import { requestScrollRefresh } from "./scrollRefresh";

/**
 * Recalculates the page's scroll triggers when a section's height changes
 * after it was laid out: an illustration finished loading, or an example was
 * opened or closed in place. Every trigger further down the page moves by that
 * much, and ScrollTrigger only measures again on a resize of the window. The
 * measurement waits until the height has stopped changing.
 */
export function useScrollRefreshOnResize(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element || !("ResizeObserver" in window)) return;

    let height = element.offsetHeight;
    const observer = new ResizeObserver(() => {
      const next = element.offsetHeight;
      if (next === height) return;
      height = next;
      requestScrollRefresh();
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, [ref]);
}
