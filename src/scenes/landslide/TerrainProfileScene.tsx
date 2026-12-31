import { useId, useMemo, type CSSProperties } from "react";
import { profileCopy } from "../copy/landslide-profile.copy";
import { readings } from "../copy/readings.copy";
import { Reading, Readings } from "../Reading";
import type { SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import {
  CHART, MAP, TRANSECT_Y, X_A, X_B, contourPaths, levelLines, profileAreaPath, profileModelIn, profilePath,
} from "./profile.model";
import styles from "../Scene.module.css";

const transectY = Math.round(TRANSECT_Y * 100) / 100;
/** Position of an overlay label, in percent of the 720 x 500 stage. */
const at = (x: number, y: number) => ({ "--x": x / 7.2, "--y": y / 5 }) as CSSProperties;

/** 3B. A sample point on a contour map, and its elevation traced on a profile directly below. */
export default function TerrainProfileScene(props: SceneProps) {
  const copy = profileCopy[props.locale];
  const { labels } = copy;
  const reveal = useId();
  const model = useMemo(() => profileModelIn(props.locale), [props.locale]);
  const scene = useScene({ id: "landslide-profile", model, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="landslide-profile"
      scene={scene}
      copy={copy}
      aside={(
        <>
          <span className={styles.key}><i className={`${styles.swatch} ${styles.swatchLine}`} />{labels.keyTransect}</span>
          <span className={styles.key}><i className={styles.swatchPoint} />{labels.keySample}</span>
          <span className={styles.key}><i className={`${styles.swatch} ${styles.swatchRule}`} />{labels.keyLevels}</span>
          <Readings>
            <Reading bindHtml={bindHtml} text={readings[props.locale].height} />
            <Reading support bindHtml={bindHtml} text={readings[props.locale].along} />
          </Readings>
        </>
      )}
    >
      <svg viewBox="0 0 720 500" focusable="false">
        <defs>
          <clipPath id={reveal}>
            <rect x={X_A - 1} y={CHART.top - 10} height={CHART.bottom - CHART.top + 12} {...bind("profile-reveal")} />
          </clipPath>
        </defs>
        <rect className={styles.frame} x={MAP.x} y={MAP.y} width={MAP.width} height={MAP.height} />
        <path className={styles.contour} d={contourPaths.intermediate} />
        <path className={styles.contourIndex} d={contourPaths.index} />
        <path className={styles.accentLine} d={`M${X_A} ${transectY}H${X_B}M${X_A} ${transectY - 6}v12M${X_B} ${transectY - 6}v12`} />
        <path className={styles.guide} d={`M${X_A} ${transectY}V${CHART.bottom}M${X_B} ${transectY}V${CHART.bottom}`} {...bind("ends")} />
        <path className={styles.context} d={levelLines} />
        <path className={styles.contextStrong} d={`M${X_A} ${CHART.bottom}H${X_B}`} />
        <g clipPath={`url(#${reveal})`}>
          <path className={styles.profileArea} d={profileAreaPath} />
          <path className={styles.profileLine} d={profilePath} />
        </g>
        <path className={styles.guide} {...bind("guide")} />
        <g {...bind("sample")}><circle className={styles.samplePoint} r="5" /></g>
        <g {...bind("profile-point")}><circle className={styles.inkFill} r="3.5" /></g>
      </svg>
      <span className={`${styles.label} ${styles.labelCentre} ${styles.labelAccent}`} style={at(X_A - 14, transectY)}>A</span>
      <span className={`${styles.label} ${styles.labelCentre} ${styles.labelAccent}`} style={at(X_B + 14, transectY)}>B</span>
      <span className={styles.label} style={at(MAP.x + 12, MAP.y + 16)}>{labels.map}</span>
      <span className={styles.label} style={at(MAP.x, CHART.top - 22)}>{labels.profile}</span>
      <span className={`${styles.label} ${styles.labelCentre} ${styles.labelAccent}`} {...bindHtml("ends-a")}>A</span>
      <span className={`${styles.label} ${styles.labelCentre} ${styles.labelAccent}`} {...bindHtml("ends-b")}>B</span>
    </SceneFigure>
  );
}
