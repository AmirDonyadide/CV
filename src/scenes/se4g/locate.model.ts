import { arriving, leaving, leg, mix, type SceneModel } from "../progress.ts";
import { onStage, regionView, townView, venue, viewTransform, type ValleyView } from "./valley.geometry.ts";

// 2A. From the region to the town beside the venue, then the schematic extent
// and the buildings it touches. The zoom is the only change of scale.

/** Half-length of the venue mark's arms, in valley units. */
export const VENUE_ARM = 12;

/** The view at a share of the way from the region to the town. */
export const viewAt = (approach: number): ValleyView => ({
  focus: [mix(regionView.focus[0], townView.focus[0], approach), mix(regionView.focus[1], townView.focus[1], approach)],
  scale: mix(regionView.scale, townView.scale, approach),
});

/** Stops: regional context, approach the town, reveal the scenario extent, mark the buildings it touches. */
export const locateModel: SceneModel = (progress) => {
  const approach = leg(progress, 0);
  const reveal = leg(progress, 1);
  const mark = leg(progress, 2);
  const view = viewAt(approach);
  const [x, y] = onStage(venue, view);
  return {
    map: { transform: viewTransform(view) },
    boundaries: { opacity: 1 - 0.7 * approach },
    "other-venues": { opacity: 1 - approach },
    extent: { opacity: reveal },
    marked: { opacity: mark },
    // The name stands under the mark and keeps its distance as the mark grows with the map.
    "venue-label": { "--x": (x - VENUE_ARM * view.scale) / 7.2, "--y": (y + VENUE_ARM * view.scale + 16) / 4.2 },
    "view-region": { opacity: leaving(approach) },
    "view-town": { opacity: arriving(approach) },
    count: { opacity: mark },
    "key-extent": { opacity: 0.35 + 0.65 * reveal },
    "key-marked": { opacity: 0.35 + 0.65 * mark },
  };
};

