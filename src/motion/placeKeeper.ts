import { SCENE_READY_EVENT, playingScene, showPlayingScene } from "../scenes/sceneControllers";
import { sceneIds, type SceneId } from "../scenes/scenes.registry";
import { REDUCED_MOTION_QUERY } from "./layoutMode";
import { ScrollTrigger } from "./loadGsap";
import { pickReadingAnchor, type BlockEdges } from "./readingAnchor";
import {
  LAYOUT_SWITCH_ROUTES, isMidPlay, nearestOffsets, placeRoutes, scrollThatPuts, windowOffset, type PlaceRoute, type SavedPlace,
} from "./readingPlace";
import { scrollsWithPage } from "./scrollsWithPage";
import { smallViewportHeight } from "./viewportHeight";

/**
 * Milliseconds after the page last moved before the reader's place is noted. An example follows
 * the page over 0.3 s (see follower.ts): by then it stands where the page has put it.
 */
const NOTE_DELAY = 450;
/** How often a move may repeat itself before it counts as going nowhere. */
const REPEATS = 2;
/** Milliseconds without a change after which a layout that was switched counts as settled, and the longest it is waited for. */
const LAYOUT_QUIET = 600;
const LAYOUT_LIMIT = 4000;
/** The inputs by which a visitor takes over from a page that is still settling. */
const TAKEOVER_INPUTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

const unrendered: BlockEdges = { top: 0, bottom: 0 };

/** Share of the window height at which a reader's eye is taken to be: the block there marks their place. */
const READING_LINE = 0.3;

/**
 * The text blocks that can mark a reader's place. The list has to be the same,
 * in the same order, whenever it is made: before and after the examples have
 * loaded, and in every layout. So it leaves out the examples (their text
 * arrives with their drawing), navigation, and whatever is marked as existing
 * in one layout only (`data-layout-only`).
 */
const textBlocks = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>("h1, h2, h3, p, li, dt, dd")).filter((block) => !block.closest("figure, nav, [data-layout-only]"));

const isSceneId = (id: string): id is SceneId => (sceneIds as readonly string[]).includes(id);

/**
 * Where a block's top edge stands in the window by the page's layout alone. A
 * block that has not been scrolled to yet is drawn a little lower until it
 * fades in; its place in the layout is the same before and after.
 */
