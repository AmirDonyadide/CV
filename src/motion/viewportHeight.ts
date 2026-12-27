let probe: HTMLElement | null = null;

/**
 * The small viewport height in pixels: the window with the browser's bars
 * shown. Unlike `innerHeight` it does not change while a phone hides its
 * address bar, so a layout decided from it does not flip in mid-scroll.
 */
export function smallViewportHeight(): number {
  if (!probe) {
    probe = document.createElement("div");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
    document.body.append(probe);
  }
  return probe.offsetHeight || window.innerHeight;
}
