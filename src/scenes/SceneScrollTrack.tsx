import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createFollower } from "../motion/follower";
import { REDUCED_MOTION_QUERY } from "../motion/layoutMode";
import { scrollPageTo } from "../motion/scrollPageTo";
import { requestScrollRefresh } from "../motion/scrollRefresh";
import {
  fitsWindow, heldScrollOffset, passingLines, passingProgress, passingScrollOffset, sharedIndex, sharedProgress, sharedTrackProgress, stuckProgress,
} from "../motion/scrollTrack";
import { useMediaQuery } from "../motion/useMediaQuery";
import { smallViewportHeight } from "../motion/viewportHeight";
import { watchScroll } from "../motion/watchScroll";
import { SCENE_BOUND_EVENT, SCENE_READY_EVENT, registerSceneScrollDriver, sceneControllerFor } from "./sceneControllers";
import { SceneStartContext } from "./sceneStart";
import { sceneSizes, type SceneId } from "./scenes.registry";
import styles from "./SceneScrollTrack.module.css";

/** Pixels kept free above and below a held figure. */
const HOLD_MARGIN = 16;

type TrackKind = "hold" | "pass";

/**
 * How a track works now. "hold": its content stays in view while its scenes
 * play. "pass": the scenes play as the content crosses the window. "static":
 * scroll does not drive the scenes and their step buttons do, as with reduced
 * motion or where the content cannot be held.
 */
export type TrackMode = "hold" | "pass" | "static";

interface SceneScrollTrackProps {
  /** The scenes inside, in the order they play. */
  scenes: readonly SceneId[];
  /**
   * "hold" keeps the content in view while its scenes play. Where the content
   * does not fit the window nothing is bound, and the scenes keep their step
   * buttons: a figure taller than the window cannot be followed while it plays.
   * "pass" adds no length to the page: the scenes play as the content crosses
   * the window. Full examples use stepNavigation="in-place" to keep their
   * controls visible when a visitor chooses a step.
   */
  kind?: TrackKind;
  /** In a passing full example, step buttons can animate in place until the page next scrolls. */
  stepNavigation?: "scroll" | "in-place";
  /**
   * False where another track holds these scenes in the current layout. The
   * block is then plain content, in the same elements: a figure inside it stays
   * mounted when the layout changes, with its state and the focus on its controls.
   */
  enabled?: boolean;
  /** Window heights of scroll each scene plays over while the content is held. */
  travel?: number;
  /** Height a figure needs besides its drawing, in rem. It keeps a held figure inside a short window. */
  chrome?: number;
  /**
   * Told the track's mode, the height it is held by and the lowest place it may be held at
   * whenever one of them changes, so a neighbour can be held beside it.
   */
  onMeasure?: (mode: TrackMode, height: number, limit: number) => void;
  className?: string;
  children: ReactNode;
}

/**
 * Binds the scenes inside it to the page's scroll position. Scroll is then the
 * owner of their progress. Step buttons either scroll to their step or, with
 * stepNavigation="in-place", hold the chosen step until the next scroll. The position is read from the layout
 * whenever the page moves, so a change above the block (another language, an
 * example opened) cannot leave it out of step. With reduced motion nothing is
 * bound and the block is laid out as plain content.
 */
