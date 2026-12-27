import { arrowPath, point, rectangleAnchor, segmentPath, polylinePath } from "../../geometry/geometry";
import {
  classifierImages,
  classifierBaseline,
  classifierMatrix,
  classifierNodes,
  classifierConnections,
  landsatBaseline,
  landsatGrid,
  landsatOutput,
  landsatOutputAnchor,
  landsatOutputGap,
  sliderBaseline,
  sliderRows,
  yogaCard,
  yogaDatabaseX,
  yogaPanel,
  yogaOutput,
  yogaWindow,
} from "./additional.geometry";
import type { AdditionalProjectId } from "./additionalWork.types";
import styles from "./AdditionalWork.module.css";

interface AdditionalWorkVisualProps {
  id: AdditionalProjectId;
  label: string;
  steps: string[];
  title: string;
}

// Connectors end in the open chevron the other diagrams use. It is drawn as
// geometry, so these drawings carry no marker, no definitions and no ids.
const connector = (start: { x: number; y: number }, end: { x: number; y: number }) =>
  arrowPath({ start, end }, 8, 4.5);

function LandsatVisual() {
  return (
    <g>
      <g className={styles.layerStack}>
        <path d="m64 100 62-32 62 32-62 32Z" />
        <path d="m64 118 62-32 62 32-62 32Z" />
        <path d="m64 136 62-32 62 32-62 32Z" />
      </g>
      <path
        className={styles.connector}
        d={connector({ x: 194, y: landsatBaseline }, { x: landsatGrid.x - 10, y: landsatBaseline })}
      />
      <g className={styles.pixelGrid} transform={`translate(${landsatGrid.x} ${landsatGrid.y})`}>
        {Array.from({ length: 25 }, (_, index) => (
          <rect key={index} x={(index % 5) * 15} y={Math.floor(index / 5) * 15} width="10" height="10" />
        ))}
      </g>
      <path
        className={styles.connector}
        d={connector(
          { x: landsatGrid.x + landsatGrid.width + 16, y: landsatBaseline },
          { x: landsatOutputAnchor.x - landsatOutputGap, y: landsatOutputAnchor.y },
        )}
      />
      <path className={styles.outputShape} d={`${polylinePath(landsatOutput)}Z`} />
      {/* The curve keeps the same 12 units to both edges of the tilted sheet. */}
      <path className={styles.accentPath} d={`M416 ${landsatBaseline + 21}c16-6 20-31 37-32 15 0 18 19 27 23`} />
    </g>
  );
}

function LayerAlteratorVisual() {
  return (
    <g>
      <g className={styles.pixelGrid} transform="translate(56 66)">
        {Array.from({ length: 36 }, (_, index) => (
          <rect key={index} x={(index % 6) * 17} y={Math.floor(index / 6) * 17} width="12" height="12" />
        ))}
      </g>
      <path className={styles.maskShape} d="m82 82 64-9 31 50-42 39-70-22Z" />
      <path className={styles.connector} d={connector({ x: 184, y: sliderBaseline }, { x: 262, y: sliderBaseline })} />
      <g className={styles.ruleLines} transform="translate(278 0)">
        {sliderRows.map((node) => (
          <path key={node.y} d={`M0 ${node.y}h92`} />
        ))}
        {sliderRows.map((node) => (
          <circle key={node.y} cx={node.x} cy={node.y} r="4" />
        ))}
      </g>
      <path className={styles.connector} d={connector({ x: 385, y: sliderBaseline }, { x: 439, y: sliderBaseline })} />
      <g className={styles.pixelGrid} transform="translate(452 66)">
        {Array.from({ length: 36 }, (_, index) => (
          <rect
            key={index}
            className={index === 15 || index === 16 || index === 21 || index === 22 ? styles.pixelActive : undefined}
            x={(index % 6) * 17}
            y={Math.floor(index / 6) * 17}
            width="12"
            height="12"
          />
        ))}
      </g>
    </g>
  );
}

