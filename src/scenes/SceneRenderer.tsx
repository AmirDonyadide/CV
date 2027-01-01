import { Component, Suspense, use, type ComponentType, type ReactNode } from "react";
import type { Locale } from "../sections/Hero/hero.types";
import type { SceneHeading, SceneProps, SceneVariant } from "./scene.types";
import { SceneFallback } from "./SceneFigure";
import type { SceneId } from "./scenes.registry";

type SceneComponent = ComponentType<SceneProps>;
type SceneModule = { default: SceneComponent };

// One loader per scene. The record is exhaustive: a scene id without a drawing
// does not compile. Each drawing is its own chunk, so a page loads only the
// scenes it shows.
const loaders: Record<SceneId, () => Promise<SceneModule>> = {
  "safe-address": () => import("./safe/AddressDecisionScene"),
  "safe-requests": () => import("./safe/SharedRequestsScene"),
  "safe-precision": () => import("./safe/PrecisionScene"),
  "forecast-linked": () => import("./forecast/LinkedViewsScene"),
  "forecast-inspect": () => import("./forecast/InspectScene"),
  "forecast-compare": () => import("./forecast/CompareMetricsScene"),
  "nl2map-edit": () => import("./nl2map/CombinedEditScene"),
  "nl2map-remove": () => import("./nl2map/RemoveGarageScene"),
  "nl2map-simplify": () => import("./nl2map/SimplifyFootprintScene"),
  "nl2map-aggregate": () => import("./nl2map/AggregateFootprintsScene"),
  "se4g-locate": () => import("./se4g/LocateVenueScene"),
  "se4g-compare": () => import("./se4g/CompareLayersScene"),
  "se4g-indicator": () => import("./se4g/LinkIndicatorScene"),
  "landslide-profile": () => import("./landslide/TerrainProfileScene"),
  "landslide-layers": () => import("./landslide/AlignLayersScene"),
  "landslide-exposure": () => import("./landslide/ExposureScene"),
  "landsat-ndvi": () => import("./additional/NdviScene"),
  "layeralterator-mask": () => import("./additional/PolygonMaskScene"),
  "poliyoga-reflow": () => import("./additional/ReflowScene"),
  "classifier-sort": () => import("./additional/ClassifierScene"),
};

/** A drawing that is loading or has loaded. A preload and a render share the entry. */
interface SceneLoad {
  promise: Promise<SceneComponent>;
  component?: SceneComponent;
}

const loads = new Map<SceneId, SceneLoad>();

function sceneLoad(id: SceneId): SceneLoad {
  const known = loads.get(id);
  if (known) return known;

  // A rejected promise stays in its entry until the error has been shown. Dropping it from
  // inside the promise would hand the render that waits on it a fresh one, again and again.
  const load: SceneLoad = {
    promise: loaders[id]().then((module) => {
      load.component = module.default;
      return module.default;
    }),
  };
  loads.set(id, load);
  return load;
}

/** Forgets a drawing that failed to load, so the next time the scene is mounted it is fetched again. */
function forgetFailedScene(id: SceneId) {
  if (!loads.get(id)?.component) loads.delete(id);
}

/**
 * Loads a scene's drawing. Once this has resolved, the scene renders in the
 * same pass as the page around it, without its placeholder.
 */
export function loadScene(id: SceneId): Promise<void> {
  return sceneLoad(id).promise.then(() => undefined);
}

/** Starts loading a scene before it is rendered, for a drawing that will be visible at once. */
export function preloadScene(id: SceneId) {
  void loadScene(id).catch(() => {
    // The failure is reported when the scene is rendered.
  });
}

function LoadedScene({ id, ...props }: SceneProps & { id: SceneId }) {
  const load = sceneLoad(id);
  // Only a drawing that is still loading suspends; a loaded one never shows its placeholder.
  const Scene = load.component ?? use(load.promise);
  return <Scene {...props} />;
}

/** Keeps a drawing that fails from taking the page around it down. */
export class SceneBoundary extends Component<{ fallback: ReactNode; onError?: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

interface SceneSlotProps {
  id: SceneId;
  locale: Locale;
  heading: SceneHeading;
}

function SceneSlot({ id, locale, heading, variant }: SceneSlotProps & { variant: SceneVariant }) {
  return (
    <SceneBoundary
      key={id}
      onError={() => forgetFailedScene(id)}
      fallback={<SceneFallback id={id} locale={locale} variant={variant} heading={heading} failed />}
    >
      <Suspense fallback={<SceneFallback id={id} locale={locale} variant={variant} heading={heading} />}>
        <LoadedScene id={id} locale={locale} variant={variant} heading={heading} />
      </Suspense>
    </SceneBoundary>
  );
}

/** A preview follows the scroll position or shows its result with reduced motion. */
export function ScenePreview(props: SceneSlotProps) {
  return <SceneSlot {...props} variant="preview" />;
}

/** A scene as a full example: the drawing with four step buttons, step text and a note. */
export function SceneExample(props: SceneSlotProps) {
  return <SceneSlot {...props} variant="full" />;
}
