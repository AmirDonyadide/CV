import { useId, useMemo } from "react";
import { exposureCopy } from "../copy/landslide-exposure.copy";
import { fillSceneCopy, type SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import { MAP, contourPaths, exposureCounts, exposureModel, settlementMarks, zonePath } from "./exposure.model";
import styles from "../Scene.module.css";

const HALF = 6;

/** 3C. A susceptible zone over the terrain, the settlements, and the three that lie inside the zone. */
export default function ExposureScene(props: SceneProps) {
  const copy = useMemo(() => fillSceneCopy(exposureCopy[props.locale], exposureCounts), [props.locale]);
  const { labels } = copy;
  const hatch = useId();
  const scene = useScene({ id: "landslide-exposure", model: exposureModel, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="landslide-exposure"
      scene={scene}
      copy={copy}
      aside={(
        <>
          <span className={styles.key} {...bindHtml("key-zone")}><i className={`${styles.swatch} ${styles.swatchTarget}`} />{labels.keyZone}</span>
          <span className={styles.key} {...bindHtml("key-settlement")}><i className={`${styles.swatch} ${styles.swatchSmall}`} />{labels.keySettlement}</span>
          <span className={styles.key} {...bindHtml("key-exposed")}><i className={styles.swatchRing} />{labels.keyExposed}</span>
          <span className={styles.readout}><span {...bindHtml("count")}>{labels.count}</span></span>
        </>
      )}
    >
      <svg viewBox="0 0 720 400" focusable="false">
        <defs>
          <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
            <path d="M0 0V7" className={styles.hatchLine} />
          </pattern>
        </defs>
        <rect className={styles.frame} x={MAP.x} y={MAP.y} width={MAP.width} height={MAP.height} />
        <path className={styles.contour} d={contourPaths.intermediate} />
        <path className={styles.contourIndex} d={contourPaths.index} />
        <g {...bind("zone")}>
          <path className={styles.zoneFill} d={zonePath} />
          <path d={zonePath} fill={`url(#${hatch})`} />
          <path className={styles.zoneLine} d={zonePath} />
        </g>
        <g {...bind("settlements")}>
          {settlementMarks.map((mark) => (
            <rect key={mark.id} className={styles.settlement} x={mark.at[0] - HALF} y={mark.at[1] - HALF} width={HALF * 2} height={HALF * 2} />
          ))}
        </g>
        <g {...bind("exposed")}>
          {settlementMarks.filter((mark) => mark.exposed).map((mark) => (
            <g key={mark.id}>
              <rect className={styles.marked} x={mark.at[0] - HALF} y={mark.at[1] - HALF} width={HALF * 2} height={HALF * 2} />
              <circle className={styles.target} cx={mark.at[0]} cy={mark.at[1]} r="15" />
            </g>
          ))}
        </g>
      </svg>
    </SceneFigure>
  );
}
