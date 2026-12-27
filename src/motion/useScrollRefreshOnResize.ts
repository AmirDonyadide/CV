import { useEffect } from "react";
import { ScrollTrigger } from "./loadGsap";

/**
 * Recalculates the page's scroll triggers when a section's height changes
 * after it was laid out: an illustration finished loading, or an example was
 * opened or closed in place. Every trigger further down the page moves by that
 * much, and ScrollTrigger only measures again on a resize of the window.
 */
export function useScrollRefreshOnResize(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element || !("ResizeObserver" in window)) return;

    let height = element.offsetHeight;
    let frame = 0;
    const observer = new ResizeObserver(() => {
      const next = element.offsetHeight;
      if (next === height) return;
      height = next;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [ref]);
}
