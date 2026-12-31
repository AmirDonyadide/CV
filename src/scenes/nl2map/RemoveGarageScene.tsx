import { useId } from "react";
import { linePath } from "../../geometry/polygon";
import { formatChange } from "../../i18n/formatNumber";
import { removeCopy } from "../copy/nl2map-remove.copy";
import { readings } from "../copy/readings.copy";
import { Reading, Readings } from "../Reading";
import type { SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import { PromptBar } from "./PromptBar";
import {
  NL2MAP_ROTATION, NL2MAP_ROTATION_CENTRE, REMOVE_PREVIEW_PROGRESS,
  garageBrackets, garageLink, garagePath, housePaths, lotLines, removeModel, removedAreaChange, streetLines,
} from "./remove.model";
import styles from "../Scene.module.css";

// The street is drawn a little larger than its coordinates, about the same centre it is turned on.
const [cx, cy] = NL2MAP_ROTATION_CENTRE;
const mapTurn = `rotate(${NL2MAP_ROTATION} ${cx} ${cy}) translate(${cx} ${cy}) scale(1.14) translate(${-cx} ${-cy})`;
const linkPath = linePath(garageLink);

/** 1A. A prompt, a marked garage, and three houses that stay where they are. */
export default function RemoveGarageScene(props: SceneProps) {
  const { labels } = removeCopy[props.locale];
  const hatch = useId();
  const scene = useScene({
    id: "nl2map-remove",
    model: removeModel,
    initialProgress: props.variant === "preview" ? REMOVE_PREVIEW_PROGRESS : 0,
  });
  const { bind, bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="nl2map-remove"
      scene={scene}
      copy={removeCopy[props.locale]}
      lead={<PromptBar scene={scene} placeholder={labels.placeholder} prompt={labels.prompt} operation={labels.operation} />}
      aside={(
        <>
          <span className={styles.key}><i className={styles.swatch} />{labels.keyFootprint}</span>
          <span className={styles.key} {...bindHtml("key-target")}><i className={`${styles.swatch} ${styles.swatchTarget}`} />{labels.keyTarget}</span>
          <span className={styles.key} {...bindHtml("key-removed")}><i className={`${styles.swatch} ${styles.swatchGhost}`} />{labels.keyRemoved}</span>
          <Readings>
            <span className={styles.readout}>
              <span {...bindHtml("count-before")}>{labels.countBefore}</span>
              <span {...bindHtml("count-after")}>{labels.countAfter}</span>
            </span>
            <Reading support when="count-after" bindHtml={bindHtml} text={readings[props.locale].area} values={{ change: formatChange(removedAreaChange, props.locale, 1) }} />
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
          {housePaths.map((house) => <path key={house.id} className={styles.body} d={house.d} />)}
          <path className={styles.body} d={garagePath} {...bind("garage")} />
          <g {...bind("target")}>
            <path d={garagePath} fill={`url(#${hatch})`} />
            <path className={styles.target} d={garagePath} />
            <path className={styles.target} d={garageBrackets} />
            <path className={styles.target} d={linkPath} strokeDasharray="3 4" />
          </g>
          <path className={styles.ghost} d={garagePath} {...bind("ghost")} />
        </g>
      </svg>
    </SceneFigure>
  );
}
