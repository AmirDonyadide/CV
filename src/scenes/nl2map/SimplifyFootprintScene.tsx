import { useId } from "react";
import { simplifyCopy } from "../copy/nl2map-simplify.copy";
import { readings } from "../copy/readings.copy";
import { formatChange } from "../../i18n/formatNumber";
import { Reading, Readings } from "../Reading";
import type { SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import { PromptBar } from "./PromptBar";
import { NL2MAP_ROTATION, NL2MAP_ROTATION_CENTRE } from "./remove.model";
import { detailedPath, offsetMarks, offsetPatches, simplifiedPath, simplifiedAreaChange, simplifyModel } from "./simplify.model";
import styles from "../Scene.module.css";

const mapTurn = `rotate(${NL2MAP_ROTATION} ${NL2MAP_ROTATION_CENTRE[0]} ${NL2MAP_ROTATION_CENTRE[1]})`;
const streetLines = "M-80 352H800M-80 380H800M92 -80V352M116 -80V352";
const lotLines = "M116 60H800M620 60V352";

/** 1B. Small offsets collapse onto their walls; the large recess stays. */
export default function SimplifyFootprintScene(props: SceneProps) {
  const { labels } = simplifyCopy[props.locale];
  const hatch = useId();
  const scene = useScene({ id: "nl2map-simplify", model: simplifyModel, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="nl2map-simplify"
      scene={scene}
      copy={simplifyCopy[props.locale]}
      lead={<PromptBar scene={scene} placeholder={labels.placeholder} prompt={labels.prompt} operation={labels.operation} />}
      aside={(
        <>
          <span className={styles.key}><i className={styles.swatch} />{labels.keyOutline}</span>
          <span className={styles.key} {...bindHtml("key-offset")}><i className={`${styles.swatch} ${styles.swatchTarget}`} />{labels.keyOffset}</span>
          <span className={styles.key} {...bindHtml("key-simplified")}><i className={`${styles.swatch} ${styles.swatchResult}`} />{labels.keySimplified}</span>
          <span className={styles.key} {...bindHtml("key-previous")}><i className={`${styles.swatch} ${styles.swatchGhost}`} />{labels.keyPrevious}</span>
          <Readings>
            <Reading bindHtml={bindHtml} text={readings[props.locale].corners} />
            <Reading support when="area-after" bindHtml={bindHtml} text={readings[props.locale].area} values={{ change: formatChange(simplifiedAreaChange, props.locale, 1) }} />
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
          <path className={styles.body} {...bind("outline")} />
          <g {...bind("marks")}>
            <path d={offsetPatches} fill={`url(#${hatch})`} />
            <path className={styles.target} d={offsetPatches} />
            {offsetMarks.map(([x, y]) => <circle key={`${x}-${y}`} className={styles.targetNode} cx={x} cy={y} r="3.5" />)}
          </g>
          <path className={styles.result} d={simplifiedPath} {...bind("simplified")} />
          {/* Over the result, so the offsets that pointed inwards stay visible too. */}
          <path className={styles.ghost} d={detailedPath} {...bind("previous")} />
        </g>
      </svg>
    </SceneFigure>
  );
}
