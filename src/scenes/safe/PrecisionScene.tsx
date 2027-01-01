import { useMemo, useState } from "react";
import { precisionCopy } from "../copy/safe-precision.copy";
import { fillSceneCopy, type SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { Choice, SceneInspector } from "../SceneInspector";
import { useScene } from "../useScene";
import { GRID, PRECISION_MAP, cellCount, cellName, outcomeOf, point, pointCell, precisionCases, streetCells, type Outcome } from "./precision.data";
import { buildingPath, cellsPath, gridPath, precisionModel, streetCellsPath, streetPath, undecidedPath, type CaseId } from "./precision.model";
import scene from "../Scene.module.css";
import panel from "../Panel.module.css";
import styles from "./SafeScenes.module.css";

const values = { cell: pointCell, n: streetCells.length, all: cellCount };
const outcomeLabel = { point: "point", street: "streetOnly", withheld: "withheld", empty: "noAnswer", "no-request": "noRequest" } as const satisfies Record<Outcome, string>;
const placeLabel = { building: "cell", street: "cells", undecided: "noCell", empty: "nothing", unsearched: "nothing" } as const satisfies Record<CaseId, string>;
const pointsOf = (outcome: Outcome) => (outcome === "point" ? 1 : 0);
const corner = (value: number, whole: number) => `${(value / whole) * 100}%`;

/** SAFE, third example: what five invented records may show on a map with a local grid. */
export default function PrecisionScene(props: SceneProps) {
  const copy = useMemo(() => fillSceneCopy(precisionCopy[props.locale], values), [props.locale]);
  const { labels } = copy;
  const [byHand, setByHand] = useState<CaseId | null>(null);
  const model = useMemo(() => precisionModel(byHand), [byHand]);
  const handle = useScene({ id: "safe-precision", model, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = handle;
  const chosen = precisionCases.find(({ id }) => id === byHand);
  const result = chosen ? labels.result
    .replace("{name}", labels[chosen.id]).replace("{outcome}", labels[outcomeLabel[outcomeOf(chosen)]])
    .replace("{requests}", String(chosen.requests)).replace("{candidates}", String(chosen.candidates))
    .replace("{points}", String(pointsOf(outcomeOf(chosen)))).replace("{place}", labels[placeLabel[chosen.id]]) : "";
  const held = byHand === null ? null : { text: result, release: () => setByHand(null) };

  return (
    <SceneFigure
      {...props}
      id="safe-precision"
      scene={handle}
      copy={copy}
      held={held}
      inspector={(
        <SceneInspector locale={props.locale} held={held}>
          <Choice label={labels.choose} options={precisionCases.map(({ id }, index) => ({ value: id, label: String(index + 1), name: `${index + 1} ${labels[id]}` }))} chosen={byHand} onChoose={setByHand} />
        </SceneInspector>
      )}
    >
      <div className={panel.panel}>
        <div className={styles.split}>
          <div className={styles.outcomes}>
            <span className={styles.outcomeHead}>{labels.record}</span>
            {[labels.requests, labels.candidates, labels.points].map((name) => <span key={name} className={`${styles.outcomeHead} ${styles.count}`}>{name}</span>)}
            {precisionCases.map((item, index) => {
              const outcome = outcomeOf(item);
              return [
                <span key={item.id} className={`${styles.outcomeRow} ${styles.outcomeName}`} {...bindHtml(`case-${item.id}`)}>
                  <span>{index + 1} {labels[item.id]}</span>
                  <small>{labels[outcomeLabel[outcome]]}</small>
                </span>,
                ...Object.entries({ requests: item.requests, candidates: item.candidates, points: pointsOf(outcome) }).map(([column, count]) => (
                  <span key={`${item.id}-${column}`} className={`${styles.outcomeRow} ${styles.count}`} {...bindHtml(`case-${item.id}`)}>{count}</span>
                )),
              ];
            })}
          </div>

          <div className={`${styles.map} ${styles.wholeMap} ${panel.mapCell}`}>
            <div className={panel.canvas} style={{ aspectRatio: `${PRECISION_MAP.width} / ${PRECISION_MAP.height}` }}>
              <svg viewBox={`0 0 ${PRECISION_MAP.width} ${PRECISION_MAP.height}`} focusable="false">
                <path className={styles.gridLine} d={gridPath} />
                <path className={styles.cellLit} d={streetCellsPath} {...bind("map-street")} />
                <path className={styles.cellLit} d={cellsPath([pointCell])} {...bind("map-building")} />
                <path className={scene.contextStrong} d={streetPath} />
                <path className={scene.contextStrong} d="M118 15L112 206L126 285M262 15V176L270 285" />
                <path className={scene.bodyQuiet} d={undecidedPath} />
                <path className={scene.bodyQuiet} d={buildingPath} />
                <path className={styles.confirmedStreet} d={streetPath} {...bind("map-street")} />
                <g {...bind("map-building")}>
                  <path className={styles.confirmed} d={buildingPath} />
                  <circle className={styles.pointRing} cx={point[0]} cy={point[1]} r="5.5" />
                </g>
                <path className={styles.hypothesis} d={undecidedPath} {...bind("map-undecided")} />
              </svg>
              {Array.from({ length: GRID.columns }, (_, column) => (
                <span key={`c${column}`} className={`${panel.place} ${panel.mono}`} style={{ top: "2.2%", left: corner(GRID.left + (column + 0.5) * GRID.size, PRECISION_MAP.width) }}>{cellName(column, 0)[0]}</span>
              ))}
              {Array.from({ length: GRID.rows }, (_, row) => (
                <span key={`r${row}`} className={`${panel.place} ${panel.mono}`} style={{ left: "2.4%", top: corner(GRID.top + (row + 0.5) * GRID.height, PRECISION_MAP.height) }}>{row + 1}</span>
              ))}
            </div>
          </div>

          <div className={`${styles.strip} ${panel.turns}`}>
            {(["building", "street", "undecided"] as const).map((id) => <p key={id} className={styles.captionName} {...bindHtml(`map-${id}`)}>{labels[placeLabel[id]]}</p>)}
            <p className={styles.captionTally} {...bindHtml("map-nothing")}>{labels.nothing}</p>
          </div>
        </div>
      </div>
    </SceneFigure>
  );
}
