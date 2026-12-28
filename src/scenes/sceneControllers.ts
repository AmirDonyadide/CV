import type { SceneId } from "./scenes.registry";

/**
 * The progress interface of one mounted scene. Scroll drives it where a scene
 * is bound to a scroll track; its step buttons drive it everywhere else.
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

/**
 * What moves a scene from scroll. While a scene has a driver, scroll is the
 * only owner of its progress: a step button does not animate the scene itself
 * but asks the driver to take the page to where the scene shows that step.
 */
export interface SceneScrollDriver {
  /** Scrolls the page to the position at which the scene shows `progress`. */
  scrollToProgress(progress: number, behavior?: ScrollBehavior): void;
}

const drivers = new WeakMap<Element, SceneScrollDriver>();

export function registerSceneScrollDriver(root: Element, driver: SceneScrollDriver) {
  drivers.set(root, driver);
  return () => {
    if (drivers.get(root) === driver) drivers.delete(root);
  };
}

/** The scroll driver of a mounted scene, from its root element or any node inside it; undefined where scroll does not drive it. */
export function sceneScrollDriverFor(element: Element | null): SceneScrollDriver | undefined {
  const root = element?.closest("[data-scene-id]");
  return root ? drivers.get(root) : undefined;
}

/** A scene that scroll is in the middle of playing: which one, and how far it is. */
export interface PlayingScene {
  id: SceneId;
  variant: string;
  progress: number;
}

/**
 * The scene that scroll is playing in the window now, if there is one: it is
 * on screen, scroll drives it, and it is neither at its first state nor at its
 * last. The page's layout is about to change (another language); afterwards
 * `resumePlayingScene` takes the page back to the place where that scene shows
 * the same progress, which a scroll offset alone would not do.
 */
export function playingScene(): PlayingScene | null {
  for (const figure of document.querySelectorAll<HTMLElement>("figure[data-scene-id]")) {
    const controller = controllers.get(figure);
    if (!controller || !drivers.has(figure)) continue;
    const progress = controller.getProgress();
    if (!(progress > 0 && progress < 1)) continue;
    const box = figure.getBoundingClientRect();
    if (box.bottom <= 0 || box.top >= window.innerHeight) continue;
    return { id: controller.id, variant: figure.dataset.sceneVariant ?? "", progress };
  }
  return null;
}

/** Frames for which a resumed scene is kept at its progress while the new layout settles under it. */
const RESUME_FRAMES = 20;
const TAKEOVER_INPUTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const;

function scrollDriverOf(scene: PlayingScene): SceneScrollDriver | undefined {
  for (const figure of document.querySelectorAll<HTMLElement>(`figure[data-scene-id="${scene.id}"]`)) {
    if ((figure.dataset.sceneVariant ?? "") !== scene.variant) continue;
    const driver = drivers.get(figure);
    if (driver) return driver;
  }
  return undefined;
}

/**
 * Scrolls, at once, to where a scene shows the progress it had. Returns false
 * when scroll does not drive that scene (it is not on the page, or not bound yet).
 */
export function showPlayingScene(scene: PlayingScene): boolean {
  const driver = scrollDriverOf(scene);
  if (!driver) return false;
  driver.scrollToProgress(scene.progress, "auto");
  return true;
}

/**
 * Scrolls to where a scene that was playing shows the progress it had. Returns
 * false when it is no longer driven by scroll. A new layout settles over a few
 * frames (a held figure is measured again and its neighbours follow), so the
 * page is kept at that place for as long, unless the visitor moves it.
 */
export function resumePlayingScene(scene: PlayingScene): boolean {
  if (!showPlayingScene(scene)) return false;

  let left = RESUME_FRAMES;
  let frame = 0;
  const stop = () => {
    window.cancelAnimationFrame(frame);
    TAKEOVER_INPUTS.forEach((input) => window.removeEventListener(input, stop));
  };
  const keep = () => {
    const current = scrollDriverOf(scene);
    left -= 1;
    if (!current || left < 0) {
      stop();
      return;
    }
    current.scrollToProgress(scene.progress, "auto");
    frame = window.requestAnimationFrame(keep);
  };
  TAKEOVER_INPUTS.forEach((input) => window.addEventListener(input, stop, { passive: true }));
  frame = window.requestAnimationFrame(keep);
  return true;
}
