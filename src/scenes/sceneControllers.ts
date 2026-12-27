import type { SceneId } from "./scenes.registry";

/**
 * The progress interface of one mounted scene. Phase 07 drives it from scroll;
 * the step buttons drive it now.
 */
export interface SceneController {
  readonly id: SceneId;
  /** Progress of the four named stops, in order: 0, 1/3, 2/3 and 1. */
  readonly stops: readonly number[];
  /** Current progress in [0, 1]. */
  getProgress(): number;
  /**
   * Paints the scene at `progress`, clamped to [0, 1]. Synchronous and
   * idempotent: any value can follow any other, forwards or backwards.
   * It cancels a running step animation and never announces a step.
   */
  setProgress(progress: number): void;
}

/**
 * Dispatched on a scene's root element, and bubbling, once its controller is
 * registered. `detail.id` is the scene id. A scene mounts after its drawing has
 * loaded, which can be later than the scroll update that made it the active one.
 */
export const SCENE_READY_EVENT = "scene-ready";

const controllers = new WeakMap<Element, SceneController>();

export function registerSceneController(root: Element, controller: SceneController) {
  controllers.set(root, controller);
  return () => {
    if (controllers.get(root) === controller) controllers.delete(root);
  };
}

/** The controller of a mounted scene, from its root element (`[data-scene-id]`) or any node inside it. */
export function sceneControllerFor(element: Element | null): SceneController | undefined {
  const root = element?.closest("[data-scene-id]");
  return root ? controllers.get(root) : undefined;
}
