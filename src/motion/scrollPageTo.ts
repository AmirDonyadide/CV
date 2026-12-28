let cancel: (() => void) | null = null;

/** Milliseconds between two wheel events after which the second belongs to a new gesture. */
const WHEEL_GAP = 150;
/** The last wheel event the page saw. A wheel or a trackpad goes on sending events for a while after the hand has let go. */
let lastWheel = { at: Number.NEGATIVE_INFINITY, direction: 0 };
const scrollsPage = (event: WheelEvent) => event.deltaY !== 0 && !event.ctrlKey;
if (typeof window !== "undefined") {
  window.addEventListener("wheel", (event) => {
    if (scrollsPage(event)) lastWheel = { at: event.timeStamp, direction: Math.sign(event.deltaY) };
  }, { passive: true });
}

/** Frames without movement after which a smooth scroll counts as stopped. */
const STILL_FRAMES = 8;
/** Pixels the page may fall back from its nearest approach before the scroll counts as taken over. */
const AWAY = 4;

/**
 * Scrolls the page to an offset. The page stops on a whole pixel at or just
 * past it, never short of it: an offset is often the start of a stretch of
 * scroll (a step, the next example), and the page has to arrive inside it.
 * A smooth scroll can be cut short by something other than the visitor (the
 * page being measured again while it runs), and would then leave the page
 * between two places. Such a scroll is taken up again. Any input from the
 * visitor ends it for good: they have taken over. A wheel does not by itself
 * stop a scroll the page has started (a browser may drop its notches until
 * that scroll has arrived), so the scroll is ended where it is and the next
 * notch moves the page. The last events of a gesture that was under way when
 * the scroll was asked for are not a takeover. A page that moves away from the offset again is also
 * left alone: whatever moves it has taken over.
 */
export function scrollPageTo(top: number, behavior: ScrollBehavior = "smooth") {
  cancel?.();
  const limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const target = Math.min(limit, Math.max(0, Math.ceil(top)));
  window.scrollTo({ top: target, behavior });
  if (behavior !== "smooth") return;

  let frame = 0;
  let last = window.scrollY;
  let nearest = Math.abs(last - target);
  let still = 0;
  let attempts = 0;
  const inputs = ["touchstart", "keydown", "pointerdown"] as const;
  const stop = () => {
    window.cancelAnimationFrame(frame);
    inputs.forEach((input) => window.removeEventListener(input, stop));
    window.removeEventListener("wheel", onWheel);
    if (cancel === stop) cancel = null;
  };
  // The gesture that was under way when this scroll was asked for, if there was one: its remaining
  // events come close together and never turn round. Anything else is the visitor taking over.
  let gesture = window.performance.now() - lastWheel.at < WHEEL_GAP ? lastWheel : null;
  function onWheel(event: WheelEvent) {
    // A wheel that pans sideways or zooms does not scroll the page.
    if (!scrollsPage(event)) return;
    if (gesture && event.timeStamp - gesture.at < WHEEL_GAP && Math.sign(event.deltaY) === gesture.direction) {
      gesture = { ...gesture, at: event.timeStamp };
      return;
    }
    stop();
    window.scrollTo({ top: window.scrollY, behavior: "auto" });
  }
  const check = () => {
    const y = window.scrollY;
    const left = Math.abs(y - target);
    // Arrived, or the page is being moved away from where this scroll was going. Something else
    // has taken it over (a link followed without a pointer or a key, as assistive technology does).
    if (left <= 2 || left > nearest + AWAY) {
      stop();
      return;
    }
    nearest = Math.min(nearest, left);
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
  window.addEventListener("wheel", onWheel, { passive: true });
  cancel = stop;
  frame = window.requestAnimationFrame(check);
}
