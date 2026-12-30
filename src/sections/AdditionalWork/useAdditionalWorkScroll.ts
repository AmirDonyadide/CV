import { useCallback, useEffect, useRef } from "react";
import { createFollower } from "../../motion/follower";
import { RAIL_HOLD_QUERY, WIDE_LAYOUT_QUERY } from "../../motion/layoutMode";
import { scrollPageTo } from "../../motion/scrollPageTo";
import {
  currentTrack, heldProgress, heldScrollOffset, windowedProgress, windowedStretch, type TrackMetrics,
} from "../../motion/scrollTrack";
import { smallViewportHeight } from "../../motion/viewportHeight";
import { watchScroll } from "../../motion/watchScroll";
import {
  SCENE_BOUND_EVENT, SCENE_READY_EVENT, registerReachableScene, registerSceneScrollDriver, sceneControllerFor,
} from "../../scenes/sceneControllers";
import { additionalScenes, sceneSizes, type SceneId } from "../../scenes/scenes.registry";
import type { AdditionalProjectId } from "./additionalWork.types";

/** "away": the list is not in the window. "there": it is. "read": and the visitor has moved the page since the rail began to follow it. */
export type ListPresence = "away" | "there" | "read";

interface UseAdditionalWorkScrollOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
  /** True while the examples are shown beside the list and motion is allowed: only then does scroll drive them. */
  enabled: boolean;
  /** Called with the index of the project whose example scroll has reached. */
  onActive: (index: number) => void;
  /** Called when the visitor comes to the list or leaves it, and when they first do something there. */
  onPresence: (presence: ListPresence) => void;
  /** Runs the binding again when it changes: the rows were laid out anew (another language). */
  layoutKey: string;
}

/** A drawing's height over its width. */
const ratioOf = (id: SceneId) => sceneSizes[id][1] / sceneSizes[id][0];
/** The tallest drawing the rail shows, as height over width: the rail keeps room for it. */
const TALLEST_RATIO = Math.max(...Object.values(additionalScenes).map(ratioOf));
/** What a rail panel holds besides its drawing, in rem: the figure's own text, and in a low window the project's name. */
const RAIL_TEXT = 23;
/** The least width a drawing is given, in rem, however low the window. */
const LEAST_DRAWING = 16;
/** Width in rem below which a drawing shows its short labels and its key: the width at which a figure does so by itself. */
const COMPACT_DRAWING = 30;
/** Pixels kept free under an example that is fitted to the window. */
const EDGE = 12;

/**
 * Where an example plays inside its stretch of scroll, as shares of that
 * stretch. The stretch begins when the example enters the rail and ends when
 * the next one takes over. The example keeps its first step for the first part,
 * while it fades in; it plays through the middle; and it rests on its result
 * for the last three tenths, so the result can be read before the rail moves on.
 */
const PLAY_FROM = 0.12;
const PLAY_TO = 0.7;

/** Milliseconds after a card was chosen in which the examples between here and there are passed over. */
const JUMP_TIMEOUT = 1800;
/** The inputs by which a visitor moves the page or chooses a card. */
const USE_INPUTS = ["wheel", "touchmove", "keydown", "pointerdown"] as const;

/**
 * Beside the list, scroll picks the example and plays it. The list and the rail
 * are held in view while the page scrolls through one stretch per project; the
 * rail shows the example of the stretch the page is in. Choosing a card scrolls
 * to where its example shows its first step, so the scroll position stays the
 * only owner of what is shown.
 */
