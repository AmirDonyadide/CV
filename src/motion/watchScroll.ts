/** Told whether the layout may have changed (the window or the page changed size), or the page only scrolled. */
type Watcher = (layoutChanged: boolean) => void;

const watchers = new Set<Watcher>();
let unlisten: (() => void) | null = null;

function listen(): () => void {
  const onScroll = () => watchers.forEach((watcher) => watcher(false));
  const onLayout = () => watchers.forEach((watcher) => watcher(true));
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onLayout);
  // The page grows or shrinks without a scroll: its text is set in another language, an example opens above.
  const observer = "ResizeObserver" in window ? new ResizeObserver(onLayout) : null;
  observer?.observe(document.body);

  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onLayout);
    observer?.disconnect();
  };
}

/**
 * Calls `update` whenever the place of things in the window may have changed:
 * the page scrolled, the window changed size, or the page changed length. The
 * caller reads the layout then, so what it shows follows the page as it is
 * now: nothing is measured ahead and nothing can go stale. One set of
 * listeners serves every caller. Returns a function that stops the calls.
 */
export function watchScroll(update: Watcher): () => void {
  watchers.add(update);
  unlisten ??= listen();

  return () => {
    watchers.delete(update);
    if (watchers.size > 0) return;
    unlisten?.();
    unlisten = null;
  };
}
