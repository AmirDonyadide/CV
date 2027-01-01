import { useMemo } from "react";
import { maskCopy } from "../copy/layeralterator-mask.copy";
import { DRAW_DASH_ARRAY } from "../progress";
import { readings } from "../copy/readings.copy";
import { Reading, Readings } from "../Reading";
import { formatNumber } from "../../i18n/formatNumber";
import { fillSceneCopy, type SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import {
  CHANGE_PERCENT, MASK_GRID, changedColour, maskCounts, maskModel, maskPath, maskPolygon, otherCentres, rasterCells, readCell,
  selectedCentres, valueColour,
} from "./mask.model";
import styles from "../Scene.module.css";

const SIZE = MASK_GRID.cell;
const selected = rasterCells.filter((cell) => cell.selected);
const values = { ...maskCounts, percent: CHANGE_PERCENT };
const valueScale = `linear-gradient(to right, ${valueColour(0.05)}, ${valueColour(0.65)})`;

/** Scene 05. A polygon selects raster cells by their centres; only those cells change. */
export default function PolygonMaskScene(props: SceneProps) {
  const copy = useMemo(() => fillSceneCopy(maskCopy[props.locale], values), [props.locale]);
  const { labels } = copy;
  const scene = useScene({ id: "layeralterator-mask", model: maskModel, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = scene;
  const before = formatNumber(readCell.value, props.locale, 2);

  return (
    <SceneFigure
      {...props}
      id="layeralterator-mask"
      scene={scene}
      copy={copy}
      aside={(
        <>
          <span className={styles.key}><i className={styles.scaleBar} style={{ background: valueScale }} />{labels.keyValue}</span>
          <span className={styles.key} {...bindHtml("key-polygon")}><i className={`${styles.swatch} ${styles.swatchPolygon}`} />{labels.keyPolygon}</span>
          <span className={styles.key} {...bindHtml("key-selected")}><i className={styles.swatchDot} />{labels.keySelected}</span>
          <span className={styles.key} {...bindHtml("key-changed")}><i className={`${styles.swatch} ${styles.swatchResult}`} />{labels.keyChanged}</span>
          <Readings>
            <span className={styles.readout}>
              <Reading when="cell-before" bindHtml={bindHtml} text={readings[props.locale].oneCell} values={{ before }} />
              <Reading when="cell-after" bindHtml={bindHtml} text={readings[props.locale].oneCell} values={{ before: `${before} → ${formatNumber(readCell.changed, props.locale, 2)}` }} />
            </span>
            <span className={styles.support} {...bindHtml("count")}>{labels.count}</span>
          </Readings>
        </>
      )}
    >
      <svg viewBox="0 0 720 400" focusable="false">
        {rasterCells.map((cell) => (
          <rect key={`${cell.column}-${cell.row}`} className={styles.valueCell} x={cell.x} y={cell.y} width={SIZE} height={SIZE} fill={valueColour(cell.value)} />
        ))}
        <g {...bind("changed")}>
          {selected.map((cell) => (
            <rect key={`${cell.column}-${cell.row}`} className={styles.changedCell} x={cell.x} y={cell.y} width={SIZE} height={SIZE} fill={changedColour(cell.changed)} />
          ))}
        </g>
        <g {...bind("selection")}>
          {selected.map((cell) => (
            <rect key={`${cell.column}-${cell.row}`} className={styles.target} x={cell.x + 1} y={cell.y + 1} width={SIZE - 2} height={SIZE - 2} />
          ))}
        </g>
        <g {...bind("centres")}>
          <path className={styles.centreDot} d={otherCentres} />
          <path className={`${styles.centreDot} ${styles.centreDotInside}`} d={selectedCentres} />
        </g>
        <rect className={styles.readCell} x={readCell.x} y={readCell.y} width={SIZE} height={SIZE} {...bind("cell-mark")} />
        <path className={styles.polygonLine} d={maskPath} pathLength="1" strokeDasharray={DRAW_DASH_ARRAY} {...bind("polygon")} />
        <g {...bind("vertices")}>
          {maskPolygon.map(([x, y]) => <circle key={`${x}-${y}`} className={styles.targetNode} cx={x} cy={y} r="4" />)}
        </g>
      </svg>
    </SceneFigure>
  );
}
