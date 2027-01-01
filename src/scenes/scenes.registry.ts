import type { AdditionalProjectId } from "../sections/AdditionalWork/additionalWork.types";
import type { ProjectSlug } from "../sections/SelectedWork/selectedWork.types";

/**
 * The project illustrations. Ids are stable and independent of the
 * page language: they name DOM nodes, deep links and the scene controllers.
 */
export const sceneIds = [
  "safe-address",
  "safe-requests",
  "safe-precision",
  "forecast-linked",
  "forecast-inspect",
  "forecast-compare",
  "nl2map-edit",
  "nl2map-remove",
  "nl2map-simplify",
  "nl2map-aggregate",
  "se4g-locate",
  "se4g-compare",
  "se4g-indicator",
  "landslide-profile",
  "landslide-layers",
  "landslide-exposure",
  "landsat-ndvi",
  "layeralterator-mask",
  "poliyoga-reflow",
  "classifier-sort",
] as const;

export type SceneId = (typeof sceneIds)[number];

/** Chapter order of each case study. The first chapter is the page's hero. */
export const caseStudyChapters: Record<ProjectSlug, readonly [SceneId, SceneId, SceneId]> = {
  "safe-geocoding": ["safe-address", "safe-requests", "safe-precision"],
  "forecast-sites": ["forecast-linked", "forecast-inspect", "forecast-compare"],
  nl2map: ["nl2map-remove", "nl2map-simplify", "nl2map-aggregate"],
  se4g: ["se4g-locate", "se4g-compare", "se4g-indicator"],
  landslide: ["landslide-profile", "landslide-layers", "landslide-exposure"],
};

/** The chapter shown for each case study on the Projects page. */
export const projectPreviews: Record<ProjectSlug, SceneId> = {
  "safe-geocoding": "safe-address",
  "forecast-sites": "forecast-linked",
  nl2map: "nl2map-remove",
  se4g: "se4g-indicator",
  landslide: "landslide-layers",
};

/** Selected Work combines two edits on one lot. The case study teaches them separately. */
export const homePreviews: Record<ProjectSlug, SceneId> = { ...projectPreviews, nl2map: "nl2map-edit" };

/** The scene of each project that has no case study. */
export const additionalScenes: Record<AdditionalProjectId, SceneId> = {
  landsat: "landsat-ndvi",
  layeralterator: "layeralterator-mask",
  poliyoga: "poliyoga-reflow",
  classifier: "classifier-sort",
};

/**
 * The module of each scene's drawing, relative to this folder. The scene
 * renderer loads a drawing by it, and the build preloads the first chapter of
 * a case study by it, so the page's opening illustration arrives with the page.
 */
export const sceneModules: Record<SceneId, string> = {
  "safe-address": "safe/AddressDecisionScene",
  "safe-requests": "safe/SharedRequestsScene",
  "safe-precision": "safe/PrecisionScene",
  "forecast-linked": "forecast/LinkedViewsScene",
  "forecast-inspect": "forecast/InspectScene",
  "forecast-compare": "forecast/CompareMetricsScene",
  "nl2map-edit": "nl2map/CombinedEditScene",
  "nl2map-remove": "nl2map/RemoveGarageScene",
  "nl2map-simplify": "nl2map/SimplifyFootprintScene",
  "nl2map-aggregate": "nl2map/AggregateFootprintsScene",
  "se4g-locate": "se4g/LocateVenueScene",
  "se4g-compare": "se4g/CompareLayersScene",
  "se4g-indicator": "se4g/LinkIndicatorScene",
  "landslide-profile": "landslide/TerrainProfileScene",
  "landslide-layers": "landslide/AlignLayersScene",
  "landslide-exposure": "landslide/ExposureScene",
  "landsat-ndvi": "additional/NdviScene",
  "layeralterator-mask": "additional/PolygonMaskScene",
  "poliyoga-reflow": "additional/ReflowScene",
  "classifier-sort": "additional/ClassifierScene",
};

/** Anchor of a scene's figure, used by chapter links and deep links. */
export const sceneAnchor = (id: SceneId) => `scene-${id}`;

/** Width and height of each drawing, in its own units. The stage keeps this ratio before the drawing loads. */
export const sceneSizes: Record<SceneId, readonly [width: number, height: number]> = {
  "safe-address": [720, 440],
  "safe-requests": [720, 440],
  "safe-precision": [720, 440],
  "forecast-linked": [720, 430],
  "forecast-inspect": [720, 430],
  "forecast-compare": [720, 430],
  "nl2map-edit": [720, 360],
  "nl2map-remove": [720, 400],
  "nl2map-simplify": [720, 400],
  "nl2map-aggregate": [720, 400],
  "se4g-locate": [720, 420],
  "se4g-compare": [720, 420],
  "se4g-indicator": [720, 420],
  "landslide-profile": [720, 500],
  "landslide-layers": [720, 400],
  "landslide-exposure": [720, 400],
  "landsat-ndvi": [720, 280],
  "layeralterator-mask": [720, 400],
  "poliyoga-reflow": [720, 440],
  "classifier-sort": [720, 380],
};

/**
 * The same for a figure narrower than 31rem, of the drawings whose parts stand beside each other in a wide
 * figure and below each other in a narrow one. The other drawings keep their proportions at every width.
 */
export const narrowSceneSizes: Partial<Record<SceneId, readonly [width: number, height: number]>> = {
  "safe-address": [360, 585],
  "safe-requests": [360, 570],
  "safe-precision": [360, 500],
  "forecast-linked": [360, 540],
  "forecast-inspect": [360, 540],
  "forecast-compare": [360, 540],
};
