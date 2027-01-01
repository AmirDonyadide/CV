import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createFollower, type Follower } from "../../motion/follower";
import { REDUCED_MOTION_QUERY, WIDE_LAYOUT_QUERY } from "../../motion/layoutMode";
import { scrollPageTo } from "../../motion/scrollPageTo";
import { fitsWindow, heldProgress, heldScrollOffset, risenProgress, type TrackMetrics } from "../../motion/scrollTrack";
import { useMediaQuery } from "../../motion/useMediaQuery";
import { smallViewportHeight } from "../../motion/viewportHeight";
import { watchScroll } from "../../motion/watchScroll";
import { STEP_STOPS, heldFor, storyAt, type StepIndex } from "./valley.camera";

/** "scroll": the story is held in the window and follows the page. "still": it stands in the page and its three steps are chosen. */
export type StoryMode = "scroll" | "still";

/** The story begins this far below the place its picture is held at, in heights of the window: about half of the drawing is then in view. */
const APPROACH = 0.4;
/** The most of the hold that may pass before the classes come. */
const LONGEST_WAIT = 0.3;
/** Seconds the picture takes to catch up with the page. The stretch is short, so this keeps the camera's move calm. */
const CATCH_UP = 0.5;
/** Pixels a held story keeps free above and below. */
const ROOM = 8;

interface ValleyStoryOptions {
  sectionRef: React.RefObject<HTMLElement | null>;
  /** Shows a moment of the story, 0 to 1. Keep its identity stable. */
  show: (progress: number) => void;
  /** Runs the measurement again when it changes: the text was set in another language. */
  layoutKey: string;
}

/**
 * Lets the page tell the story of the valley. In a wide window the whole frame of the section is held, in a
 * narrow one the drawing with its steps, under a text that scrolls by (`data-story-held`). How far the page is
 * through that hold is read from where things stand, so any way of scrolling, back or forth, fast or slow,
 * arrives at the same picture. Nothing runs while the page rests.
 */
export function useValleyStory({ sectionRef, show, layoutKey }: ValleyStoryOptions) {
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);
  const wide = useMediaQuery(WIDE_LAYOUT_QUERY);
  const [fits, setFits] = useState(true);
  const mode: StoryMode = reduced || !fits ? "still" : "scroll";
  const follower = useRef<Follower | null>(null);

  const heldPart = useCallback(() => sectionRef.current?.querySelector<HTMLElement>(`[data-story-held="${wide ? "frame" : "story"}"]`) ?? null, [sectionRef, wide]);

  // A story that is taller than the window (a phone on its side, very large text) cannot be held in it.
  useLayoutEffect(() => {
    const [section, held] = [sectionRef.current, heldPart()];
    if (!section || !held) return;
    const measure = () => {
      section.style.setProperty("--held-height", `${held.offsetHeight}px`);
      setFits(fitsWindow(held.offsetHeight, smallViewportHeight(), ROOM));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(held);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
      section.style.removeProperty("--held-height");
    };
  }, [sectionRef, heldPart, layoutKey]);

  /**
   * The hold as it is laid out now: the held part moves in the box right around it, which has nothing else in it.
   * It is counted from where a link to the section arrives: that is a little way into the hold, and the first step has
   * to be found there. In a very tall window it is most of the way, and the story may not wait for so long.
   */
  const track = useCallback((): TrackMetrics | null => {
    const [section, held] = [sectionRef.current, heldPart()];
    if (!section || !held?.parentElement) return null;
    const { top, height } = held.parentElement.getBoundingClientRect();
    const holdAt = Number.parseFloat(getComputedStyle(held).top) || 0;
    const arrival = Math.max(0, holdAt - (top - section.getBoundingClientRect().top));
    const wait = Math.min(arrival, LONGEST_WAIT * Math.max(0, height - held.offsetHeight));
    return { top, height: height - wait, held: held.offsetHeight, holdAt: holdAt - wait };
  }, [sectionRef, heldPart]);

  useEffect(() => {
    const following = createFollower(show, CATCH_UP);
    follower.current = following;
    if (mode === "still") {
      // Where nothing moves by itself the section opens on its result, the map.
      following.jump(1);
      return () => following.kill();
    }

    let first = true;
    const update = () => {
      const now = track();
      if (!now) return;
      const progress = storyAt(risenProgress(now, APPROACH * smallViewportHeight()), heldProgress(now));
      // Out of sight the picture is simply put where it belongs.
      const seen = now.top < window.innerHeight && now.top + now.height > 0;
      if (first || !seen) following.jump(progress);
      else following.to(progress);
      first = false;
    };
    update();
    const unwatch = watchScroll(update);
    return () => {
      unwatch();
      following.kill();
    };
  }, [mode, show, track]);

  /** Goes to what a step shows: the page scrolls there, or the picture changes in place. */
  const goTo = useCallback((step: StepIndex) => {
    const stop = STEP_STOPS[step];
    if (mode === "still") {
      if (reduced) follower.current?.jump(stop);
      else follower.current?.to(stop);
      return;
    }
    const now = track();
    if (now) scrollPageTo(heldScrollOffset(now.top + window.scrollY, now, heldFor(stop)), "smooth");
  }, [mode, reduced, track]);

  return { mode, goTo };
}