function layoutTop(block: HTMLElement): number {
  let top = 0;
  for (let node: HTMLElement | null = block; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop;
  return top - window.scrollY;
}

/**
 * Where the reader is now: the text block at the reading line that is in the
 * window and moves with the page, the example scroll is playing, and the plain
 * offset. The block is taken at the reading line, not at the window's top
 * edge: when the text is set in other columns, what stood at the very top may
 * end up far from what was being read.
 */
export function notePlace(root: HTMLElement): SavedPlace {
  const line = window.innerHeight * READING_LINE;
  // Measured from the reading line: the block the line runs through, or the first one below it.
  const anchor = pickReadingAnchor(textBlocks(root).map((block) => {
    const top = layoutTop(block);
    const bottom = top + block.offsetHeight;
    return bottom <= 0 || top >= window.innerHeight || !scrollsWithPage(block) ? unrendered : { top: top - line, bottom: bottom - line };
  }));
  const playing = playingScene();
  // An example that stands at its first or last state is not in the middle of anything.
  const scene = playing && isMidPlay(playing.progress) ? playing : null;
  // An example marks the place only where no text in the window moves with the page: the text is
  // held beside the example, or the example fills the window. Wherever such text is, it marks the place.
  const figure = anchor ? undefined : figureAt(root, line);
  const section = sectionAt(root, line);
  return {
    y: Math.round(window.scrollY),
    width: window.innerWidth,
    height: smallViewportHeight(),
    ...(anchor ? { anchor: { index: anchor.index, top: Math.round(anchor.top + line) } } : {}),
    ...(scene ? { scene } : {}),
    ...(figure ? { figure } : {}),
    ...(section ? { section } : {}),
  };
}

/**
 * The section the reading line runs through, and how far down it. A section
 * GSAP has pinned is left out: it keeps the state it was at by itself.
 */
function sectionAt(root: HTMLElement, line: number): SavedPlace["section"] {
  for (const section of root.querySelectorAll<HTMLElement>("section[id]")) {
    const { top, bottom, height } = section.getBoundingClientRect();
    if (top > line || bottom <= line || section.querySelector(".pin-spacer")) continue;
    return { id: section.id, share: (line - top) / height };
  }
  return undefined;
}

const sceneFigure = (root: HTMLElement, id: string, variant: string) =>
  Array.from(root.querySelectorAll<HTMLElement>("figure[data-scene-id]")).find((figure) => figure.dataset.sceneId === id && (figure.dataset.sceneVariant ?? "") === variant);

/** The example the reading line runs through, or the one in the window nearest to it. */
function figureAt(root: HTMLElement, line: number): SavedPlace["figure"] {
  let nearest: { figure: HTMLElement; top: number; distance: number } | null = null;
  for (const figure of root.querySelectorAll<HTMLElement>("figure[data-scene-id]")) {
    const { top, bottom } = figure.getBoundingClientRect();
    if (bottom <= 0 || top >= window.innerHeight || bottom <= top) continue;
    const distance = top <= line && bottom >= line ? 0 : Math.min(Math.abs(top - line), Math.abs(bottom - line));
    if (!nearest || distance < nearest.distance) nearest = { figure, top, distance };
  }
  const id = nearest?.figure.dataset.sceneId;
  return nearest && id ? { id, variant: nearest.figure.dataset.sceneVariant ?? "", top: Math.round(nearest.top) } : undefined;
}

const words = (block: HTMLElement | undefined) => block?.textContent?.trim() ?? "";

/**
 * The block of a noted place as the page is laid out now. A layout can show another copy of a
 * text (one list for wide windows, one for narrow) and hide the one that was noted. The nearest
 * shown block with the same words stands in for it then, or failing that the nearest shown one.
 */
function shownBlock(blocks: readonly HTMLElement[], index: number): HTMLElement | undefined {
  const noted = words(blocks[index]);
  const shown = nearestOffsets(blocks.length, index).map((offset) => blocks[index + offset]).filter((block) => block.offsetHeight > 0);
  if (shown[0] === blocks[index] || noted === "") return shown[0];
  return shown.find((block) => words(block) !== "" && (words(block).includes(noted) || noted.includes(words(block)))) ?? shown[0];
}

/** Scrolls so that `element`, which stands at `top` in the window now, stands at `wanted`. Returns false when it is held in place: the page cannot move it. */
function bringTo(element: HTMLElement, top: number, wanted: number, maximumScroll: number): boolean {
  if (!scrollsWithPage(element)) return false;
  const target = scrollThatPuts(top, wanted, window.scrollY, maximumScroll);
  if (Math.abs(target - window.scrollY) >= 1) window.scrollTo({ top: target, behavior: "auto" });
  return true;
}

/**
 * Takes the page to a noted place, as well as its layout allows at this
 * moment, by the first of `routes` that can be taken. Returns false when none can.
 */
export function goToPlace(
  root: HTMLElement,
  place: SavedPlace,
  routes: readonly PlaceRoute[] = placeRoutes(place, { width: window.innerWidth, height: smallViewportHeight() }),
): boolean {
  const maximumScroll = document.documentElement.scrollHeight - window.innerHeight;
  const height = smallViewportHeight();
  for (const route of routes) {
    if (route === "scene") {
      const { scene } = place;
      if (scene && isSceneId(scene.id) && showPlayingScene({ ...scene, id: scene.id })) return true;
    } else if (route === "anchor") {
      const block = place.anchor ? shownBlock(textBlocks(root), place.anchor.index) : undefined;
      if (place.anchor && block) {
        // A block that is held in place now is in the window where its layout keeps it: there is nothing to move.
        bringTo(block, layoutTop(block), windowOffset(place.anchor.top, place.height, height), maximumScroll);
        return true;
      }
    } else if (route === "figure") {
      const figure = place.figure ? sceneFigure(root, place.figure.id, place.figure.variant) : undefined;
      if (place.figure && figure && figure.offsetHeight > 0) {
        bringTo(figure, figure.getBoundingClientRect().top, windowOffset(place.figure.top, place.height, height), maximumScroll);
        return true;
      }
    } else if (route === "section") {
      const section = place.section ? root.querySelector<HTMLElement>(`#${CSS.escape(place.section.id)}`) : null;
      if (place.section && section && section.offsetHeight > 0) {
        const { top, height: length } = section.getBoundingClientRect();
        bringTo(section, top + place.section.share * length, height * READING_LINE, maximumScroll);
        return true;
      }
    } else {
      window.scrollTo({ top: Math.min(place.y, Math.max(0, maximumScroll)), behavior: "auto" });
      return true;
    }
  }
  return false;
}

export interface PlaceKeeper {
  /**
   * Runs `go` now and again whenever the page changes under it (an example
   * loads, the layout is measured again), for `time` milliseconds or until the
   * visitor moves the page: from then on it is theirs. `done` runs once at the end.
   */
  settle(go: () => void, time: number, done?: () => void): void;
  stop(): void;
}

/**
 * Keeps note of where the reader is inside `root`, and keeps them there when
 * the layout is switched under them: the window crosses a breakpoint, a
 * tablet is turned, the motion preference changes. Each of these lays the page
 * out anew and has its scroll-driven parts measured again, which by itself
 * leaves the page at another place, or at its top.
 *
 * The place is noted once the page has stopped moving, never while it scrolls.
 * After a switch the page is taken back to the example that was playing, at
 * the progress it had, to the text block that was being read, to the example
 * that was in view, or to the same part of the section. The pinned intro keeps
 * its own state (useHeroTimeline).
 * `onNote` is told every place that is noted.
 */
export function keepReadingPlace(root: HTMLElement, onNote?: (place: SavedPlace) => void): PlaceKeeper {
  let noted: SavedPlace | null = null;
  // True once the page has moved since the place was noted.
  let moved = false;
  let noting = 0;
  let frame = 0;
  let observer: ResizeObserver | null = null;
  let active: { go: () => void; done?: () => void; limit: number; quiet: number; quietTime: number } | null = null;

  const note = () => {
    window.clearTimeout(noting);
    // While the page is being taken to a place, where it stands is not where the reader is.
    if (active) return;
    noted = notePlace(root);
    moved = false;
    onNote?.(noted);
  };
  const noteSoon = () => {
    window.clearTimeout(noting);
    noting = window.setTimeout(note, NOTE_DELAY);
  };
  const onScroll = () => {
    moved = true;
    noteSoon();
  };

  let lastMove = 0;
  let repeats = 0;
  // A move that is made again and again by the same amount is not arriving (what it aims for does not
  // move with the page after all). The page is left where it is.
  const go = () => {
    if (!active) return;
    const from = window.scrollY;
    active.go();
    const move = window.scrollY - from;
    repeats = Math.abs(move) > 1 && Math.abs(move - lastMove) <= 1 ? repeats + 1 : 0;
    lastMove = move;
    if (repeats >= REPEATS) release();
  };
  const run = () => go();
  // An example that has just been bound to scroll can be reached by its progress on the next frame.
  const runNextFrame = () => {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(run);
  };
  // The page changed under the place: go there again, and where quiet ends the wait, wait for it anew.
  const follow = () => {
    if (!active) return;
    go();
    if (active && active.quietTime > 0) {
      window.clearTimeout(active.quiet);
      active.quiet = window.setTimeout(release, active.quietTime);
    }
  };
  function release() {
    if (!active) return;
    const { done, limit, quiet } = active;
    active = null;
    window.clearTimeout(limit);
    window.clearTimeout(quiet);
    window.cancelAnimationFrame(frame);
    observer?.disconnect();
    observer = null;
    root.removeEventListener(SCENE_READY_EVENT, runNextFrame);
    ScrollTrigger.removeEventListener("refresh", follow);
    TAKEOVER_INPUTS.forEach((input) => window.removeEventListener(input, release));
    done?.();
    // Where the page stands now is the reader's place in this layout.
    noteSoon();
  }
  function hold(move: () => void, time: number, quietTime: number, done?: () => void) {
    release();
    window.clearTimeout(noting);
    lastMove = 0;
    repeats = 0;
    active = { go: move, done, quietTime, limit: window.setTimeout(release, time), quiet: quietTime > 0 ? window.setTimeout(release, quietTime) : 0 };
    go();
    if (!active) return;
    runNextFrame();
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(follow);
      observer.observe(root);
    }
    root.addEventListener(SCENE_READY_EVENT, runNextFrame);
    // Measuring the scroll-driven parts again moves the page; it is put back before the next paint.
    ScrollTrigger.addEventListener("refresh", follow);
    TAKEOVER_INPUTS.forEach((input) => window.addEventListener(input, release, { passive: true }));
  }

  const onLayoutSwitch = () => {
    // A page that is already being taken to a place goes on to the same place in the new layout.
    if (active) {
      follow();
      return;
    }
    const place = noted;
    if (place) hold(() => goToPlace(root, place, LAYOUT_SWITCH_ROUTES), LAYOUT_LIMIT, LAYOUT_QUIET);
  };
  // The small viewport height does not change while a phone shows or hides its bars: that is not another layout.
  let size = { width: window.innerWidth, height: smallViewportHeight() };
  const onResize = () => {
    const next = { width: window.innerWidth, height: smallViewportHeight() };
    if (next.width === size.width && next.height === size.height) return;
    size = next;
    // The page was still moving: where it last came to rest is not where the reader is now. Nothing
    // has been rebuilt for the new window yet, so their place can still be read from the page.
    if (moved && !active) {
      noted = notePlace(root);
      moved = false;
    }
    onLayoutSwitch();
  };
  const motion = window.matchMedia(REDUCED_MOTION_QUERY);

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  motion.addEventListener("change", onLayoutSwitch);

  return {
    settle: (move, time, done) => hold(move, time, 0, done),
    stop() {
      release();
      window.clearTimeout(noting);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      motion.removeEventListener("change", onLayoutSwitch);
    },
  };
}
