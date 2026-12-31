import { useMemo, useState, type CSSProperties } from "react";
import { requestsCopy } from "../copy/safe-requests.copy";
import { fillSceneCopy, type SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { Choice, SceneInspector } from "../SceneInspector";
import { useScene } from "../useScene";
import { apartRows, forms, requests, sharedRequest, sourceRows } from "./requests.data";
import { formPlaces, links, requestPlaces, requestsModel, rowPlaces, type Place } from "./requests.model";
import { RawText } from "./RawText";
import panel from "../Panel.module.css";
import styles from "./SafeScenes.module.css";

const counts = { rows: sourceRows.length, forms: forms.length, requests: requests.length, served: sharedRequest.rows.length, apart: apartRows.join(", ") };
const at = ({ x, y, width, height }: Place) => ({ "--x": x, "--y": y, "--w": width, "--h": height }) as CSSProperties;
const head = ({ x, width }: Place) => ({ "--x": x, "--w": width }) as CSSProperties;

/** SAFE, second example: records, their search forms, and the fewer requests they share. */
export default function SharedRequestsScene(props: SceneProps) {
  const copy = useMemo(() => fillSceneCopy(requestsCopy[props.locale], counts), [props.locale]);
  const { labels } = copy;
  const [byHand, setByHand] = useState<string | null>(null);
  const model = useMemo(() => requestsModel(byHand), [byHand]);
  const handle = useScene({ id: "safe-requests", model, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = handle;
  const chosen = requests.find((request) => request.id === byHand);
  const result = chosen
    ? labels.result.replace("{id}", chosen.id).replace("{postcode}", chosen.postcode).replace("{text}", chosen.text).replace("{formCount}", String(chosen.forms.length)).replace("{rowIds}", chosen.rows.join(", "))
    : "";
  const held = byHand === null ? null : { text: result, release: () => setByHand(null) };

  return (
    <SceneFigure
      {...props}
      id="safe-requests"
      scene={handle}
      copy={copy}
      held={held}
      inspector={(
        <SceneInspector locale={props.locale} held={held}>
          <Choice label={labels.choose} options={requests.map(({ id }) => ({ value: id, label: id }))} chosen={byHand} onChoose={setByHand} />
        </SceneInspector>
      )}
    >
      <div className={panel.panel}>
        <div className={styles.flow}>
          <svg className={styles.links} viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
            <g {...bind("links-forms")}>{links.map((link) => <path key={link.form} className={styles.link} d={link.toForm} {...bind(`link-${link.form}`)} />)}</g>
            <g {...bind("links-requests")}>{links.map((link) => <path key={link.form} className={styles.link} d={link.toRequest} {...bind(`link-${link.form}`)} />)}</g>
          </svg>
          <p className={styles.columnHead} style={head(rowPlaces[0])}><b>{counts.rows}</b>{labels.rows}</p>
          <p className={styles.columnHead} {...withStyle(bindHtml("head-forms"), head(formPlaces[0]))}><b>{counts.forms}</b>{labels.forms}</p>
          <p className={styles.columnHead} {...withStyle(bindHtml("head-requests"), head(requestPlaces[0]))}><b>{counts.requests}</b>{labels.requests}</p>
          {sourceRows.map((row, index) => (
            <div key={row.id} className={styles.box} {...withStyle(bindHtml(`row-${row.id}`), at(rowPlaces[index]))}>
              <small>{row.id} · {row.postcode}</small>
              {row.spellings.map((line) => <span key={line} className={panel.mono}><RawText value={line} /></span>)}
            </div>
          ))}
          {forms.map((form, index) => (
            <div key={form.id} className={styles.box} {...withStyle(bindHtml(`form-${form.id}`), at(formPlaces[index]))}>
              <small>{form.row} · {form.postcode}</small>
              <span className={panel.mono}>{form.text}</span>
            </div>
          ))}
          {requests.map((request, index) => (
            <div key={request.id} className={styles.box} {...withStyle(bindHtml(`request-${request.id}`), at(requestPlaces[index]))}>
              <small>{labels.request.replace("{id}", request.id)} · {request.postcode}</small>
              <span className={panel.mono}>{request.text}</span>
              <small>{request.rows.length === 1 ? labels.servesOne : labels.serves.replace("{n}", String(request.rows.length))}</small>
            </div>
          ))}
        </div>
      </div>
    </SceneFigure>
  );
}

/** A painted node that also has a place of its own: its first style and its place, in one. */
function withStyle(props: Record<string, unknown>, style: CSSProperties) {
  return { ...props, style: { ...style, ...(props.style as CSSProperties | undefined) } };
}
