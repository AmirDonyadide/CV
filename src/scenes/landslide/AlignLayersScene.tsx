import { useId } from "react";
import { layersCopy } from "../copy/landslide-layers.copy";
import { readings } from "../copy/readings.copy";
import { Reading, Readings } from "../Reading";
import type { SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import {
  LAYERS_PREVIEW_PROGRESS, builtPath, cellCount, cornerMarks, forestPath, higherCells, higherClassPath, landmark, layersModel,
  middleClassPath, planeOutline, slopePath, terrainPath,
} from "./layers.model";
import styles from "../Scene.module.css";

const Landmark = () => <circle className={styles.landmark} cx={landmark[0]} cy={landmark[1]} r="4" />;

/** 3A. Terrain, slope and land use as planes that come into register and carry an illustrative score. */
export default function AlignLayersScene(props: SceneProps) {
  const copy = layersCopy[props.locale];
  const { labels } = copy;
  const hatch = useId();
  const scene = useScene({
    id: "landslide-layers",
    model: layersModel,
    initialProgress: props.variant === "preview" ? LAYERS_PREVIEW_PROGRESS : 0,
  });
  const { bind, bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="landslide-layers"
      scene={scene}
      copy={copy}
      aside={(
        <>
          <span className={`${styles.key} ${styles.keyList} ${styles.keyNarrow}`}>
            <span className={styles.keyPart}><b>1</b>{labels.terrain}</span>
            <span className={styles.keyPart}><b>2</b>{labels.slope}</span>
            <span className={styles.keyPart}><b>3</b>{labels.use}</span>
          </span>
          <span className={styles.key}><i className={styles.swatchTree} />{labels.keyForest}</span>
          <span className={styles.key}><i className={`${styles.swatch} ${styles.swatchSmall}`} />{labels.keyBuilt}</span>
          <span className={`${styles.key} ${styles.keyList}`} {...bindHtml("key-score")}>
            {labels.keyScore}
            <span className={styles.keyPart}><i className={`${styles.swatch} ${styles.swatchSmall} ${styles.swatchNone}`} />{labels.keyLower}</span>
            <span className={styles.keyPart}><i className={`${styles.swatch} ${styles.swatchSmall} ${styles.swatchScoreMiddle}`} />{labels.keyMiddle}</span>
            <span className={styles.keyPart}><i className={`${styles.swatch} ${styles.swatchSmall} ${styles.swatchTarget}`} />{labels.keyHigher}</span>
          </span>
          <Readings>
            <span className={styles.readout}>
              <Reading when="offset-reading" bindHtml={bindHtml} text={readings[props.locale].offset} />
              <Reading when="score-reading" bindHtml={bindHtml} text={readings[props.locale].higher} values={{ n: higherCells, total: cellCount }} />
            </span>
          </Readings>
        </>
      )}
    >
      <svg viewBox="0 0 720 400" focusable="false">
        <defs>
          <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
            <path d="M0 0V6" className={styles.hatchLine} />
          </pattern>
        </defs>
        <g {...bind("stack")}>
        <g {...bind("plane-terrain")}>
          <path className={styles.plane} d={planeOutline} />
          <path className={styles.contourIndex} d={terrainPath} />
          <Landmark />
        </g>
        <g {...bind("plane-slope")}>
          <path className={styles.plane} d={planeOutline} />
          <path className={styles.slopeTick} d={slopePath} />
          <Landmark />
        </g>
        <g {...bind("plane-use")}>
          <path className={styles.plane} d={planeOutline} />
          <g {...bind("use-symbols")}>
            <path className={styles.forest} d={forestPath} />
            <path className={styles.built} d={builtPath} />
          </g>
          <g {...bind("result")}>
            <path className={styles.scoreMiddle} d={middleClassPath} />
            <path d={higherClassPath} fill={`url(#${hatch})`} />
            <path className={styles.scoreHigher} d={higherClassPath} />
          </g>
          <Landmark />
          <g {...bind("registered")}>
            <path className={styles.accentLine} d={cornerMarks} />
            <circle className={styles.accentLine} cx={landmark[0]} cy={landmark[1]} r="8" />
          </g>
        </g>
        <path className={styles.guide} {...bind("guides")} />
        </g>
      </svg>
      <span className={styles.label} {...bindHtml("label-use")}><b>3</b><span className={styles.labelName}>{labels.use}</span></span>
      <span className={styles.label} {...bindHtml("label-slope")}><b>2</b><span className={styles.labelName}>{labels.slope}</span></span>
      <span className={styles.label} {...bindHtml("label-terrain")}><b>1</b><span className={styles.labelName}>{labels.terrain}</span></span>
    </SceneFigure>
  );
}
