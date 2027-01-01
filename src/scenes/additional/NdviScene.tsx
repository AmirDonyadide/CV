import { useId, useMemo, type CSSProperties } from "react";
import { formatNumber } from "../../i18n/formatNumber";
import { ndviCopy } from "../copy/landsat-ndvi.copy";
import { readings } from "../copy/readings.copy";
import { Reading, Readings } from "../Reading";
import { fillSceneCopy, type SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import {
  FOLLOWED, GRID_SPAN, NDVI_GRID, bandCells, bandColour, cellOrigin, followedCell, followedIndex, indexCells, indexColour, ndviModel,
} from "./ndvi.model";
import styles from "../Scene.module.css";

const SIZE = NDVI_GRID.cell;
/** Position of an overlay label, in percent of the 720 x 280 stage. */
const at = (x: number, y: number) => ({ "--x": x / 7.2, "--y": y / 2.8 }) as CSSProperties;

/** The index scale as a CSS gradient from -1 to +1, sampled from the function that colours the grid. */
const scaleGradient = `linear-gradient(to right, ${[-1, -0.5, -0.01, 0, 0.24, 0.25, 0.55, 0.85, 1]
  .map((value) => `${indexColour(value)} ${((value + 1) / 2) * 100}%`).join(", ")})`;

const followedBand = (grid: 0 | 1) => cellOrigin(grid, FOLLOWED.column, FOLLOWED.row);
const followedOut = cellOrigin(2, FOLLOWED.column, FOLLOWED.row);

/** Scene 04. Red and NIR grids of the same cells, and NDVI computed from them cell by cell. */
export default function NdviScene(props: SceneProps) {
  const { locale } = props;
  const copy = useMemo(() => fillSceneCopy(ndviCopy[locale], {
    nir: formatNumber(followedCell.nir, locale, 2),
    red: formatNumber(followedCell.red, locale, 2),
    ndvi: formatNumber(followedIndex, locale, 2),
  }), [locale]);
  const { labels } = copy;
  const hatch = useId();
  const reveal = useId();
  const scene = useScene({ id: "landsat-ndvi", model: ndviModel, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="landsat-ndvi"
      scene={scene}
      copy={copy}
      aside={(
        <>
          <span className={styles.formula} {...bindHtml("formula")}>{labels.formula}</span>
          <span className={styles.formula} {...bindHtml("worked")}>{labels.worked}</span>
          <span className={styles.key} {...bindHtml("key-scale")}>
            <span className={styles.keyPart}>
              {formatNumber(-1, locale)}
              <i className={styles.scaleBar} style={{ background: scaleGradient }} />
              +{formatNumber(1, locale)}
            </span>
          </span>
          <span className={styles.key} {...bindHtml("key-followed")}><i className={`${styles.swatch} ${styles.swatchSmall} ${styles.swatchFollowed}`} />{labels.keyFollowed}</span>
          <span className={styles.key} {...bindHtml("key-gaps")}><i className={`${styles.swatch} ${styles.swatchSmall} ${styles.swatchNoData}`} />{labels.keyMissing}</span>
          <span className={styles.key} {...bindHtml("key-gaps")}><i className={`${styles.swatch} ${styles.swatchSmall} ${styles.swatchUndefined}`} />{labels.keyUndefined}</span>
          <Readings>
            <Reading when="indexed-reading" bindHtml={bindHtml} text={readings[locale].indexed} values={{ total: indexCells.length }} />
          </Readings>
        </>
      )}
    >
      <svg viewBox="0 0 720 280" focusable="false">
        <defs>
          <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 0V6" className={styles.noDataLine} />
          </pattern>
          <clipPath id={reveal}>
            <rect x={NDVI_GRID.left[2]} y={NDVI_GRID.top} height={GRID_SPAN} {...bind("index-reveal")} />
          </clipPath>
        </defs>

        {/* Red and NIR: brightness is reflectance. */}
        {([0, 1] as const).map((grid) => bandCells.map((cell) => {
          const value = grid === 0 ? cell.red : cell.nir;
          const { x, y } = cellOrigin(grid, cell.column, cell.row);
          return value === null
            ? <rect key={`${grid}-${cell.column}-${cell.row}`} className={styles.cellEmpty} x={x} y={y} width={SIZE} height={SIZE} fill={`url(#${hatch})`} />
            : <rect key={`${grid}-${cell.column}-${cell.row}`} className={styles.valueCell} x={x} y={y} width={SIZE} height={SIZE} fill={bandColour(value)} />;
        }))}

        {/* The index grid: empty cells first, the computed ones revealed over them. */}
        {indexCells.map((cell) => {
          const { x, y } = cellOrigin(2, cell.column, cell.row);
          return <rect key={`empty-${cell.column}-${cell.row}`} className={styles.cellEmpty} x={x} y={y} width={SIZE} height={SIZE} />;
        })}
        <g clipPath={`url(#${reveal})`}>
          {indexCells.map((cell) => {
            const { x, y } = cellOrigin(2, cell.column, cell.row);
            const key = `index-${cell.column}-${cell.row}`;
            if (cell.index.kind === "value") return <rect key={key} className={styles.valueCell} x={x} y={y} width={SIZE} height={SIZE} fill={indexColour(cell.index.value)} />;
            return (
              <g key={key}>
                <rect className={styles.cellBlank} x={x} y={y} width={SIZE} height={SIZE} />
                {cell.index.kind === "missing"
                  ? <rect className={styles.cellEmpty} x={x} y={y} width={SIZE} height={SIZE} fill={`url(#${hatch})`} />
                  : <path className={styles.noDataLine} d={`M${x + 8} ${y + 8}l${SIZE - 16} ${SIZE - 16}M${x + SIZE - 8} ${y + 8}l${16 - SIZE} ${SIZE - 16}`} />}
              </g>
            );
          })}
        </g>

        {/* The followed cell: the same position in all three grids. */}
        <g {...bind("index-one")}>
          <rect x={followedOut.x} y={followedOut.y} width={SIZE} height={SIZE} fill={indexColour(followedIndex)} />
          <rect className={styles.target} x={followedOut.x} y={followedOut.y} width={SIZE} height={SIZE} />
        </g>
        <g {...bind("followed")}>
          <rect className={styles.target} x={followedBand(0).x} y={followedBand(0).y} width={SIZE} height={SIZE} />
          <rect className={styles.target} x={followedBand(1).x} y={followedBand(1).y} width={SIZE} height={SIZE} />
        </g>
      </svg>
      <span className={styles.label} style={at(NDVI_GRID.left[0], 24)}>{labels.red}</span>
      <span className={styles.label} style={at(NDVI_GRID.left[1], 24)}>{labels.nir}</span>
      <span className={`${styles.label} ${styles.labelResult}`} style={at(NDVI_GRID.left[2], 24)}>{labels.index}</span>
      {/* The followed cell's value in each grid, at the end of the grid's name. */}
      {[followedCell.red, followedCell.nir, followedIndex].map((value, grid) => (
        <span key={NDVI_GRID.left[grid]} className={`${styles.label} ${styles.labelEnd}`} style={at(NDVI_GRID.left[grid] + GRID_SPAN, 24)}>
          <span className={styles.labelFollowed} {...bindHtml("followed")}>{formatNumber(value, locale, 2)}</span>
        </span>
      ))}
    </SceneFigure>
  );
}
