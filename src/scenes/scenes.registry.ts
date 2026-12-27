import type { AdditionalProjectId } from "../sections/AdditionalWork/additionalWork.types";
import type { ProjectSlug } from "../sections/SelectedWork/selectedWork.types";

/**
 * The thirteen project illustrations. Ids are stable and independent of the
 * page language: they name DOM nodes, deep links and the scene controllers.
 */
export const sceneIds = [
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

/** Short code shown beside a scene title. */
export const sceneCodes: Record<SceneId, string> = {
  "nl2map-remove": "1A",
  "nl2map-simplify": "1B",
  "nl2map-aggregate": "1C",
  "se4g-locate": "2A",
  "se4g-compare": "2C",
  "se4g-indicator": "2B",
  "landslide-profile": "3B",
  "landslide-layers": "3A",
  "landslide-exposure": "3C",
  "landsat-ndvi": "04",
  "layeralterator-mask": "05",
  "poliyoga-reflow": "06",
  "classifier-sort": "07",
};

/** Chapter order of each case study. The first chapter is the page's hero. */
export const caseStudyChapters: Record<ProjectSlug, readonly [SceneId, SceneId, SceneId]> = {
  nl2map: ["nl2map-remove", "nl2map-simplify", "nl2map-aggregate"],
  se4g: ["se4g-locate", "se4g-compare", "se4g-indicator"],
  landslide: ["landslide-profile", "landslide-layers", "landslide-exposure"],
};

/** The one scene each featured project shows on the homepage. */
export const homePreviews: Record<ProjectSlug, SceneId> = {
  nl2map: "nl2map-remove",
  se4g: "se4g-indicator",
  landslide: "landslide-layers",
};

/** The scene of each Additional Work project. */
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
