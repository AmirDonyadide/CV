import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { gsap } from "../motion/loadGsap";
import { collectNodes, nodeProps, paintFrame } from "./paint";
import { SCENE_STOPS, clampProgress, nearestStop, round, type SceneModel, type StopIndex } from "./progress";
import { SCENE_READY_EVENT, registerSceneController, sceneScrollDriverFor } from "./sceneControllers";
import { SceneStartContext } from "./sceneStart";
import type { SceneId } from "./scenes.registry";

interface UseSceneOptions {
  id: SceneId;
  /** The scene's frame for any progress value. Keep its identity stable between renders. */
  model: SceneModel;
  /** Progress of the first render, unless the place the scene is mounted in names another (see SceneStartContext). */
  initialProgress: number;
  /** Told the progress of every frame that is painted, for a control outside the drawing that shows the same state. */
  onPaint?: (progress: number) => void;
}

export interface SceneHandle {
  /** Attach to the scene's root element; painted nodes are looked up inside it. */
  rootRef: React.RefObject<HTMLElement | null>;
  /** First-render props of a painted SVG node. */
  bind: (key: string) => Record<string, unknown>;
  /** First-render props of a painted HTML node. */
  bindHtml: (key: string) => Record<string, unknown>;
  /** The stop nearest to the current progress. */
  stop: StopIndex;
  /**
   * Moves to a stop. A scene driven by scroll asks the page to scroll there; any
   * other scene animates, or changes at once when the visitor prefers reduced motion.
   */
  goToStop: (index: StopIndex) => void;
  /**
   * Moves to a stop like `goToStop`, unless the visitor has already chosen a step:
   * for a scene that shows a later state by itself when it first comes into view.
   */
  openAt: (index: StopIndex) => void;
}

/** Seconds for a move between stops: a fixed part plus a part that grows with the distance. */
const stepDuration = (distance: number) => 0.4 + distance * 1.5;

/**
 * Runs one scene. React renders the scene once, at `initialProgress`; after
 * that the painter writes attribute values straight to the DOM, so a progress
 * change never re-renders the drawing. Only the nearest stop is React state.
 */
export function useScene({ id, model, initialProgress, onPaint }: UseSceneOptions): SceneHandle {
  const rootRef = useRef<HTMLElement>(null);
  // A scene that mounts where scroll already drives it starts at the progress the page is at.
  const startOf = useContext(SceneStartContext);
  const [start] = useState(() => clampProgress(startOf?.(id) ?? initialProgress));
  const [firstFrame] = useState(() => model(start));
  const [stop, setStop] = useState<StopIndex>(() => nearestStop(start));
  const runtime = useRef({
    model,
    progress: start,
    stop: nearestStop(start),
    nodes: new Map() as ReturnType<typeof collectNodes>,
    written: new Map<string, string>(),
    tween: null as gsap.core.Tween | null,
    shown: "",
    // The element that draws the progress line.
    meter: null as HTMLElement | null,
    // True once the visitor has chosen a step.
    chosen: false,
    onPaint,
  });

  const paint = useCallback((progress: number) => {
    const state = runtime.current;
    state.progress = progress;
    paintFrame(state.nodes, state.written, state.model(progress));
    // The figure draws its progress line from this value. It is set on the line itself: set on the
    // figure, every node of the drawing would have its style worked out again on every frame.
    const shown = String(round(progress));
    if (shown !== state.shown) {
      state.shown = shown;
      state.meter?.style.setProperty("--scene-progress", shown);
    }
    state.onPaint?.(progress);
  }, []);

  useEffect(() => {
    runtime.current.onPaint = onPaint;
    onPaint?.(runtime.current.progress);
  }, [onPaint]);

  const stopTween = useCallback(() => {
    runtime.current.tween?.kill();
    runtime.current.tween = null;
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const state = runtime.current;
    state.nodes = collectNodes(root);
    state.meter = root.querySelector<HTMLElement>("[data-scene-meter]");
    state.written.clear();
    state.shown = "";
    paint(state.progress);

    const unregister = registerSceneController(root, {
      id,
      stops: SCENE_STOPS,
      getProgress: () => state.progress,
      setProgress: (value) => {
        stopTween();
        const progress = clampProgress(value);
        // A driver may repeat a value on every frame (a finished scene beside one that plays): nothing is worked out twice.
        if (progress !== state.progress) paint(progress);
        const nearest = nearestStop(progress);
        if (nearest !== state.stop) {
          state.stop = nearest;
          setStop(nearest);
        }
      },
    });

    // Tells whoever drives scenes from outside (a scroll track) that this one can now be set.
    root.dispatchEvent(new CustomEvent(SCENE_READY_EVENT, { bubbles: true, detail: { id } }));

    return () => {
      unregister();
      stopTween();
    };
  }, [id, paint, stopTween]);

  // A new model (another language formats its numbers differently) repaints the current state.
  useEffect(() => {
    const state = runtime.current;
    if (state.model === model) return;
    state.model = model;
    paint(state.progress);
  }, [model, paint]);

  const moveToStop = useCallback((index: StopIndex) => {
    const state = runtime.current;
    const target = SCENE_STOPS[index];
    // A passing example can move without taking the step buttons out of view.
    const driver = sceneScrollDriverFor(rootRef.current);
    if (driver) {
      if (driver.inPlace) driver.inPlace.choose(target, "smooth");
      else driver.scrollToProgress(target);
      return;
    }
    stopTween();
    state.stop = index;
    setStop(index);

    const distance = Math.abs(target - state.progress);
    if (distance < 0.001 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(target);
      return;
    }

    // Each leg of a model eases in and out by itself, so the progress value moves at a constant rate.
    const holder = { value: state.progress };
    state.tween = gsap.to(holder, {
      value: target,
      duration: stepDuration(distance),
      ease: "none",
      onUpdate: () => paint(holder.value),
      onComplete: () => {
        state.tween = null;
        // The tween's last value is rounded; the scene rests on the stop itself.
        paint(target);
      },
    });
  }, [paint, stopTween]);

  const goToStop = useCallback((index: StopIndex) => {
    runtime.current.chosen = true;
    moveToStop(index);
  }, [moveToStop]);
  const openAt = useCallback((index: StopIndex) => {
    if (!runtime.current.chosen) moveToStop(index);
  }, [moveToStop]);

  const bind = useCallback((key: string) => nodeProps(key, firstFrame[key]), [firstFrame]);
  const bindHtml = useCallback((key: string) => nodeProps(key, firstFrame[key], true), [firstFrame]);

  return { rootRef, bind, bindHtml, stop, goToStop, openAt };
}