export function useAdditionalWorkScroll({ sectionRef, enabled, onActive, onPresence, layoutKey }: UseAdditionalWorkScrollOptions) {
  const report = useRef({ onActive, onPresence });
  useEffect(() => {
    report.current = { onActive, onPresence };
  });
  const runtime = useRef({ value: 0, touched: false, goTo: null as ((index: number) => void) | null, show: null as ((index: number) => void) | null, fit: null as (() => void) | null });

  // The example in the rail counts as the visitor's own only once they have moved the page while it follows.
  useEffect(() => {
    if (!enabled) return;
    const state = runtime.current;
    state.touched = false;
    const touch = () => {
      state.touched = true;
    };
    USE_INPUTS.forEach((input) => window.addEventListener(input, touch, { passive: true, capture: true }));
    return () => USE_INPUTS.forEach((input) => window.removeEventListener(input, touch, { capture: true }));
  }, [enabled]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !enabled) return;

    const state = runtime.current;
    const list = section.querySelector<HTMLElement>("[data-example-list]");
    const behind = section.querySelector<HTMLElement>("[data-example-stretches]");
    const stretches = Array.from(section.querySelectorAll<HTMLElement>("[data-example-stretch]"));
    const rail = section.querySelector<HTMLElement>("[data-example-rail]");
    if (!list || !rail || !behind || stretches.length === 0) return;

    // The line in the window at which one stretch ends and the next begins: where the rail is held.
    let holdAt = 0;
    let active = -1;
    let presence: ListPresence | null = null;
    // The card the visitor chose, while the page is still scrolling to it.
    let pending: number | null = null;
    let pendingTimer = 0;

    const metrics = (): TrackMetrics[] => stretches.map((stretch) => {
      const { top, height } = stretch.getBoundingClientRect();
      return { top, height, held: 0, holdAt };
    });
    const shownFigure = () => rail.querySelector<HTMLElement>("[data-rail-panel]:not([data-leaving]) figure[data-scene-id]");

    const apply = (value: number) => {
      state.value = value;
      // Only the example of the row in play is painted. While the rail still shows the one it is
      // about to replace, that one keeps its last state as it fades out.
      const figure = shownFigure();
      if (figure?.closest<HTMLElement>("[data-rail-panel]")?.dataset.railPanel !== stretches[active]?.dataset.exampleStretch) return;
      sceneControllerFor(figure)?.setProgress(value);
    };
    const follower = createFollower(apply);

    // The window may already have changed to a layout without a rail: until this is taken down, the stretches
    // stand elsewhere, and what they say is not what the visitor was looking at. The question is put
    // anew for every size of the window: a query that was made before can still give the old answer here.
    let measuredFor = "";
    let inRail = true;
    const railIsShown = () => {
      const size = `${window.innerWidth} ${window.innerHeight}`;
      if (size !== measuredFor) {
        measuredFor = size;
        inRail = window.matchMedia(WIDE_LAYOUT_QUERY).matches && window.matchMedia(RAIL_HOLD_QUERY).matches;
      }
      return inRail;
    };

    const update = (immediate = false) => {
      if (!railIsShown()) return;
      const tracks = metrics();
      // At the list: it has come well into the window and its last example has not left it.
      const last = tracks[tracks.length - 1];
      const here = tracks[0].top < window.innerHeight * 0.6 && last.top + last.height > 0;
      const now = !here ? "away" : state.touched ? "read" : "there";
      if (now !== presence) {
        presence = now;
        report.current.onPresence(now);
      }
      const index = currentTrack(tracks);
      // On the way to a chosen card nothing in between is shown.
      if (pending !== null && index !== pending) return;
      clearPending();
      const target = windowedProgress(heldProgress(tracks[index]), PLAY_FROM, PLAY_TO);
      if (index !== active) {
        active = index;
        follower.jump(target);
        report.current.onActive(index);
      } else if (immediate) {
        follower.jump(target);
      } else {
        follower.to(target);
      }
    };

    function clearPending() {
      pending = null;
      window.clearTimeout(pendingTimer);
    }
    // The visitor takes over: whatever the page passes from now on is shown.
    const release = () => {
      if (pending === null) return;
      clearPending();
      update();
    };
    const inputs = ["wheel", "touchstart", "keydown"] as const;
    inputs.forEach((input) => window.addEventListener(input, release, { passive: true }));

    const scrollToTrack = (index: number, progress: number, behavior: ScrollBehavior) => {
      const track = metrics()[index];
      if (!track) return;
      scrollPageTo(heldScrollOffset(track.top + window.scrollY, track, windowedStretch(progress, PLAY_FROM, PLAY_TO)), behavior);
      // A page that is put somewhere at once shows the example as it is there.
      if (behavior !== "smooth") update(true);
    };
    // Each project's example can be reached, also while the rail shows another.
    const forgetReachable = stretches.map((stretch, index) => {
      const id = additionalScenes[stretch.dataset.exampleStretch as AdditionalProjectId];
      return registerReachableScene(id, "full", { scrollToProgress: (progress, behavior = "smooth") => scrollToTrack(index, progress, behavior) });
    });
    state.goTo = (index) => {
      clearPending();
      if (index !== active) {
        pending = index;
        pendingTimer = window.setTimeout(release, JUMP_TIMEOUT);
      }
      scrollToTrack(index, 0, "smooth");
    };
    state.show = (index) => {
      clearPending();
      scrollToTrack(index, 0, "auto");
    };

    const sticky = rail.querySelector<HTMLElement>("[data-rail-sticky]");
    const rootSize = () => Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;

    // The rail stays in place for the whole list, so its example has to fit the window: what does not
    // fit could not be scrolled to. An example's text needs the rail's width, so only the drawing gives
    // way: it takes the height the window leaves after the whole example, closing note included. Only where
    // that would make it smaller than a drawing is ever shown, the note is left to hang below the window
    // and the drawing takes what the window leaves down to the step controls.
    // The limit is noted on the panel, where the stylesheet reads it, and so outlives a drawing that
    // replaces its placeholder.
    const fitDrawing = () => {
      const panel = sticky?.querySelector<HTMLElement>("[data-rail-panel]:not([data-leaving])");
      const figure = panel?.querySelector<HTMLElement>("figure[data-scene-id]");
      const stage = figure?.querySelector<HTMLElement>("[data-scene-stage]");
      const id = figure?.dataset.sceneId as SceneId | undefined;
      if (!sticky || !panel || !figure || !stage || !id || !(id in sceneSizes)) return;
      const style = getComputedStyle(sticky);
      const rem = rootSize();
      // What the window holds besides the drawing, down to `end`: the room above the rail and the example's text.
      // Heights are read as they are laid out, fractions included. Rounded, the width worked out from a
      // drawing depended on the width it had, and the two took turns, one pixel apart, on every frame.
      const above = (Number.parseFloat(style.top) || 0) + Number.parseFloat(style.paddingTop) - panel.getBoundingClientRect().top - stage.getBoundingClientRect().height;
      const fitTo = (end: number) => Math.floor((smallViewportHeight() - above - end - EDGE) / ratioOf(id));
      const full = figure.clientWidth;
      const least = LEAST_DRAWING * rem;
      const whole = fitTo(figure.getBoundingClientRect().bottom);
      const controls = figure.querySelector("[data-scene-essential]");
      const keepsNote = whole >= Math.min(full, least) || !controls;
      const width = Math.min(full, Math.max(least, keepsNote ? whole : fitTo(controls.getBoundingClientRect().bottom)));
      const limit = width < full ? `${width}px` : "";
      const noted = panel.style.getPropertyValue("--drawing-width");
      // A width within a pixel of the one in use is the same width.
      const same = noted === limit || (limit !== "" && noted !== "" && Math.abs(Number.parseFloat(noted) - width) <= 1);
      if (!same) {
        if (limit) panel.style.setProperty("--drawing-width", limit);
        else panel.style.removeProperty("--drawing-width");
      }
      // A small drawing shows its short labels and its key, as a narrow figure does.
      panel.toggleAttribute("data-compact-drawing", width < COMPACT_DRAWING * rem);
    };

    // Keeps the list and the rail in place until the last example has played: the stretches are given the
    // room below them that the taller of the two needs. For the rail it is worked out for the tallest example
    // from its width and the window's height alone, so it is the same whichever example is shown and the page
    // keeps its length while the examples change.
    const measureTail = () => {
      if (!sticky) return;
      const style = getComputedStyle(sticky);
      const inner = sticky.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
      const railTop = Number.parseFloat(style.top) || 0;
      const below = Number.parseFloat(style.paddingBottom);
      const natural = Number.parseFloat(style.paddingTop) + below + RAIL_TEXT * rootSize() + inner * TALLEST_RATIO;
      // An example that is fitted to the window ends at the window's lower edge.
      const tallest = Math.min(natural, smallViewportHeight() - railTop + below);
      const listEnd = (Number.parseFloat(getComputedStyle(list).top) || 0) + list.offsetHeight - railTop;
      const tail = Math.max(0, Math.ceil(Math.max(tallest, listEnd)));
      if (behind.style.getPropertyValue("--rail-tail") !== `${tail}px`) behind.style.setProperty("--rail-tail", `${tail}px`);
    };

    // Where the rail is held and how much room it needs: read again whenever the layout may have changed.
    const readLayout = () => {
      const height = `${list.offsetHeight}px`;
      if (list.style.getPropertyValue("--list-height") !== height) list.style.setProperty("--list-height", height);
      holdAt = sticky ? Number.parseFloat(getComputedStyle(sticky).top) || 0 : 0;
      // A list that does not fit is held by its lower edge: the rail then names the project itself.
      section.toggleAttribute("data-list-cut", (Number.parseFloat(getComputedStyle(list).top) || 0) < holdAt - 1);
      fitDrawing();
      measureTail();
    };
    readLayout();
    update(true);
    // The stretches are read where they stand whenever the page moves, so nothing measured earlier can go stale.
    const unwatch = watchScroll((layoutChanged) => {
      if (layoutChanged) readLayout();
      update();
    });
    // An example's text can change height by itself (a font arrives): the drawing is fitted again.
    const railObserver = "ResizeObserver" in window && sticky ? new ResizeObserver(fitDrawing) : null;
    if (sticky) railObserver?.observe(sticky);
    // So can the list: it is held by its lower edge where it is taller than the window.
    const listObserver = "ResizeObserver" in window ? new ResizeObserver(readLayout) : null;
    listObserver?.observe(list);

    // The example in the rail is driven from here: its step buttons scroll within its own stretch.
    const drivers = new Map<Element, () => void>();
    const bindFigure = () => {
      // An example that has left the rail is let go.
      drivers.forEach((unregister, bound) => {
        if (bound.isConnected) return;
        unregister();
        drivers.delete(bound);
      });
      const figure = shownFigure();
      const track = stretches.findIndex((stretch) => stretch.dataset.exampleStretch === figure?.closest<HTMLElement>("[data-rail-panel]")?.dataset.railPanel);
      if (figure && track !== -1 && !drivers.has(figure)) {
        drivers.set(figure, registerSceneScrollDriver(figure, {
          scrollToProgress: (progress, behavior = "smooth") => scrollToTrack(track, progress, behavior),
        }));
      }
      fitDrawing();
      apply(state.value);
    };
    bindFigure();
    rail.addEventListener(SCENE_READY_EVENT, bindFigure);
    rail.dispatchEvent(new CustomEvent(SCENE_BOUND_EVENT, { bubbles: true }));
    // The rail can show an example again that never left the page (the scroll turned back while it
    // faded out): no drawing is mounted then, so the example is fitted and painted when the rail shows it.
    state.fit = bindFigure;

    return () => {
      rail.removeEventListener(SCENE_READY_EVENT, bindFigure);
      inputs.forEach((input) => window.removeEventListener(input, release));
      drivers.forEach((unregister) => unregister());
      forgetReachable.forEach((forget) => forget());
      clearPending();
      follower.kill();
      unwatch();
      railObserver?.disconnect();
      listObserver?.disconnect();
      list.style.removeProperty("--list-height");
      section.removeAttribute("data-list-cut");
      rail.querySelectorAll<HTMLElement>("[data-rail-panel]").forEach((panel) => {
        panel.style.removeProperty("--drawing-width");
        panel.removeAttribute("data-compact-drawing");
      });
      state.goTo = null;
      state.show = null;
      state.fit = null;
      state.value = 0;
    };
  }, [sectionRef, enabled, layoutKey]);

  /** Scrolls to the start of a project's stretch, where its example shows its first step. */
  const goTo = useCallback((index: number) => runtime.current.goTo?.(index), []);
  /** Goes there at once: for a card that has taken the focus while the rail shows another's example. */
  const show = useCallback((index: number) => runtime.current.show?.(index), []);
  /** The progress an example starts at when it is put in the rail. */
  const startProgress = useCallback(() => runtime.current.value, []);
  /**
   * Fits the example now in the rail to the window and paints it at the progress the page is at.
   * Call it before the paint that shows the example, whether it is new to the rail or called back.
   */
  const fitRail = useCallback(() => runtime.current.fit?.(), []);
  return { goTo, show, startProgress, fitRail };
}
