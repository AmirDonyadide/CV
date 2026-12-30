import { nearestStop, SCENE_STOPS } from "../scenes/progress";
import { SCENE_BOUND_EVENT, SCENE_READY_EVENT, isReachableScene, playingScene, sceneControllerFor, sceneScrollDriverFor, showPlayingScene } from "../scenes/sceneControllers";
import { sceneIds, type SceneId } from "../scenes/scenes.registry";
import { REDUCED_MOTION_QUERY } from "./layoutMode";
import { ScrollTrigger } from "./loadGsap";
import { pickReadingAnchor, type BlockEdges, type HoldSide, type ReadingAnchor } from "./readingAnchor";
import {
  LAYOUT_SWITCH_ROUTES, isMidPlay, nearestOffsets, placeRoutes, scrollThatPuts, windowOffset, type PlaceRoute, type SavedPlace,
} from "./readingPlace";
import { scrollsWithPage } from "./scrollsWithPage";
import { heldScrollOffset, stuckProgress } from "./scrollTrack";
import { smallViewportHeight } from "./viewportHeight";

/**
 * Milliseconds after the page last moved before the reader's place is noted. An example follows
 * the page over 0.3 s (see follower.ts): by then it stands where the page has put it.
 */
const NOTE_DELAY = 450;
/** While the page moves, the place is read at most this often, in milliseconds: it is needed if the layout is switched in mid-scroll. */
const PASSING_DELAY = 120;
/** And once more when it has not moved for this long. */
const PASSING_REST = 40;
/** How often a move may repeat itself before it counts as going nowhere. */
const REPEATS = 2;
/** Milliseconds without a change after which a layout that was switched counts as settled, and the longest it is waited for. */
const LAYOUT_QUIET = 600;
const LAYOUT_LIMIT = 4000;
/** What a visitor takes over with from a page that is still settling. Back and Forward go to a place of their own. */
const TAKEOVER_INPUTS = ["wheel", "touchstart", "keydown", "pointerdown", "popstate"] as const;
/** The inputs by which a visitor scrolls on from an example they used. */
const SCROLL_INPUTS = ["wheel", "touchmove", "keydown"] as const;
const SCROLL_KEYS: ReadonlySet<string> = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);

/** Asked anew each time: a query that is kept can still give the old answer while the page is laid out for the new one. */
const prefersReducedMotion = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;

const unrendered: BlockEdges = { top: 0, bottom: 0 };

/** Share of the window height at which a reader's eye is taken to be: the block there marks their place. */
const READING_LINE = 0.3;
/** Share of the window height by which text may start below that line and still be the text at it. */
const LINE_REACH = 0.1;
/** Share of the window height down to which text is in view well enough to be what the reader has come to. */
const TEXT_IN_VIEW = 0.85;

/**
 * The text blocks that can mark a reader's place. The list has to be the same,
 * in the same order, whenever it is made: before and after the examples have
 * loaded, and in every layout. So it leaves out the examples (their text
 * arrives with their drawing), the rows that hold a whole example besides
 * their text, navigation, and whatever is marked as existing in one layout
 * only (`data-layout-only`). A figure that is none of the examples can be
 * marked as a block of its own (`data-place-mark`).
 */
const textBlocks = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>("h1, h2, h3, p, li:not([data-example-track]), dt, dd, [data-place-mark]"))
    .filter((block) => block.hasAttribute("data-place-mark") || !block.closest("figure, nav, [data-layout-only]"));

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

/** The held block an element is part of, whether or not it is held at this moment. */
function heldBlock(element: HTMLElement): HTMLElement | null {
  let outermost: HTMLElement | null = null;
  for (let node: HTMLElement | null = element; node && node.tagName !== "MAIN"; node = node.parentElement) {
    if (getComputedStyle(node).position === "sticky") outermost = node;
  }
  return outermost;
}

/** Where the top edge of a held block stands once the box around it has let it go. */
const releasedTop = (held: HTMLElement, around: HTMLElement) => layoutTop(around) + around.offsetHeight - held.offsetHeight
  - (Number.parseFloat(getComputedStyle(around).paddingBottom) || 0) - (Number.parseFloat(getComputedStyle(held).marginBottom) || 0);

