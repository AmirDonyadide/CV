let cancel: (() => void) | null = null;

/** Frames without movement after which a smooth scroll counts as stopped. */
const STILL_FRAMES = 8;

/**
 * Scrolls the page to an offset. The page stops on a whole pixel at or just
 * past it, never short of it: an offset is often the start of a stretch of
 * scroll (a step, the next example), and the page has to arrive inside it.
 * A smooth scroll can be cut short by something other than the visitor (the
 * page being measured again while it runs), and would then leave the page
 * between two places. Such a scroll is taken up again. Any input from the
 * visitor ends it for good: they have taken over.
 */
export function scrollPageTo(top: number, behavior: ScrollBehavior = "smooth") {
  cancel?.();
  const limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const target = Math.min(limit, Math.max(0, Math.ceil(top)));
  window.scrollTo({ top: target, behavior });
  if (behavior !== "smooth") return;

  let frame = 0;
  let last = window.scrollY;
  let still = 0;
  let attempts = 0;
  const inputs = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  const stop = () => {
    window.cancelAnimationFrame(frame);
    inputs.forEach((input) => window.removeEventListener(input, stop));
    if (cancel === stop) cancel = null;
  };
  const check = () => {
    const y = window.scrollY;
    if (Math.abs(y - target) <= 2) {
      stop();
      return;
    }
    still = y === last ? still + 1 : 0;
    last = y;
    if (still >= STILL_FRAMES) {
      attempts += 1;
      if (attempts > 3) {
        stop();
        return;
      }
      still = 0;
      window.scrollTo({ top: target, behavior: "smooth" });
    }
    frame = window.requestAnimationFrame(check);
  };
  inputs.forEach((input) => window.addEventListener(input, stop, { passive: true }));
  cancel = stop;
  frame = window.requestAnimationFrame(check);
}
