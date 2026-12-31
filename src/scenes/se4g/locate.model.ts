import { arriving, leaving, leg, mix, type NodeFrame, type SceneModel } from "../progress.ts";
import { buildings, buildingsInExtent, onStage, regionView, townView, venue, viewTransform, type ValleyView } from "./valley.geometry.ts";

// 2A. From the region to the town beside the venue, then the schematic extent
// and the buildings it touches. The zoom is the only change of scale.

/** Half-length of the venue mark's arms, in valley units. */
export const VENUE_ARM = 12;

/** The view at a share of the way from the region to the town. */
export const viewAt = (approach: number): ValleyView => ({
  focus: [mix(regionView.focus[0], townView.focus[0], approach), mix(regionView.focus[1], townView.focus[1], approach)],
  scale: mix(regionView.scale, townView.scale, approach),
});

/** The buildings in the extent, from west to east, as the river runs: the order they are marked and counted in. */
const inOrder = (() => {
  const inside = buildings.filter((item) => buildingsInExtent.includes(item.id));
  inside.sort((a, b) => a.centre[0] - b.centre[0]);
  return inside.map((item) => item.id);
})();
/** How many of them are marked. A building is marked or it is not: the count never stands between two numbers. */
export const markedCount = (mark: number) => Math.round(mark * inOrder.length);

/** Stops: regional context, approach the town, reveal the scenario extent, mark the buildings it touches. */
export const locateModel: SceneModel = (progress) => {
  const approach = leg(progress, 0);
  const reveal = leg(progress, 1);
  const mark = leg(progress, 2);
  const view = viewAt(approach);
  const [x, y] = onStage(venue, view);
  const marked = markedCount(mark);
  const eachMark: Record<string, NodeFrame> = Object.fromEntries(inOrder.map((id, index) => [`marked-${id}`, { opacity: index < marked ? 1 : 0 }]));
  return {
    ...eachMark,
    map: { transform: viewTransform(view) },
    boundaries: { opacity: 1 - 0.7 * approach },
    "other-venues": { opacity: 1 - approach },
    extent: { opacity: reveal },
    // The name stands under the mark and keeps its distance as the mark grows with the map.
    "venue-label": { "--x": (x - VENUE_ARM * view.scale) / 7.2, "--y": (y + VENUE_ARM * view.scale + 16) / 4.2 },
    "view-region": { opacity: leaving(approach) },
    "view-town": { opacity: arriving(approach) * leaving(mark) },
    marked: { text: String(marked) },
    count: { opacity: arriving(mark) },
    "key-extent": { "--lit": reveal },
    "key-marked": { "--lit": mark },
  };
};