function PoliYogaVisual() {
  return (
    <g>
      <rect className={styles.browserFrame} {...yogaWindow} rx="2" />
      <path className={styles.guide} d={`M${yogaWindow.x} 87h${yogaWindow.width}`} />
      <circle className={styles.node} cx="78" cy="75" r="3" />
      <circle className={styles.node} cx="90" cy="75" r="3" />
      <circle className={styles.node} cx="102" cy="75" r="3" />
      {/* Profile card, content panel and database sit 41 units inside the window on both sides. */}
      <rect className={styles.panel} x={yogaCard.x} y={yogaCard.y} width={yogaCard.width} height={yogaCard.height} />
      <circle className={styles.accentNode} cx={yogaCard.x + 27} cy={yogaCard.y + 24} r="11" />
      <path className={styles.guide} d={`M${yogaCard.x + 48} 119h45M${yogaCard.x + 48} 133h34M${yogaCard.x + 48} 147h52`} />
      <rect className={styles.panel} {...yogaPanel} />
      <path className={styles.guide} d={`M${yogaPanel.x + 18} 122h102M${yogaPanel.x + 18} 138h72M${yogaPanel.x + 18} 154h89`} />
      <g transform={`translate(${yogaDatabaseX} ${yogaOutput.y - 27.5})`}>
        <ellipse className={styles.database} cx="44" cy="7" rx="38" ry="7" />
        <path className={styles.database} d="M6 7v34c0 4 17 7 38 7s38-3 38-7V7M6 24c0 4 17 7 38 7s38-3 38-7" />
      </g>
      <path
        className={styles.connector}
        d={connector(yogaOutput, { x: yogaDatabaseX - 1, y: yogaOutput.y })}
      />
    </g>
  );
}

function ClassifierVisual() {
  return (
    <g>
      <g className={styles.imageTiles} transform={`translate(${point(classifierImages)})`}>
        <rect x="0" y="0" width="48" height="48" />
        <rect x="58" y="0" width="48" height="48" />
        <rect x="0" y="58" width="48" height="48" />
        <rect x="58" y="58" width="48" height="48" />
        <path d="M10 36h28l-5-16H16Z M14 36v6M34 36v6" />
        <path d="M68 95h28l-5-16H74Z M72 95v6M92 95v6" />
      </g>
      <path
        className={styles.connector}
        d={connector(
          { x: rectangleAnchor(classifierImages, "right").x + 13, y: classifierBaseline },
          { x: classifierNodes["0-1"].point.x - classifierNodes["0-1"].radius - 15, y: classifierBaseline },
        )}
      />
      <g className={styles.modelNodes}>
        {classifierConnections.map(
          ({ segment }) => segment && <path key={segmentPath(segment)} d={segmentPath(segment)} />,
        )}
        {Object.entries(classifierNodes).map(([id, node]) => (
          <circle
            key={id}
            data-node-id={id}
            className={id === "2-1" ? styles.accentNode : undefined}
            cx={node.point.x}
            cy={node.point.y}
            r={node.radius}
          />
        ))}
      </g>
      <path
        className={styles.connector}
        d={connector(
          { x: classifierNodes["3-1"].point.x + classifierNodes["3-1"].radius + 12, y: classifierBaseline },
          { x: classifierMatrix.x - 17, y: classifierBaseline },
        )}
      />
      <g className={styles.matrix} transform={`translate(${point(classifierMatrix)})`}>
        <rect x="0" y="0" width="92" height="92" />
        <path d="M46 0v92M0 46h92" />
        <rect className={styles.matrixActive} x="5" y="5" width="36" height="36" />
        <rect className={styles.matrixActive} x="51" y="51" width="36" height="36" />
      </g>
    </g>
  );
}

export function AdditionalWorkVisual({ id, label, steps, title }: AdditionalWorkVisualProps) {
  return (
    <figure className={styles.visual} aria-label={`${label}: ${title}`}>
      <figcaption>{label}</figcaption>
      {/* The drawing is an illustration; the figure's label and the numbered
          steps below carry its content. */}
      <svg viewBox="0 0 620 238" aria-hidden="true" focusable="false">
        {id === "landsat" && <LandsatVisual />}
        {id === "layeralterator" && <LayerAlteratorVisual />}
        {id === "poliyoga" && <PoliYogaVisual />}
        {id === "classifier" && <ClassifierVisual />}
      </svg>
      <ol className={styles.previewSteps}>
        {steps.map((step, index) => (
          <li key={step}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            {step}
          </li>
        ))}
      </ol>
    </figure>
  );
}
