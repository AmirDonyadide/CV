import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "../motion/loadGsap";
import { collectNodes, nodeProps, paintFrame } from "./paint";
import { SCENE_STOPS, clampProgress, nearestStop, type SceneModel, type StopIndex } from "./progress";
import { SCENE_READY_EVENT, registerSceneController } from "./sceneControllers";
import type { SceneId } from "./scenes.registry";

interface UseSceneOptions {
  id: SceneId;
  /** The scene's frame for any progress value. Keep its identity stable between renders. */
  model: SceneModel;
  /** Progress of the first render. */
  initialProgress: number;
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
  /** Moves to a stop: animated, or at once when the visitor prefers reduced motion. */
  goToStop: (index: StopIndex) => void;
}

/** Seconds for a move between stops: a fixed part plus a part that grows with the distance. */
const stepDuration = (distance: number) => 0.4 + distance * 1.5;

/**
 * Runs one scene. React renders the scene once, at `initialProgress`; after
 * that the painter writes attribute values straight to the DOM, so a progress
 * change never re-renders the drawing. Only the nearest stop is React state.
 */
export function useScene({ id, model, initialProgress }: UseSceneOptions): SceneHandle {
  const rootRef = useRef<HTMLElement>(null);
  const [firstFrame] = useState(() => model(clampProgress(initialProgress)));
  const [stop, setStop] = useState<StopIndex>(() => nearestStop(initialProgress));
  const runtime = useRef({
    model,
    progress: clampProgress(initialProgress),
    stop: nearestStop(initialProgress),
    nodes: new Map() as ReturnType<typeof collectNodes>,
    written: new Map<string, string>(),
    tween: null as gsap.core.Tween | null,
  });

  const paint = useCallback((progress: number) => {
    const state = runtime.current;
    state.progress = progress;
    paintFrame(state.nodes, state.written, state.model(progress));
  }, []);

  const stopTween = useCallback(() => {
    runtime.current.tween?.kill();
    runtime.current.tween = null;
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const state = runtime.current;
    state.nodes = collectNodes(root);
    state.written.clear();
    paint(state.progress);

    const unregister = registerSceneController(root, {
      id,
      stops: SCENE_STOPS,
      getProgress: () => state.progress,
      setProgress: (value) => {
        stopTween();
        const progress = clampProgress(value);
        paint(progress);
        const nearest = nearestStop(progress);
        if (nearest !== state.stop) {
          state.stop = nearest;
          setStop(nearest);
        }
      },
    });

    // Tells whoever drives scenes from outside (scroll, in Phase 07) that this one can now be set.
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

  const goToStop = useCallback((index: StopIndex) => {
    const state = runtime.current;
    const target = SCENE_STOPS[index];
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

  const bind = useCallback((key: string) => nodeProps(key, firstFrame[key]), [firstFrame]);
  const bindHtml = useCallback((key: string) => nodeProps(key, firstFrame[key], true), [firstFrame]);

  return { rootRef, bind, bindHtml, stop, goToStop };
}
