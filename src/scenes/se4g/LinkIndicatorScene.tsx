import { useId, useMemo, type CSSProperties } from "react";
import { indicatorCopy } from "../copy/se4g-indicator.copy";
import { DRAW_DASH_ARRAY } from "../progress";
import { readings } from "../copy/readings.copy";
import { Reading, Readings } from "../Reading";
import { fillSceneCopy, type SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import {
  INDICATOR_PREVIEW_PROGRESS, MAP_WINDOW, PANEL, PANEL_HEADING_GAP, connector, connectorHead, indicatorModel, mapCentre, mapView, panelRows, scenarioCells,
} from "./indicator.model";
import { VENUE_ARM } from "./locate.model";
import { MarkedBuildings, ValleyBoundaries, ValleyBuildings, ValleyGround, VenueMark } from "./ValleyParts";
import { municipalityBuildings, valleyPaths, venue, viewTransform } from "./valley.geometry";
import styles from "../Scene.module.css";

const mapTransform = viewTransform(mapView, [mapCentre[0], mapCentre[1]]);
const counts = { n: municipalityBuildings.length };
const linkedRow = panelRows[1];

/** Position of an overlay label, in percent of the 720 x 420 stage. */
const at = (x: number, y: number) => ({ "--x": x / 7.2, "--y": y / 4.2 }) as CSSProperties;
/** The panel's heading: as wide as the panel, its last line just above the first row. */
const heading = { ...at(PANEL.x, PANEL.y - PANEL_HEADING_GAP), "--w": PANEL.width / 7.2 } as CSSProperties;

/** 2B. A selected municipality, its indicator rows, and the buildings row lit together with its buildings. */
export default function LinkIndicatorScene(props: SceneProps) {
  const copy = useMemo(() => fillSceneCopy(indicatorCopy[props.locale], counts), [props.locale]);
  const { labels } = copy;
  const clip = useId();
  const scene = useScene({
    id: "se4g-indicator",
    model: indicatorModel,
    initialProgress: props.variant === "preview" ? INDICATOR_PREVIEW_PROGRESS : 0,
  });
  const { bind, bindHtml } = scene;
  const rowLabels = [labels.rowPopulation, labels.rowBuildings, labels.rowBusiness];

  return (
    <SceneFigure
      {...props}
      id="se4g-indicator"
      scene={scene}
      copy={copy}
      aside={(
        <>
          <span className={styles.key} {...bindHtml("key-selection")}><i className={`${styles.swatch} ${styles.swatchAccent}`} />{labels.keySelection}</span>
          <span className={styles.key} {...bindHtml("key-linked")}><i className={`${styles.swatch} ${styles.swatchMarked}`} />{labels.keyLinked}</span>
          <span className={styles.key}><span className={styles.swatchCells}><i /><i /><i /></span>{labels.keyScenarios}</span>
          <Readings>
            <Reading when="linked" bindHtml={bindHtml} text={readings[props.locale].selected} values={{ n: municipalityBuildings.length }} />
          </Readings>
        </>
      )}
    >
      <svg viewBox="0 0 720 420" focusable="false">
        <defs>
          <clipPath id={clip}><rect x={MAP_WINDOW.x} y={MAP_WINDOW.y} width={MAP_WINDOW.width} height={MAP_WINDOW.height} /></clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>
          <g transform={mapTransform}>
            <ValleyGround />
            <ValleyBoundaries />
            <path className={styles.selection} d={valleyPaths.municipality} {...bind("selection")} />
            <ValleyBuildings />
            <g {...bind("linked")}><MarkedBuildings ids={municipalityBuildings} /></g>
            <VenueMark at={venue} arm={VENUE_ARM} />
          </g>
        </g>
        <path className={styles.context} d={`M${MAP_WINDOW.width} 0V${MAP_WINDOW.height}`} />
        <path className={styles.accentLine} d={connector} pathLength="1" strokeDasharray={DRAW_DASH_ARRAY} {...bind("connector")} />
        <path className={styles.accentLine} d={connectorHead} {...bind("connector-head")} />
        <g {...bind("rows")}>
          {panelRows.map((row) => (
            <g key={row.id}>
              <rect className={styles.panelRow} x={row.x} y={row.y} width={row.width} height={row.height} />
              {scenarioCells(row).map((cell) => <rect key={cell.x} className={styles.panelCell} x={cell.x} y={cell.y} width={cell.size} height={cell.size} />)}
            </g>
          ))}
        </g>
        <g {...bind("row-linked")}>
          <rect className={styles.markedRow} x={linkedRow.x} y={linkedRow.y} width={linkedRow.width} height={linkedRow.height} />
          {scenarioCells(linkedRow).map((cell) => <rect key={cell.x} className={styles.target} x={cell.x} y={cell.y} width={cell.size} height={cell.size} />)}
        </g>
      </svg>
      <span className={`${styles.label} ${styles.labelPlain} ${styles.labelBlock}`} style={heading}><span {...bindHtml("panel-idle")}>{labels.panelIdle}</span></span>
      <span className={`${styles.label} ${styles.labelPlain} ${styles.labelBlock} ${styles.labelAccent}`} style={heading}><span {...bindHtml("panel-title")}>{labels.panelTitle}</span></span>
      {panelRows.map((row, index) => (
        <span key={row.id} className={`${styles.label} ${styles.labelPlain} ${styles.labelInk} ${styles.labelRow}`} style={at(row.x + 16, row.y + 24)}>{rowLabels[index]}</span>
      ))}
    </SceneFigure>
  );
}
