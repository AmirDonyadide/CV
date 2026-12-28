import { useEffect, useRef } from "react";

interface UseExampleFocusOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
  /** Names the layout the examples are shown in. Where it changes, an example is taken from one place and put in another. */
  layout: string;
  /** Set where scroll picks the example beside the list: tells which project's example is shown, and shows another at once. */
  rail: { shown: () => number; show: (index: number) => void } | null;
  /** Called when the focus has been put back into an example after a change of layout. */
  onRestored: () => void;
}

/** Milliseconds an example may take to stand in its new place before the focus stays on its card. */
const RESTORE_TIMEOUT = 1200;
const indexIn = (element: Element) => Array.from(element.parentElement?.children ?? []).indexOf(element);

/**
 * Keeps the keyboard's place among the project examples in two cases the
 * browser does not cover. When the layout changes, the example is taken off
 * the page with the control that has the focus: the focus goes to the same
 * control in the new place, or to the project's card. And a card that is
 * reached backwards may already stand in the window, so the page does not
 * move and the rail would go on showing the example of the card below: the
 * page is then moved to the card that has the focus.
 */
export function useExampleFocus({ sectionRef, layout, rail, onRestored }: UseExampleFocusOptions) {
  const latest = useRef({ rail, onRestored });
  useEffect(() => {
    latest.current = { rail, onRestored };
  });
  /** The example the focus is in, and which of its step buttons has it (-1: the example as a whole). */
  const place = useRef<{ id: string; step: number } | null>(null);

  useEffect(() => {
    let frame = 0;
    // True from a press of the Tab key until the focus has moved. The browser reports the focus anew when
    // the visitor comes back to the window: the page may be somewhere else by then, and has to stay there.
    let tabbed = false;
    const onKeyDown = (event: KeyboardEvent) => {
      tabbed = event.key === "Tab" && !event.ctrlKey && !event.metaKey;
    };
    const onBlur = () => {
      tabbed = false;
    };
    const onFocusIn = (event: FocusEvent) => {
      const byTab = tabbed;
      tabbed = false;
      window.cancelAnimationFrame(frame);
      place.current = null;
      const section = sectionRef.current;
      const target = event.target;
      if (!section || !(target instanceof HTMLElement) || !section.contains(target)) return;

      const item = target.closest<HTMLElement>("[data-example-track]");
      if (item && target.closest("[data-example-row]")) {
        if (!byTab || !latest.current.rail) return;
        const index = indexIn(item);
        // The browser scrolls for the focus first, and the rail follows that scroll on the next frame.
        frame = window.requestAnimationFrame(() => {
          frame = window.requestAnimationFrame(() => {
            const now = latest.current.rail;
            if (now && document.activeElement === target && now.shown() !== index) now.show(index);
          });
        });
        return;
      }
      const inRail = target.closest<HTMLElement>("[data-rail-panel]") ?? target.querySelector<HTMLElement>("[data-rail-panel]:not([data-leaving])");
      const id = inRail?.dataset.railPanel ?? item?.dataset.exampleTrack;
      const step = target.closest("[data-scene-meter] > li");
      if (id) place.current = { id, step: step ? indexIn(step) : -1 };
    };
    // A press takes the focus with it. If it lands on a control, that control is noted right after,
    // unless it had the focus already: then nothing changes.
    const onPointerDown = (event: PointerEvent) => {
      tabbed = false;
      const focused = document.activeElement;
      if (focused !== document.body && event.target instanceof Node && focused?.contains(event.target)) return;
      place.current = null;
    };
    document.addEventListener("focusin", onFocusIn);
    window.addEventListener("keydown", onKeyDown, { capture: true, passive: true });
    window.addEventListener("blur", onBlur);
    window.addEventListener("pointerdown", onPointerDown, { capture: true, passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("keydown", onKeyDown, { capture: true });
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("pointerdown", onPointerDown, { capture: true });
    };
  }, [sectionRef]);

  useEffect(() => {
    const section = sectionRef.current;
    const lost = place.current;
    // The focus is only put back where it was lost: a control that still has it, or another place, is left alone.
    if (!section || !lost || document.activeElement !== document.body) return;
    const card = section.querySelector<HTMLElement>(`[data-example-track="${lost.id}"] [data-example-button]`);
    const until = window.performance.now() + RESTORE_TIMEOUT;
    let frame = 0;
    const put = () => {
      const panel = section.querySelector<HTMLElement>(`[data-rail-panel="${lost.id}"]:not([data-leaving])`)
        ?? section.querySelector<HTMLElement>(`[data-example-track="${lost.id}"] figure`);
      // The example as a whole is the rail beside the list, and the figure under its card.
      const target = lost.step < 0
        ? panel?.closest<HTMLElement>("[role='region']") ?? panel
        : panel?.querySelectorAll<HTMLElement>("[data-scene-meter] > li button")[lost.step];
      target?.focus({ preventScroll: true });
      if (target && document.activeElement === target) {
        latest.current.onRestored();
        return;
      }
      // Until the example stands there the focus waits on its card. It stays there if the visitor moves on.
      if (document.activeElement === document.body) card?.focus({ preventScroll: true });
      if (document.activeElement === card && window.performance.now() < until) frame = window.requestAnimationFrame(put);
    };
    put();
    return () => window.cancelAnimationFrame(frame);
  }, [layout, sectionRef]);
}