export function SceneScrollTrack({ scenes, kind = "hold", stepNavigation = "scroll", enabled = true, travel = 0.85, chrome = 19, onMeasure, className, children }: SceneScrollTrackProps) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const trackRef = useRef<HTMLDivElement>(null);
  const heldRef = useRef<HTMLDivElement>(null);
  const order = useRef(scenes);
  const report = useRef(onMeasure);
  useEffect(() => {
    order.current = scenes;
    report.current = onMeasure;
  });
  const sceneKey = scenes.join(" ");
  const runtime = useRef({ value: 0 });
  const [mode, setMode] = useState<TrackMode>("static");

  // Decides how the track works, before the first paint and whenever its content or the window changes size.
  useLayoutEffect(() => {
    const track = trackRef.current;
    const held = heldRef.current;
    if (!track || !held) return;
    if (reducedMotion || !enabled) {
      setMode("static");
      report.current?.("static", held.offsetHeight, 0);
      return;
    }

    let last = "";
    let again = 0;
    const measure = () => {
      // The content is measured as it would be held: with its figures kept small enough for the window (see the stylesheet).
      if (kind === "hold") track.setAttribute("data-fit", "");
      const full = held.offsetHeight;
      // A figure's note may hang below the window while the figure is held: what has to stay in view
      // ends with its step controls. So a figure is held by its whole height where that fits the
      // window, and otherwise by the part down to its controls.
      const top = held.getBoundingClientRect().top;
      const ends = Array.from(held.querySelectorAll("[data-scene-essential]"), (part) => part.getBoundingClientRect().bottom - top);
      const essential = ends.length > 0 ? Math.min(full, Math.ceil(Math.max(...ends)) + 12) : full;
      const windowHeight = smallViewportHeight();
      const height = fitsWindow(full, windowHeight, HOLD_MARGIN) ? full : essential;
      const next: TrackMode = kind === "pass" ? "pass" : fitsWindow(height, windowHeight, HOLD_MARGIN) ? "hold" : "static";
      // A track near the top of the page starts above the middle of a tall window. It is held where it
      // stands when the page is at its top, not lower: otherwise its scenes would have begun before any scroll.
      const limit = Math.max(0, Math.round(track.getBoundingClientRect().top + window.scrollY));
      // Content that cannot be held gets its full size back.
      track.toggleAttribute("data-fit", next === "hold");
      const key = `${next} ${height} ${full} ${limit}`;
      if (key === last) return;
      last = key;
      track.style.setProperty("--held-height", `${height}px`);
      track.style.setProperty("--hold-limit", `${limit}px`);
      setMode(next);
      report.current?.(next, height, limit);
      // The place the content is held at, or the page's length, has changed.
      requestScrollRefresh();
      // Whoever was told may move the track in answer (a neighbour held beside it). Its place is read once more.
      window.cancelAnimationFrame(again);
      again = window.requestAnimationFrame(measure);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(held);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.cancelAnimationFrame(again);
      track.removeAttribute("data-fit");
      track.style.removeProperty("--held-height");
      track.style.removeProperty("--hold-limit");
      requestScrollRefresh();
    };
  }, [kind, enabled, reducedMotion]);

  useEffect(() => {
    const track = trackRef.current;
    const held = heldRef.current;
    if (!track || !held || mode === "static") return;

    const state = runtime.current;
    const ids = () => order.current;
    const figureOf = (id: SceneId) => held.querySelector<HTMLElement>(`figure[data-scene-id="${id}"]`);
    let current = -1;

    const apply = (value: number) => {
      state.value = value;
      const list = ids();
      const values = sharedProgress(value, list.length);
      const index = sharedIndex(value, list.length);
      list.forEach((id, position) => {
        const figure = figureOf(id);
        if (!figure) return;
        sceneControllerFor(figure)?.setProgress(values[position]);
        // Of several figures in one track, the one in play is marked so the page can let the others recede.
        if (index !== current || !figure.hasAttribute("data-scroll-bound")) {
          figure.setAttribute("data-scroll-bound", "");
          figure.toggleAttribute("data-scroll-current", position === index);
        }
      });
      current = index;
    };

    const follower = createFollower(apply);
    const isHeld = mode === "hold";
    // The two lines a passing figure plays between. They follow the small viewport, so a phone's
    // address bar sliding away does not move them in mid-scroll.
    const passLines = () => {
      const box = !isHeld && held.querySelector("[data-scene-stage]")?.getBoundingClientRect();
      const centre = box ? box.top + box.height / 2 - track.getBoundingClientRect().top : 0;
      return passingLines(smallViewportHeight(), centre);
    };
    let lines = passLines();

    // How far the page is through the track, from where things stand now.
    const read = () => {
      const box = track.getBoundingClientRect();
      if (!isHeld) return passingProgress(box.top, lines.enter, lines.leave);
      const part = held.getBoundingClientRect();
      return stuckProgress(box.top, box.height, part.top, part.height);
    };
    // Choosing a passing example in place keeps its controls and keyboard focus visible.
    // Layout-only notifications must not undo the choice before a visitor moves the page.
    let choice: { y: number; progress: number } | null = null;
    follower.jump(read());
    const unwatch = watchScroll((layoutChanged) => {
      if (layoutChanged) lines = passLines();
      if (choice && Math.abs(window.scrollY - choice.y) < 1) return;
      choice = null;
      follower.to(read());
    });

    const scrollTo = (index: number, progress: number, behavior: ScrollBehavior) => {
      const box = track.getBoundingClientRect();
      const pageTop = box.top + window.scrollY;
      const target = sharedTrackProgress(index, ids().length, progress);
      choice = null;
      const top = isHeld
        ? heldScrollOffset(pageTop, { height: box.height, held: held.offsetHeight, holdAt: Number.parseFloat(getComputedStyle(held).top) || 0 }, target)
        : passingScrollOffset(pageTop, lines.enter, lines.leave, target);
      scrollPageTo(top, behavior);
      // A page that is put somewhere at once shows the scene as it is there, not on its way there.
      if (behavior !== "smooth") follower.jump(read());
    };

    const drivers = new Map<Element, () => void>();
    const bindFigures = () => {
      // A figure that was replaced (a placeholder by its drawing) is let go.
      drivers.forEach((unregister, figure) => {
        if (figure.isConnected) return;
        unregister();
        drivers.delete(figure);
      });
      ids().forEach((id, index) => {
        const figure = figureOf(id);
        if (!figure || drivers.has(figure)) return;
        drivers.set(figure, registerSceneScrollDriver(figure, {
          scrollToProgress: (progress, behavior = "smooth") => scrollTo(index, progress, behavior),
          inPlace: !isHeld && stepNavigation === "in-place" ? {
            selected: () => choice?.progress,
            choose(progress, behavior) {
              choice = { y: window.scrollY, progress };
              const target = sharedTrackProgress(index, ids().length, progress);
              if (behavior === "smooth") follower.to(target);
              else follower.jump(target);
            },
          } : undefined,
        }));
      });
      // A figure whose drawing has just loaded takes the state the page is at.
      current = -1;
      if (!isHeld && !choice) {
        lines = passLines();
        follower.jump(read());
      } else apply(state.value);
    };
    bindFigures();
    track.addEventListener(SCENE_READY_EVENT, bindFigures);
    // Tells whoever keeps the reader's place that these scenes can now be reached by their progress.
    track.dispatchEvent(new CustomEvent(SCENE_BOUND_EVENT, { bubbles: true }));

    return () => {
      track.removeEventListener(SCENE_READY_EVENT, bindFigures);
      drivers.forEach((unregister, figure) => {
        unregister();
        figure.removeAttribute("data-scroll-bound");
        figure.removeAttribute("data-scroll-current");
      });
      follower.kill();
      unwatch();
      state.value = 0;
    };
  }, [mode, sceneKey, stepNavigation]);

  // A drawing that mounts inside a bound track starts at the progress the page is at. Where scroll
  // does not drive it, it keeps its own default.
  const around = useContext(SceneStartContext);
  const startOf = useCallback((id: SceneId) => {
    if (!enabled) return around?.(id);
    const index = order.current.indexOf(id);
    if (index === -1) return undefined;
    // Keep the result as the initial view of the four standalone projects
    // for readers who opt out of scrolling motion. Step buttons remain usable.
    if (mode === "static") return reducedMotion && stepNavigation === "in-place" ? 1 : undefined;
    return sharedProgress(runtime.current.value, order.current.length)[index];
  }, [enabled, around, mode, reducedMotion, stepNavigation]);

  const ratio = Math.max(...scenes.map((id) => sceneSizes[id][1] / sceneSizes[id][0]));
  const style = enabled ? {
    "--track-travel": travel * scenes.length,
    "--scene-ratio": Math.round(ratio * 10000) / 10000,
    "--scene-chrome": `${chrome}rem`,
  } as CSSProperties : undefined;

  return (
    <div
      ref={trackRef}
      className={styles.track}
      data-scroll-track={enabled ? sceneKey : undefined}
      data-track-kind={enabled ? kind : undefined}
      data-scroll-mode={enabled ? mode : undefined}
      style={style}
    >
      <div ref={heldRef} className={className ? `${styles.held} ${className}` : styles.held}>
        <SceneStartContext value={startOf}>{children}</SceneStartContext>
      </div>
      <div className={styles.travel} aria-hidden="true" />
    </div>
  );
}