/**
 * The two places, as offsets in the window now, at which an element inside a
 * held block moves with the page: before the block is held, and after it is
 * let go. Between the two the page scrolls and the element stands still, so
 * only these are places the page can be taken to. Null outside a held block.
 */
function restingTops(element: HTMLElement): Record<HoldSide, number> | null {
  const held = heldBlock(element);
  const around = held?.parentElement;
  if (!held || !around) return null;
  const inside = layoutTop(element) - layoutTop(held);
  const position = held.style.position;
  held.style.position = "static";
  const before = layoutTop(element);
  held.style.position = position;
  return { before, after: Math.max(before, releasedTop(held, around) + inside) };
}

/** On which side of its hold something inside a held block stands that moves with the page now. */
function sideOf(element: HTMLElement): HoldSide | undefined {
  const held = heldBlock(element);
  const around = held?.parentElement;
  if (!held || !around) return undefined;
  return Math.abs(layoutTop(held) - releasedTop(held, around)) < 2 ? "after" : "before";
}

/** The part of a section that is held while the page tells its story, in the layout of now. Null where nothing is held. */
const storyHold = (section: HTMLElement) =>
  Array.from(section.querySelectorAll<HTMLElement>("[data-story-held]")).find((held) => getComputedStyle(held).position === "sticky") ?? null;

/** The story the page is in the middle of. Before and after its hold the text around it marks the place. */
function storyAt(root: HTMLElement): SavedPlace["story"] {
  for (const section of root.querySelectorAll<HTMLElement>("section[id][data-story]")) {
    const held = storyHold(section);
    const around = held?.parentElement?.getBoundingClientRect();
    if (!held || !around) continue;
    const share = stuckProgress(around.top, around.height, held.getBoundingClientRect().top, held.offsetHeight);
    if (share > 0 && share < 1) return { id: section.id, share };
  }
  return undefined;
}

/**
 * Where the reader is now: the text block at the reading line, the example
 * scroll is playing, the example the reader is at, and the plain offset. The
 * block is taken at the reading line, not at the window's top edge: when the
 * text is set in other columns, what stood at the very top may end up far
 * from what was being read. `used` is the example, or the card of one, that
 * the visitor used last, if they have not scrolled on since: that is where
 * they are then, whatever else is in the window.
 */
