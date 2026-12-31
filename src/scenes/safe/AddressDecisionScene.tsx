import { useMemo, useState, type CSSProperties } from "react";
import { addressCopy } from "../copy/safe-address.copy";
import { fillSceneCopy, type SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { Choice, SceneInspector } from "../SceneInspector";
import { useScene } from "../useScene";
import {
  candidateIds, candidates, comparedFields, decision, extraSpaces, fieldIds, fields, levelOf, record, tallyOf, verdictsOf,
  type Candidate, type CandidateId, type Verdict,
} from "./address.data";
import { NEIGHBOURHOOD, addressModel, houses, otherStreets, otherTownStreet, shapes, street, townBorder, townLabels } from "./address.model";
import { RawText } from "./RawText";
import scene from "../Scene.module.css";
import panel from "../Panel.module.css";
import styles from "./SafeScenes.module.css";

const byId = (id: CandidateId) => candidates[candidateIds.indexOf(id)];
const { chosen } = decision;
const rival = candidates.find((candidate) => tallyOf(candidate).conflict > 0);
const values = {
  spaces: extraSpaces, filled: comparedFields.length, fields: fieldIds.length, compared: comparedFields.length,
  chosen: chosen?.id ?? "", agreeing: chosen ? tallyOf(chosen).match : 0, town: chosen?.values.town ?? "",
  rival: rival?.id ?? "", rivalPostcode: rival?.values.postcode ?? "", street: candidates.find((candidate) => levelOf(candidate) === "street")?.id ?? "",
  postcode: fields.postcode ?? "", unit: fields.unit ?? "",
};
const signs: Readonly<Record<Verdict, string>> = { match: "=", conflict: "≠", missing: "–" };
const verdictKinds = ["match", "conflict", "missing"] as const;
const placeOf = ({ values: found }: Candidate) => `${[found.road, found.number].filter(Boolean).join(" ")}, ${found.postcode} ${found.town}`;
const onMap = ([x, y]: readonly [number, number]) => ({ "--x": (x / NEIGHBOURHOOD.width) * 100, "--y": (y / NEIGHBOURHOOD.height) * 100 }) as CSSProperties;

/** SAFE, first example: one address, from its raw text to a building in one of two towns, and a unit that stays open. */
export default function AddressDecisionScene(props: SceneProps) {
  const copy = useMemo(() => fillSceneCopy(addressCopy[props.locale], values), [props.locale]);
  const { labels } = copy;
  const [byHand, setByHand] = useState<CandidateId | null>(null);
  const model = useMemo(() => addressModel(byHand), [byHand]);
  const handle = useScene({ id: "safe-address", model, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = handle;

  const raw = (value: string) => <RawText value={value} extra={bindHtml("extra")} />;
  const tally = (candidate: Candidate) =>
    verdictKinds.reduce((text, kind) => text.replace(`{${kind}}`, String(tallyOf(candidate)[kind])), labels.tally);
  const inWords = (id: CandidateId) => {
    const verdicts = verdictsOf(byId(id));
    return labels.result.replace("{n}", id).replace("{place}", placeOf(byId(id)))
      .replace("{verdicts}", comparedFields.map((field) => `${labels[field]}: ${labels[verdicts[field] ?? "missing"]}`).join(", "));
  };
  const held = byHand === null ? null : { text: inWords(byHand), release: () => setByHand(null) };

  return (
    <SceneFigure
      {...props}
      id="safe-address"
      scene={handle}
      copy={copy}
      held={held}
      inspector={(
        <SceneInspector locale={props.locale} held={held}>
          <Choice label={labels.choose} options={candidateIds.map((value) => ({ value, label: value }))} chosen={byHand} onChoose={setByHand} />
        </SceneInspector>
      )}
    >
      <div className={panel.panel}>
        <div className={styles.split}>
          <div className={styles.record}>
            <dl className={`${styles.source} ${panel.stepsBack}`} {...bindHtml("source")}>
              <div className={panel.head}><span>{labels.source}</span><span className={panel.number} {...bindHtml("spaces")}>{labels.spaces}</span></div>
              <dt>{labels.address}</dt>
              <dd className={panel.mono}>{record.address.map((line) => <span key={line}>{raw(line)}</span>)}</dd>
              <dt>{labels.postcode}</dt>
              <dd className={panel.mono}><span>{raw(record.postcode)}</span></dd>
              <dt>{labels.town}</dt>
              <dd><span>{labels.empty}</span></dd>
            </dl>

            <div className={styles.table}>
              <span className={`${panel.number} ${styles.acrossNames}`} {...bindHtml("filled")}>{labels.filled}</span>
              <span className={styles.orderName}>
                <span {...bindHtml("as-found")}>{labels.asFound}</span>
                <span {...bindHtml("ranked")}>{labels.ranked}</span>
              </span>
              <span className={styles.acrossNames} />
              {candidates.map(({ id }) => (
                <span key={id} className={`${styles.cell} ${styles.cellHead} ${panel.mono}`} {...bindHtml(`candidate-${id}`)}>{id}</span>
              ))}
              {fieldIds.map((field) => {
                const compared = comparedFields.includes(field);
                return [
                  <span key={`${field}-name`} className={styles.fieldName} {...bindHtml(`field-${field}`)}>{labels[field]}</span>,
                  <span key={`${field}-value`} className={`${fields[field] === null ? styles.absent : styles.fieldValue}${compared ? "" : ` ${styles.acrossColumns}`}`} {...bindHtml(`field-${field}`)}>
                    {fields[field] ?? labels.notGiven}
                    {field === "town" ? <span className={styles.aside} {...bindHtml("town")}>{labels.townFound}</span> : null}
                  </span>,
                  ...(compared ? candidates.map((candidate) => {
                    const verdict = verdictsOf(candidate)[field] ?? "missing";
                    return <span key={`${field}-${candidate.id}`} className={`${styles.cell} ${styles[verdict]} ${panel.mono}`} {...bindHtml(`candidate-${candidate.id}`)}>{signs[verdict]}</span>;
                  }) : []),
                ];
              })}
              {/* The three sums are the key to the signs above them as well. */}
              {verdictKinds.map((kind) => [
                <span key={kind} className={`${styles.fieldName} ${styles.acrossNames}`} {...bindHtml("tallies")}>
                  <span className={`${styles.sign} ${styles[kind]} ${panel.mono}`}>{signs[kind]}</span>{labels[`${kind}Row`]}
                </span>,
                ...candidates.map((candidate) => (
                  <span key={`${kind}-${candidate.id}`} className={`${styles.cell} ${tallyOf(candidate)[kind] === 0 ? styles.missing : styles[kind]}`} {...bindHtml(`candidate-${candidate.id}`)}>{tallyOf(candidate)[kind]}</span>
                )),
              ])}
            </div>
          </div>

          <div className={`${styles.map} ${panel.mapCell}`}>
            <div className={panel.canvas} style={{ aspectRatio: `${NEIGHBOURHOOD.width} / ${NEIGHBOURHOOD.height}` }}>
              <svg viewBox={`0 0 ${NEIGHBOURHOOD.width} ${NEIGHBOURHOOD.height}`} focusable="false">
                <path className={scene.contextStrong} d={otherStreets} />
                <path className={scene.contextStrong} d={otherTownStreet} />
                <path className={scene.contextStrong} d={street} />
                <path className={scene.bodyQuiet} d={houses} />
                <path className={scene.boundary} d={townBorder} />
                {candidates.map((candidate) => (
                  <g key={candidate.id} {...bind(`candidate-${candidate.id}`)} onClick={() => props.variant === "full" && setByHand(candidate.id)}>
                    <path className={levelOf(candidate) === "street" ? styles.streetBand : `${styles.candidateLine} ${styles.candidateBody}`} d={shapes[candidate.id].path} />
                    {shapes[candidate.id].units ? <path className={scene.contextStrong} d={shapes[candidate.id].units} /> : null}
                  </g>
                ))}
                {chosen ? (
                  <>
                    <path className={levelOf(chosen) === "street" ? styles.confirmedStreet : styles.confirmed} d={shapes[chosen.id].path} {...bind("found")} />
                    <path className={styles.hypothesis} d={shapes[chosen.id].units} {...bind("unresolved")} />
                  </>
                ) : null}
              </svg>
              {townLabels.map(({ of, at }) => (
                <span key={of} className={panel.place} style={onMap(at)}>
                  {byId(of).values.town} <span className={panel.mono} {...bindHtml("postcodes")}>{byId(of).values.postcode}</span>
                </span>
              ))}
              {candidates.map(({ id }) => (
                <span key={id} className={panel.place} style={onMap(shapes[id].badge)}>
                  <span className={`${panel.badge} ${panel.mono}`} {...bindHtml(`candidate-${id}`)}>{id}</span>
                </span>
              ))}
            </div>
          </div>

          <div className={`${styles.strip} ${panel.turns}`}>
            <p className={styles.captionTally} {...bindHtml("idle")}>{labels.noCandidates}</p>
            {candidates.map((candidate) => (
              <div key={candidate.id} {...bindHtml(`caption-${candidate.id}`)}>
                <p className={styles.captionName}>{candidate.id} · {placeOf(candidate)}</p>
                <p className={styles.captionTally}>{tally(candidate)}{levelOf(candidate) === "street" ? `. ${labels.streetOnly}` : ""}</p>
              </div>
            ))}
            {chosen ? (
              <div {...bindHtml("decision")}>
                <p className={styles.captionName}>{chosen.id} · {placeOf(chosen)}</p>
                <p className={styles.outcome}>{levelOf(chosen) === "building" ? labels.buildingFound : labels.streetOnly}</p>
                {decision.unresolved.includes("unit") ? <p className={styles.unresolved}>{labels.unitOpen}</p> : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </SceneFigure>
  );
}
