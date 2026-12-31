import type { CSSProperties } from "react";
import { glyphs } from "../../components/icons/glyphs";
import { classifierCopy } from "../copy/classifier-sort.copy";
import { DRAW_DASH_ARRAY } from "../progress";
import type { SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import { CLASSIFIER, TILE, classifierModel, examples, examplesLabelAt, groupBoxes, inputPath, outputPaths, type ExampleKind } from "./classifier.model";
import styles from "../Scene.module.css";

/** Position of an overlay label, in percent of the 720 x 380 stage. */
const at = (x: number, y: number) => ({ "--x": x / 7.2, "--y": y / 3.8 }) as CSSProperties;

// Four small drawings, each made to sit in the middle of a tile.
const wheels = (left: number, right: number) => (
  <>
    <circle className={styles.wheel} cx={left} cy="9" r="4.5" />
    <circle className={styles.wheel} cx={right} cy="9" r="4.5" />
  </>
);
const drawings: Record<ExampleKind, React.ReactNode> = {
  hatchback: (
    <>
      <path className={styles.sketch} d="M-19 9V1l6-2 7-10H8l7 10 4 2v8ZM-5-9v8M-12-1H15" />
      {wheels(-10, 10)}
    </>
  ),
  saloon: (
    <>
      <path className={styles.sketch} d="M-22 9V2l8-2 5-9H5l5 9h12v9ZM-2-7v7M-13 0H10" />
      {wheels(-12, 12)}
    </>
  ),
  bicycle: (
    <>
      <circle className={styles.sketch} cx="-12" cy="5" r="8" />
      <circle className={styles.sketch} cx="12" cy="5" r="8" />
      <path className={styles.sketch} d="M-12 5l8-13 9 13H-12M5 5l5-17M6-12h8M-8-8h8" />
    </>
  ),
  tree: (
    <>
      <circle className={styles.sketch} cx="0" cy="-5" r="10" />
      <path className={styles.sketch} d="M0 5v9M-9 14H9M0 0l-4-4M0-3l4-4" />
    </>
  ),
};

const network = glyphs["machine-learning"];
const networkTransform = `translate(${CLASSIFIER.x + CLASSIFIER.width / 2 - 36} ${CLASSIFIER.y + CLASSIFIER.height / 2 - 36}) scale(3)`;

/** Scene 07. Four drawn examples pass a classifier symbol and settle in two hand-sorted groups. */
export default function ClassifierScene(props: SceneProps) {
  const copy = classifierCopy[props.locale];
  const { labels } = copy;
  const scene = useScene({ id: "classifier-sort", model: classifierModel, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="classifier-sort"
      scene={scene}
      copy={copy}
      aside={(
        <>
          <span className={`${styles.key} ${styles.keyList} ${styles.keyNarrow}`}>
            <span className={styles.keyPart}><b>1</b>{labels.examples}</span>
            <span className={styles.keyPart}><b>2</b>{labels.classifier}</span>
          </span>
          <span className={styles.key} {...bindHtml("key-groups")}><i className={`${styles.swatch} ${styles.swatchGhost}`} />{labels.keyGroups}</span>
        </>
      )}
    >
      <svg viewBox="0 0 720 380" focusable="false">
        <path className={styles.contextStrong} d={inputPath} />
        <path className={styles.contextStrong} d={outputPaths.car} />
        <path className={styles.contextStrong} d={outputPaths["not-car"]} />
        <path className={styles.accentLine} d={inputPath} pathLength="1" strokeDasharray={DRAW_DASH_ARRAY} {...bind("path-in")} />
        <path className={styles.accentLine} d={outputPaths.car} pathLength="1" strokeDasharray={DRAW_DASH_ARRAY} {...bind("path-out")} />
        <path className={styles.accentLine} d={outputPaths["not-car"]} pathLength="1" strokeDasharray={DRAW_DASH_ARRAY} {...bind("path-out")} />
        <g {...bind("groups")}>
          <rect className={styles.ghost} x={groupBoxes.car.x} y={groupBoxes.car.y} width={groupBoxes.car.width} height={groupBoxes.car.height} />
          <rect className={styles.ghost} x={groupBoxes["not-car"].x} y={groupBoxes["not-car"].y} width={groupBoxes["not-car"].width} height={groupBoxes["not-car"].height} />
        </g>
        {examples.map((example) => (
          <g key={example.id} {...bind(example.id)}>
            <rect className={styles.tile} x={-TILE.width / 2} y={-TILE.height / 2} width={TILE.width} height={TILE.height} />
            <g transform="scale(1.4)">{drawings[example.kind]}</g>
          </g>
        ))}
        {/* Drawn over the tiles: an example goes into the classifier and comes out of it, and is hidden in between. */}
        <rect className={styles.body} x={CLASSIFIER.x} y={CLASSIFIER.y} width={CLASSIFIER.width} height={CLASSIFIER.height} />
        <g transform={networkTransform}>
          <path className={styles.accentLine} d={network.d} />
          {network.rings.map(([x, y, r]) => <circle key={`${x}-${y}`} className={styles.networkNode} cx={x} cy={y} r={r} />)}
        </g>
      </svg>
      <span className={styles.label} style={at(examplesLabelAt[0], examplesLabelAt[1])}>
        <span {...bindHtml("label-examples")}><b>1</b><span className={styles.labelName}>{labels.examples}</span></span>
      </span>
      <span className={`${styles.label} ${styles.labelCentre}`} style={at(CLASSIFIER.x + CLASSIFIER.width / 2, CLASSIFIER.y - 18)}>
        <b>2</b><span className={styles.labelName}>{labels.classifier}</span>
      </span>
      <span className={`${styles.label} ${styles.labelInk}`} style={at(groupBoxes.car.x + 16, groupBoxes.car.y + 18)}>{labels.car}</span>
      <span className={`${styles.label} ${styles.labelInk}`} style={at(groupBoxes["not-car"].x + 16, groupBoxes["not-car"].y + 18)}>{labels.notCar}</span>
      {(["car", "not-car"] as const).map((group) => (
        <span key={group} className={`${styles.label} ${styles.labelEnd} ${styles.labelInk}`} style={at(groupBoxes[group].x + groupBoxes[group].width - 16, groupBoxes[group].y + 18)}>
          <span {...bindHtml(`count-${group}`)} />
        </span>
      ))}
    </SceneFigure>
  );
}