export function notePlace(root: HTMLElement, used: HTMLElement | null = null): SavedPlace {
  const line = window.innerHeight * READING_LINE;
  // Measured from the reading line: the block the line runs through, or the first one below it.
  const blocks = textBlocks(root);
  const edges = blocks.map((block): BlockEdges & { held: boolean } => {
    const top = layoutTop(block);
    const bottom = top + block.offsetHeight;
    if (bottom <= 0 || top >= window.innerHeight || bottom <= top) return { ...unrendered, held: false };
    return { top: top - line, bottom: bottom - line, held: !scrollsWithPage(block) };
  });
  const anchor = pickReadingAnchor(edges.map((block) => (block.held ? unrendered : block)));
  const nearest = pickReadingAnchor(edges);
  // The text at the line is held: the reader is at the example it is held beside, however far the
  // next text that moves with the page has come up. That text belongs to what follows.
  // What GSAP has pinned (the intro) is not such a place: it keeps its own state.
  const held = nearest && edges[nearest.index].held && heldBlock(blocks[nearest.index]) ? nearest : null;

  // A card may be half out of the window when it is used. An example that is, was scrolled on from.
  const stillUsed = used && root.contains(used) && (used.dataset.sceneId ? mostlyInWindow(used) : inWindow(used));
  const usedExample = used && stillUsed ? exampleOf(root, used) : null;
  const at = usedExample ?? figureAt(root, line);
  const example = at ? noteFigure(at) : undefined;
  const figure = at && example && (usedExample || held || !anchor || marksPlace(at, example, line, anchor.top + line)) ? example : undefined;
  const playing = playingScene();
  // An example that stands at its first or last state is not in the middle of anything.
  const scene = playing && isMidPlay(playing.progress) && (!usedExample || usedExample.dataset.sceneId === playing.id) ? playing : null;
  const section = sectionAt(root, line);
  const story = storyAt(root);
  const side = anchor ? sideOf(blocks[anchor.index]) : undefined;
  return {
    y: Math.round(window.scrollY),
    width: window.innerWidth,
    height: smallViewportHeight(),
    ...(anchor ? { anchor: { index: anchor.index, top: Math.round(anchor.top + line), ...(side ? { side } : {}) } } : {}),
    ...(held ? { held: { index: held.index, top: Math.round(held.top + line) } } : {}),
    ...(scene ? { scene } : {}),
    ...(story ? { story } : {}),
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

function inWindow(element: HTMLElement): boolean {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight && bottom > top;
}

/** Whether at least half of what the window can show of something is in it. */
function mostlyInWindow(element: HTMLElement): boolean {
  const { top, bottom, height } = element.getBoundingClientRect();
  return Math.min(bottom, window.innerHeight) - Math.max(top, 0) >= Math.min(height, window.innerHeight) / 2;
}

/** How far an example stands from the reading line: 0 where the line runs through it. */
function distanceToLine(figure: HTMLElement, line: number): number {
  const { top, bottom } = figure.getBoundingClientRect();
  return top <= line && bottom >= line ? 0 : Math.min(Math.abs(top - line), Math.abs(bottom - line));
}

const progressOf = (figure: HTMLElement) => sceneControllerFor(figure)?.getProgress();

/**
 * The example the reading line runs through, or the one in the window nearest
 * to it. Of two side by side it is the one scroll has begun to play, or the first.
 */
function figureAt(root: HTMLElement, line: number): HTMLElement | null {
  let nearest: { figure: HTMLElement; distance: number; begun: boolean } | null = null;
  for (const figure of root.querySelectorAll<HTMLElement>("figure[data-scene-id]")) {
    if (!inWindow(figure)) continue;
    const distance = distanceToLine(figure, line);
    const begun = figure.hasAttribute("data-scroll-current") && (progressOf(figure) ?? 0) > 0;
    if (!nearest || distance < nearest.distance || (distance === nearest.distance && begun && !nearest.begun)) nearest = { figure, distance, begun };
  }
  return nearest?.figure ?? null;
}

/** The example something the visitor used belongs to: the one it is in, or the one a card shows under it or in the rail. */
function exampleOf(root: HTMLElement, used: HTMLElement): HTMLElement | null {
  if (used.dataset.sceneId) return used;
  return used.querySelector<HTMLElement>("figure[data-scene-id]")
    ?? root.querySelector<HTMLElement>(`[data-rail-panel="${CSS.escape(used.dataset.exampleTrack ?? "")}"]:not([data-leaving]) figure[data-scene-id]`);
}

/**
 * Whether an example marks the reader's place better than the text that moves
 * with the page and starts at `textTop`. Beside text it does only where a step
 * was chosen in it by hand. One that is on its way in or out does not where
 * the text the reader has come to, or is still at, is in view as well.
 */
function marksPlace(figure: HTMLElement, noted: NonNullable<SavedPlace["figure"]>, line: number, textTop: number): boolean {
  if (distanceToLine(figure, line) > 0) return false;
  if (textTop <= line + window.innerHeight * LINE_REACH) return Boolean(noted.byHand && noted.variant === "full" && noted.progress);
  return !noted.side || textTop > window.innerHeight * TEXT_IN_VIEW;
}

function noteFigure(figure: HTMLElement): SavedPlace["figure"] {
  const id = figure.dataset.sceneId;
  if (!id) return undefined;
  const progress = progressOf(figure);
  const byHand = !sceneScrollDriverFor(figure);
  const inPlay = !byHand && progress !== undefined && isMidPlay(progress);
  const moving = scrollsWithPage(figure);
  const side = !inPlay && moving ? sideOf(figure) : undefined;
  const top = Math.round(figure.getBoundingClientRect().top);
  // One that is moved by hand while it is held beside another says nothing about how far the page is through that hold.
  const before = byHand && !moving ? restingTops(figure)?.before : undefined;
  return {
    id, variant: figure.dataset.sceneVariant ?? "", top,
    ...(progress === undefined ? {} : { progress }), ...(byHand ? { byHand } : {}), ...(side ? { side } : {}),
    ...(before === undefined ? {} : { through: Math.max(0, Math.round(top - before)) }),
  };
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

/** Scrolls so that something that stands at `top` in the window now stands at `wanted`. */
function bringTo(top: number, wanted: number, maximumScroll: number) {
  const target = scrollThatPuts(top, wanted, window.scrollY, maximumScroll);
  if (Math.abs(target - window.scrollY) >= 1) window.scrollTo({ top: target, behavior: "auto" });
}

/** Scrolls so that `element` stands at `wanted`: inside a held block before or after its hold, since the page cannot move it in between. */
function putAt(element: HTMLElement, wanted: number, maximumScroll: number, side: HoldSide) {
  bringTo(restingTops(element)?.[side] ?? layoutTop(element), wanted, maximumScroll);
}

/**
 * On which side of its hold a text block is looked for. Where it was read says
 * it. Where nothing was held in that layout and a whole section is held in this
 * one, it is how far the reader was down the section. A card is looked for
 * where it comes up, with its example still to play.
 */
function sideInLayout(root: HTMLElement, block: HTMLElement, place: SavedPlace, noted: ReadingAnchor, wanted: number, height: number): HoldSide {
  if (noted.side) return noted.side;
  const section = place.section ? root.querySelector<HTMLElement>(`#${CSS.escape(place.section.id)}`) : null;
  const tops = section && heldBlock(block)?.parentElement === section ? restingTops(block) : null;
  if (!tops || !section || !place.section) return "before";
  const { share } = place.section;
  // The share of the section the reading line would be at with the block at its place on either side.
  const shareAt = (top: number) => (height * READING_LINE - (layoutTop(section) + wanted - top)) / section.offsetHeight;
  return Math.abs(shareAt(tops.before) - share) <= Math.abs(shareAt(tops.after) - share) ? "before" : "after";
}

/** Whether an example shares its place on `side` of its hold with others, so that being there says nothing about this one. */
function sharesHold(figure: HTMLElement, side: HoldSide): boolean {
  const examples = Array.from(heldBlock(figure)?.querySelectorAll<HTMLElement>("figure[data-scene-id]") ?? []);
  return examples.length > 1 && examples[side === "before" ? 0 : examples.length - 1] !== figure;
}

/**
 * Takes the page to the example a reader was at, at the state it had. Where
 * scroll drives it, that is a place in the page. Where it does not (reduced
 * motion, a low window), the example is put back where it stood, and one that
 * scroll was in the middle of playing is given its nearest step. Returns false
 * when the example is not on the page, or its text marks the place better.
 */
function showFigure(root: HTMLElement, place: SavedPlace, wanted: number, height: number, maximumScroll: number): boolean {
  if (!place.figure) return false;
  const { id, variant, progress, byHand, side, through = 0 } = place.figure;
  if (!isSceneId(id)) return false;
  const figure = sceneFigure(root, id, variant);
  const sameWindow = place.width === window.innerWidth && place.height === smallViewportHeight();
  // On its way in or out it was where it stood that mattered. That place exists in another window
  // too, unless the example shares its hold there with others.
  const byProgress = byHand || !side || !figure || (!sameWindow && (isReachableScene(id, variant) || sharesHold(figure, side)));
  if (byProgress && progress !== undefined && showPlayingScene({ id, variant, progress })) return true;
  if (!figure || figure.offsetHeight === 0) return false;
  // An example that is still the same one has kept its state. One that was mounted anew is given it back.
  const now = progressOf(figure);
  if (progress && !sceneScrollDriverFor(figure) && (now === 0 || place.scene?.id === id)) sceneControllerFor(figure)?.setProgress(SCENE_STOPS[nearestStop(progress)]);
  // The rail stands beside the whole list. Where scroll does not pick its example, the place is that of the example's card.
  const card = figure.closest<HTMLElement>("[data-rail-panel]")?.dataset.railPanel;
  if (card && !sceneScrollDriverFor(figure)) {
    const row = root.querySelector<HTMLElement>(`[data-example-track="${CSS.escape(card)}"]`);
    if (place.held || !row) return false;
    bringTo(layoutTop(row), Math.max(wanted, height * LINE_REACH), maximumScroll);
    return true;
  }
  putAt(figure, sameWindow && heldBlock(figure) ? wanted - through : wanted, maximumScroll, side ?? "before");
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
  // The top of the page is the top in every layout, also where an example is held a little below it,
  // unless a step was chosen there.
  if (place.y <= 1 && !place.figure?.progress) {
    window.scrollTo({ top: 0, behavior: "auto" });
    return true;
  }
  for (const route of routes) {
    if (route === "scene") {
      const { scene } = place;
      if (scene && isSceneId(scene.id) && showPlayingScene({ ...scene, id: scene.id })) return true;
    } else if (route === "story") {
      const section = place.story ? root.querySelector<HTMLElement>(`#${CSS.escape(place.story.id)}`) : null;
      const held = section ? storyHold(section) : null;
      if (place.story && held?.parentElement) {
        const { top, height: length } = held.parentElement.getBoundingClientRect();
        const track = { height: length, held: held.offsetHeight, holdAt: Number.parseFloat(getComputedStyle(held).top) || 0 };
        bringTo(heldScrollOffset(top, track, place.story.share), 0, maximumScroll);
        return true;
      }
    } else if (route === "figure") {
      if (place.figure && showFigure(root, place, windowOffset(place.figure.top, place.height, height), height, maximumScroll)) return true;
    } else if (route === "held" || route === "anchor") {
      const noted = place[route];
      const block = noted ? shownBlock(textBlocks(root), noted.index) : undefined;
      if (noted && block) {
        const wanted = windowOffset(noted.top, place.height, height);
        putAt(block, wanted, maximumScroll, route === "held" ? "before" : sideInLayout(root, block, place, noted, wanted, height));
        return true;
      }
    } else if (route === "section") {
      const section = place.section ? root.querySelector<HTMLElement>(`#${CSS.escape(place.section.id)}`) : null;
      if (place.section && section && section.offsetHeight > 0) {
        const { top, height: length } = section.getBoundingClientRect();
        bringTo(top + place.section.share * length, height * READING_LINE, maximumScroll);
        return true;
      }
    } else {
      window.scrollTo({ top: Math.min(place.y, Math.max(0, maximumScroll)), behavior: "auto" });
      return true;
    }
  }
  return false;
}

/** Frames for which the page is kept at a place while a layout that has just changed settles under it. */
const RESUME_FRAMES = 20;

/**
 * Takes the page to a noted place after its text was set in another language.
 * The new layout settles over a few frames (a held example is measured again
 * and its neighbours follow), so the page is kept there for as long, unless
 * the visitor moves it.
 */
export function returnToPlace(root: HTMLElement, place: SavedPlace) {
  let left = RESUME_FRAMES;
  let frame = 0;
  const stop = () => {
    window.cancelAnimationFrame(frame);
    TAKEOVER_INPUTS.forEach((input) => window.removeEventListener(input, stop));
  };
  const keep = () => {
    left -= 1;
    if (!goToPlace(root, place, LAYOUT_SWITCH_ROUTES) || left < 0) {
      stop();
      return;
    }
    frame = window.requestAnimationFrame(keep);
  };
  TAKEOVER_INPUTS.forEach((input) => window.addEventListener(input, stop, { passive: true }));
  keep();
}

/** A place after the page has scrolled on by `distance` in the same layout: what moves with the page stands higher by as much. */
function scrolledOn(place: SavedPlace, distance: number): SavedPlace {
  const { anchor, figure } = place;
  return {
    ...place,
    y: place.y + distance,
    ...(anchor ? { anchor: { ...anchor, top: anchor.top - distance } } : {}),
    ...(figure?.side ? { figure: { ...figure, top: figure.top - distance } } : {}),
  };
}

/** A noted place with the state its example is in now, where that was changed by hand and not by scroll: a step may still have been playing. */
function withCurrentProgress(root: HTMLElement, place: SavedPlace): SavedPlace {
  const figure = place.figure?.byHand ? sceneFigure(root, place.figure.id, place.figure.variant) : undefined;
  if (!place.figure || !figure || sceneScrollDriverFor(figure)) return place;
  const progress = progressOf(figure);
  return progress === undefined ? place : { ...place, figure: { ...place.figure, progress } };
}

export interface PlaceKeeper {
  /**
   * Runs `go` now and again whenever the page changes under it (an example
   * loads, the layout is measured again), for `time` milliseconds or until the
   * visitor moves the page: from then on it is theirs.
   */
  settle(go: () => void, time: number): void;
  stop(): void;
}

/**
 * Keeps note of where the reader is inside `root`, and keeps them there when
 * the layout is switched under them: the window crosses a breakpoint, a
 * tablet is turned, the motion preference changes. Each of these lays the page
 * out anew and has its scroll-driven parts measured again, which by itself
 * leaves the page at another place, or at its top.
 *
 * The place is noted once the page has stopped moving, or when the visitor
 * presses something, never while the page scrolls. After a switch the page is
 * taken back to the example that was playing, at the progress it had, to the
 * example the reader was at, to the text block that was being read, or to the
 * same part of the section. The pinned intro keeps its own state (useHeroTimeline).
 * `onNote` is told every place that is noted.
 */
export function keepReadingPlace(root: HTMLElement, onNote?: (place: SavedPlace) => void): PlaceKeeper {
  // The small viewport height does not change while a phone shows or hides its bars: that is not another layout.
  let size = { width: window.innerWidth, height: smallViewportHeight() };
  let reduced = prefersReducedMotion();
  let noted: SavedPlace | null = null;
  // The place the visitor themself came to, while the layout is switched and they do not move the page. A
  // tablet that is turned and turned back returns to it exactly: the places in between are only its images
  // in other layouts, and one layout can show in a row what another shows one below the other.
  let origin: SavedPlace | null = null;
  // True once the page has moved since the place was noted.
  let moved = false;
  // Where the reader was a moment ago, while the page moves, when that was read, and how far the page has come since.
  let passing: SavedPlace | null = null;
  let passedAt = 0;
  let passedTo = 0;
  let passingSoon = 0;
  // The example, or the card of one, that was used last, until the visitor scrolls on.
  let used: HTMLElement | null = null;
  let noting = 0;
  let frame = 0;
  let observer: ResizeObserver | null = null;
  let active: { go: () => void; limit: number; quiet: number; quietTime: number } | null = null;

  // True once the layout has been switched and before anyone was told: the page is laid out anew already.
  // A page zoomed in with two fingers may report the width of the part that is shown: that is no other layout.
  const switched = () => prefersReducedMotion() !== reduced || (window.innerWidth !== size.width && (window.visualViewport?.scale ?? 1) === 1);

  const note = () => {
    window.clearTimeout(noting);
    // While the page is being taken to a place, where it stands is not where the reader is.
    if (active || switched()) return;
    noted = notePlace(root, used);
    moved = false;
    passing = null;
    onNote?.(noted);
  };
  const noteSoon = () => {
    window.clearTimeout(noting);
    noting = window.setTimeout(note, NOTE_DELAY);
  };
  const pass = () => {
    if (active || !moved || switched()) return;
    passing = notePlace(root, used);
    passedAt = performance.now();
    passedTo = window.scrollY;
  };
  const onScroll = () => {
    // While it is being taken to a place, the page is moved from here. And a switch of layout moves it by
    // itself, before anyone is told of the switch: that is not the visitor either.
    if (active || switched()) return;
    moved = true;
    origin = null;
    window.clearTimeout(passingSoon);
    if (!passing || performance.now() - passedAt >= PASSING_DELAY) pass();
    else passingSoon = window.setTimeout(pass, PASSING_REST);
    passedTo = window.scrollY;
    noteSoon();
  };
  // A step that is chosen, or an example that is opened, where scroll does not play it moves nothing, but it is part of the place.
  const onUse = (event: Event) => {
    if (!(event.target instanceof Element)) return;
    const figure = event.target.closest<HTMLElement>("figure[data-scene-id]");
    const card = event.target.closest("[data-example-button]")?.closest<HTMLElement>("[data-example-track]");
    if (!figure && (!card || event.type === "focusin")) return;
    used = figure ?? card ?? null;
    origin = null;
    noteSoon();
  };
  const onScrollInput = (event: Event) => {
    // The arrow keys move a divider that has the focus, not the page.
    if (event instanceof KeyboardEvent && (!SCROLL_KEYS.has(event.key) || event.target instanceof HTMLInputElement)) return;
    used = null;
  };

  // A press may leave the page (a link, a reload key) before the place is noted by itself.
  const noteBeforeLeaving = (event: Event) => {
    // Of the keys, only those that follow a link or are a browser's shortcut: the others scroll or move the focus.
    if (event instanceof KeyboardEvent && event.key !== "Enter" && event.key !== "F5" && !event.metaKey && !event.ctrlKey && !event.altKey) return;
    if (moved) note();
  };

  let lastMove = 0;
  let repeats = 0;
  // Where the page was last put.
  let putTo = 0;
  // A move that is made again and again by the same amount is not arriving (what it aims for does not
  // move with the page after all). The page is left where it is.
  const go = () => {
    if (!active) return;
    const from = window.scrollY;
    active.go();
    putTo = window.scrollY;
    const move = putTo - from;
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
    const { limit, quiet } = active;
    active = null;
    window.clearTimeout(limit);
    window.clearTimeout(quiet);
    window.cancelAnimationFrame(frame);
    observer?.disconnect();
    observer = null;
    root.removeEventListener(SCENE_READY_EVENT, runNextFrame);
    root.removeEventListener(SCENE_BOUND_EVENT, follow);
    ScrollTrigger.removeEventListener("refresh", follow);
    TAKEOVER_INPUTS.forEach((input) => window.removeEventListener(input, release));
    // Where the page stands now is the reader's place in this layout. If it is not where it was put, they have moved on.
    if (Math.abs(window.scrollY - putTo) > 1) origin = null;
    noteSoon();
  }
  function hold(move: () => void, time: number, quietTime: number) {
    release();
    window.clearTimeout(noting);
    lastMove = 0;
    repeats = 0;
    active = { go: move, quietTime, limit: window.setTimeout(release, time), quiet: quietTime > 0 ? window.setTimeout(release, quietTime) : 0 };
    go();
    if (!active) return;
    runNextFrame();
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(follow);
      observer.observe(root);
    }
    root.addEventListener(SCENE_READY_EVENT, runNextFrame);
    root.addEventListener(SCENE_BOUND_EVENT, follow);
    // Measuring the scroll-driven parts again moves the page; it is put back before the next paint.
    ScrollTrigger.addEventListener("refresh", follow);
    TAKEOVER_INPUTS.forEach((input) => window.addEventListener(input, release, { passive: true }));
  }

  // The page was still moving: where it last came to rest is not where the reader is now. Their place
  // cannot be read from the page any more, since its text already stands as the new layout has it.
  const catchUp = () => {
    window.clearTimeout(passingSoon);
    if (active) return;
    if (moved && passing) {
      noted = scrolledOn(passing, passedTo - passing.y);
      moved = false;
    }
    passing = null;
  };
  const onLayoutSwitch = () => {
    // A page that is already being taken to a place goes on to the same place in the new layout.
    if (active) {
      follow();
      return;
    }
    const place = origin ?? noted;
    if (!place) return;
    origin = place;
    hold(() => goToPlace(root, place, LAYOUT_SWITCH_ROUTES), LAYOUT_LIMIT, LAYOUT_QUIET);
  };
  const onResize = () => {
    const next = { width: window.innerWidth, height: smallViewportHeight() };
    if (next.width === size.width && next.height === size.height) return;
    size = next;
    catchUp();
    if (noted && !active) noted = withCurrentProgress(root, noted);
    onLayoutSwitch();
  };
  const onMotion = () => {
    reduced = prefersReducedMotion();
    catchUp();
    onLayoutSwitch();
  };
  const motion = window.matchMedia(REDUCED_MOTION_QUERY);

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener("pointerdown", noteBeforeLeaving, { passive: true });
  window.addEventListener("keydown", noteBeforeLeaving);
  root.addEventListener("click", onUse);
  root.addEventListener("focusin", onUse);
  SCROLL_INPUTS.forEach((input) => window.addEventListener(input, onScrollInput, { passive: true }));
  motion.addEventListener("change", onMotion);

  return {
    settle: (move, time) => hold(move, time, 0),
    stop() {
      release();
      window.clearTimeout(noting);
      window.clearTimeout(passingSoon);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointerdown", noteBeforeLeaving);
      window.removeEventListener("keydown", noteBeforeLeaving);
      root.removeEventListener("click", onUse);
      root.removeEventListener("focusin", onUse);
      SCROLL_INPUTS.forEach((input) => window.removeEventListener(input, onScrollInput));
      motion.removeEventListener("change", onMotion);
    },
  };
}
