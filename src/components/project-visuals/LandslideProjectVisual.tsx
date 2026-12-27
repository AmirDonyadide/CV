import { resolveEdges, segmentPath } from "../../geometry/geometry";
import type { Locale } from "../../sections/Hero/hero.types";
import { RasterMapPanel } from "./RasterMapPanel";
import { projectVisualCopy } from "./projectVisual.copy";
import { PipelineArrow, ProjectVisualFrame, TechnicalLabel } from "./VisualPrimitives";
import styles from "./ProjectVisual.module.css";

// A decision tree for the Random Forest step: one root, two branches, four
// leaves, mirrored about the centre line of a 112 x 68 drawing.
const treeNodes = Object.fromEntries(
  [
    [56, 6],
    [28, 33],
    [84, 33],
    [12, 61],
    [44, 61],
    [68, 61],
    [100, 61],
  ].map(([x, y], index) => [String(index), { point: { x, y }, radius: 3.5 }]),
);
const treeEdges = resolveEdges(
  treeNodes,
  [
    ["0", "1"],
    ["1", "3"],
    ["1", "4"],
    ["0", "2"],
    ["2", "5"],
    ["2", "6"],
  ].map(([from, to]) => ({ from, to })),
);

export function LandslideProjectVisual({ locale, eager = false }: { locale: Locale; eager?: boolean }) {
  const copy = projectVisualCopy[locale];
  return (
    <ProjectVisualFrame title="BERGAMO / LANDSLIDE" meta={copy.originalPalette}>
      <div className={styles.landslidePipeline} aria-label={copy.pipeline} role="group">
        <RasterMapPanel layer="dtm" locale={locale} eager={eager} />
        <PipelineArrow />
        <div className={styles.modelStage}>
          <div className={styles.variableList}>
            <TechnicalLabel>{copy.variables}</TechnicalLabel>
            <ul>
              {/* Layer names as the project publishes them: identifiers, the same in every language. */}
              {["NDVI", "DUSAF", "SLOPE", "ASPECT", "BUFFERS", "INVENTORY"].map((label) => (
                <li key={label}>{label}</li>
              ))}
            </ul>
          </div>
          <div className={styles.model}>
            <svg viewBox="0 0 112 68" aria-hidden="true" focusable="false">
              {treeEdges.map(
                ({ segment }) => segment && <path key={segmentPath(segment)} d={segmentPath(segment)} fill="none" />,
              )}
              {Object.entries(treeNodes).map(([id, node]) => (
                <circle key={id} cx={node.point.x} cy={node.point.y} r={node.radius} />
              ))}
            </svg>
            <span>{copy.model}</span>
            <small>{copy.qgis}</small>
          </div>
        </div>
        <PipelineArrow />
        <RasterMapPanel layer="susceptibility" locale={locale} />
      </div>
    </ProjectVisualFrame>
  );
}
