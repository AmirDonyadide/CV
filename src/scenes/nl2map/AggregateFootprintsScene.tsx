import { useId } from "react";
import { aggregateCopy } from "../copy/nl2map-aggregate.copy";
import { readings } from "../copy/readings.copy";
import { formatChange } from "../../i18n/formatNumber";
import { Reading, Readings } from "../Reading";
import type { SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import { aggregateModel, mergedAreaChange, gapArrows, gapPath, leftPath, mergedPath, rightPath } from "./aggregate.model";
import { PromptBar } from "./PromptBar";
import { NL2MAP_ROTATION, NL2MAP_ROTATION_CENTRE } from "./remove.model";
import styles from "../Scene.module.css";

const mapTurn = `rotate(${NL2MAP_ROTATION} ${NL2MAP_ROTATION_CENTRE[0]} ${NL2MAP_ROTATION_CENTRE[1]})`;
const streetLines = "M-80 342H800M-80 370H800M612 -80V342M636 -80V342";
const lotLines = "M-80 64H612M100 64V342";

/** 1C. Two footprints, the narrow gap between them, and one merged outline. */
export default function AggregateFootprintsScene(props: SceneProps) {
  const { labels } = aggregateCopy[props.locale];
  const hatch = useId();
  const scene = useScene({ id: "nl2map-aggregate", model: aggregateModel, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="nl2map-aggregate"
      scene={scene}
      copy={aggregateCopy[props.locale]}
      lead={<PromptBar scene={scene} placeholder={labels.placeholder} prompt={labels.prompt} operation={labels.operation} />}
      aside={(
        <>
          <span className={styles.key}><i className={styles.swatch} />{labels.keyFootprint}</span>
          <span className={styles.key} {...bindHtml("key-gap")}><i className={`${styles.swatch} ${styles.swatchTarget}`} />{labels.keyGap}</span>
          <span className={styles.key} {...bindHtml("key-merged")}><i className={`${styles.swatch} ${styles.swatchResult}`} />{labels.keyMerged}</span>
          <Readings>
            <span className={styles.readout}>
              <span {...bindHtml("count-before")}>{labels.countBefore}</span>
              <span {...bindHtml("count-after")}>{labels.countAfter}</span>
            </span>
            <Reading support when="count-after" bindHtml={bindHtml} text={readings[props.locale].area} values={{ change: formatChange(mergedAreaChange, props.locale, 1) }} />
          </Readings>
        </>
      )}
    >
      <svg viewBox="0 0 720 400" focusable="false">
        <defs>
          <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
            <path d="M0 0V7" className={styles.hatchLine} />
          </pattern>
        </defs>
        <g transform={mapTurn}>
          <path className={styles.context} d={lotLines} />
          <path className={styles.contextStrong} d={streetLines} />
          <g {...bind("pair")}>
            <path className={styles.body} d={leftPath} />
            <path className={styles.body} d={rightPath} />
          </g>
          <path className={styles.result} d={mergedPath} {...bind("merged")} />
          <g {...bind("gap")}>
            <path d={gapPath} fill={`url(#${hatch})`} />
            <path className={styles.target} d={gapPath} strokeDasharray="4 3" />
            <path className={styles.target} d={gapArrows} />
          </g>
        </g>
      </svg>
    </SceneFigure>
  );
}
