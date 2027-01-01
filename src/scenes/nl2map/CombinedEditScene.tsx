import { useId } from "react";
import { editCopy } from "../copy/nl2map-edit.copy";
import type { SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import { detachedPath, editModel, garageBox } from "./edit.model";
import { NL2MAP_ROTATION } from "./remove.model";
import { cornerCounts, detailedPath, mainShape, offsetMarks } from "./simplify.model";
import styles from "../Scene.module.css";
import edit from "./CombinedEditScene.module.css";

const mapTurn = `rotate(${NL2MAP_ROTATION} 360 180) translate(50 -25)`;

/** The homepage prompt stays in view as its two clauses pick out different features of the same lot. */
export default function CombinedEditScene(props: SceneProps) {
  const copy = editCopy[props.locale];
  const { labels } = copy;
  const hatch = useId();
  const wipe = useId();
  const scene = useScene({ id: "nl2map-edit", model: editModel, initialProgress: 1 });
  const { bind, bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="nl2map-edit"
      scene={scene}
      copy={copy}
      lead={(
        <div className={edit.prompt}>
          <span className={edit.mark} aria-hidden="true">&gt;_</span>
          <div>
            <span className={edit.remove} {...bindHtml("removal")}>{labels.remove}</span> {labels.join}<br />
            <span className={edit.simplify} {...bindHtml("simplification")}>{labels.simplify}</span>
          </div>
        </div>
      )}
      aside={(
        <div className={edit.counts}>
          <span>{labels.garages} <b>1<span {...bindHtml("garage-change")}> → 0</span></b></span>
          <span>{labels.corners} <b>{cornerCounts.detailed}<span {...bindHtml("corner-change")}> → <span {...bindHtml("count")} /></span></b></span>
        </div>
      )}
    >
      <svg viewBox="0 0 720 360" focusable="false">
        <defs>
          <pattern id={hatch} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
            <path d="M0 0V8" className={styles.hatchLine} />
          </pattern>
          <clipPath id={wipe}>
            <rect {...bind("wipe")} y={garageBox.minY - 2} width={garageBox.width + 4} height={garageBox.height + 4} />
          </clipPath>
        </defs>
        <g transform={mapTurn}>
          <path className={styles.context} d="M-120 52H584M-34 52V338M142 -40V52M624 152H800M624 52H800M375 368V460" />
          <path className={styles.contextStrong} d="M-120 338H584V-40M624 -40V338H800M-120 368H800" />
          <path className={styles.bodyQuiet} d="M-8 -72H108V21H62V5H-8ZM655 84H763V115H655ZM658 184H786V298H710V263H658Z" />
          <path className={styles.ghost} d={detachedPath} {...bind("erased")} />
          <g clipPath={`url(#${wipe})`} {...bind("garage")}>
            <path className={styles.body} d={detachedPath} />
            <path d={detachedPath} fill={`url(#${hatch})`} className={styles.target} {...bind("hatch")} />
          </g>
          <line className={styles.target} y1={garageBox.minY - 4} y2={garageBox.maxY + 4} {...bind("edge")} />
          <path className={styles.body} {...bind("walls")} />
          <path className={styles.ghost} d={detailedPath} {...bind("previous")} />
          <path className={styles.result} {...bind("selected")} />
          {offsetMarks.map((point, i) => (
            <circle key={point.join(",")} r={5} className={edit.point} {...bind(`offset-${i}`)} />
          ))}
          <g {...bind("retained")}>
            {mainShape.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={5.5} className={edit.point} />)}
          </g>
        </g>
      </svg>
    </SceneFigure>
  );
}
