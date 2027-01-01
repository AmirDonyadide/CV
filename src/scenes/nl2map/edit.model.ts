import { bounds, polygonPath, type XY } from "../../geometry/polygon.ts";
import { leg, mix, span, type SceneModel } from "../progress.ts";
import { cornerCounts, cornersAt, offsetAmounts, offsetMarksAt, outlineAt, simplifiedPath } from "./simplify.model.ts";

// One invented parcel for the homepage. The main footprint is the one the
// reader can inspect on its own in the simplification chapter.
export const detachedGarage: readonly XY[] = [[18, 156], [106, 156], [106, 224], [18, 224]];
export const detachedPath = polygonPath(detachedGarage);
export const garageBox = bounds(detachedGarage);

export const editModel: SceneModel = (progress) => {
  const select = leg(progress, 0);
  // Both edits run across the last two legs. The middle stop shows the
  // garage partly erased and half of the small offsets already gone.
  const apply = (leg(progress, 1) + leg(progress, 2)) / 2;
  const erase = span(apply, 0, 0.84);
  const amounts = offsetAmounts(apply);
  const corners = cornersAt(amounts);
  const outline = apply === 1 ? simplifiedPath : polygonPath(outlineAt(amounts));
  const edge = mix(garageBox.minX - 2, garageBox.maxX + 2, erase);

  return {
    removal: { "--emphasis": span(select, 0, 0.7) },
    simplification: { "--emphasis": span(select, 0.3, 1) },
    garage: { opacity: 1 - erase },
    hatch: { opacity: select },
    wipe: { x: edge },
    edge: { x1: edge, x2: edge, opacity: 4 * erase * (1 - erase) },
    erased: { opacity: erase },
    walls: { d: outline },
    selected: { d: outline, opacity: select },
    previous: { opacity: span(apply, 0, 0.42) },
    retained: { opacity: span(apply, 0.66, 1) },
    // Both marked corners of each offset ride back to the wall together.
    ...Object.fromEntries(offsetMarksAt(amounts).map(([cx, cy], i) => [
      `offset-${i}`, { cx, cy, opacity: select * amounts[Math.floor(i / 2)] },
    ])),
    count: { text: String(corners) },
    "garage-change": { opacity: erase === 1 ? 1 : 0 },
    "corner-change": { opacity: corners < cornerCounts.detailed ? 1 : 0 },
  };
};
