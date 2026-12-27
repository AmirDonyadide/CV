import { useId, useState, type CSSProperties, type ReactNode } from "react";
import type { Locale } from "../sections/Hero/hero.types";
import type { StopIndex } from "./progress";
import type { SceneCopy, SceneHeading, SceneProps, SceneVariant } from "./scene.types";
import { sceneAnchor, sceneCodes, sceneSizes, type SceneId } from "./scenes.registry";
import { sceneTitles, sceneUiCopy } from "./scenes.titles";
import type { SceneHandle } from "./useScene";
import styles from "./Scene.module.css";

const stopNumbers = ["01", "02", "03", "04"] as const;

function SceneHeader({ id, locale, heading: Heading, titleId }: {
  id: SceneId; locale: Locale; heading: SceneHeading; titleId: string;
}) {
  return (
    <div className={styles.header}>
      <Heading id={titleId} className={styles.title}>
        <span className={styles.code} aria-hidden="true">{sceneCodes[id]}</span>
        {sceneTitles[locale][id].title}
      </Heading>
      <span className={styles.tag}>{sceneUiCopy[locale].illustrative}</span>
    </div>
  );
}

/** A line under a drawing whose divider the visitor moves: an arrow to either side and the words "drag to compare". */
export function DragHint({ locale }: { locale: Locale }) {
  return (
    <span className={styles.dragHint} aria-hidden="true">
      <svg viewBox="0 0 26 12" focusable="false"><path d="M6 1 1 6l5 5M20 1l5 5-5 5M1 6h24" /></svg>
      {sceneUiCopy[locale].dragHint}
    </span>
  );
}

const stageStyle = (id: SceneId): CSSProperties => ({ aspectRatio: `${sceneSizes[id][0]} / ${sceneSizes[id][1]}` });

interface SceneFigureProps extends SceneProps {
  id: SceneId;
  scene: SceneHandle;
  copy: SceneCopy;
  /** Shown above the drawing, inside the scene (the written instruction of an NL2MAP example). */
  lead?: ReactNode;
  /** Key and readouts under the drawing. */
  aside?: ReactNode;
  /** The drawing: one SVG and its overlay labels. */
  children: ReactNode;
}

/**
 * The figure around a drawing. A preview shows the drawing with the name of
 * the step it is at and its summary; the full example adds four step buttons,
 * the text of the current step and a note on what is invented. Both draw a
 * line that follows the scene's progress.
 */
export function SceneFigure({ id, locale, variant, heading, scene, copy, lead, aside, children }: SceneFigureProps) {
  const ui = sceneUiCopy[locale];
  const titleId = useId();
  const summaryId = useId();
  // The text of the last step the visitor chose. It is read out once, when the scene has reached
  // that step. When the scene moves on by other means or the language changes, it no longer
  // describes what is shown and is dropped for good: scroll coming back to the step does not repeat it.
  const [announced, setAnnounced] = useState<{ stop: StopIndex; locale: Locale; text: string; reached: boolean } | null>(null);
  if (announced) {
    const there = announced.stop === scene.stop;
    if (announced.locale !== locale || (announced.reached && !there)) setAnnounced(null);
    else if (!announced.reached && there) setAnnounced({ ...announced, reached: true });
  }
  const announcement = announced && announced.stop === scene.stop && announced.locale === locale ? announced.text : "";

  const select = (index: StopIndex) => {
    scene.goToStop(index);
    // Only a step the visitor chose is announced; progress set from outside is not.
    const stop = copy.stops[index];
    setAnnounced({
      stop: index, locale, reached: index === scene.stop, text: `${ui.stepOf(index + 1, copy.stops.length)}: ${stop.name}. ${stop.text}`,
    });
  };

  return (
    <figure
      ref={scene.rootRef}
      id={variant === "full" ? sceneAnchor(id) : undefined}
      className={styles.scene}
      data-scene-id={id}
      data-scene-variant={variant}
      data-scene-stop={scene.stop}
      // A link to the example moves the focus to it, so the keyboard goes on from the example.
      tabIndex={variant === "full" ? -1 : undefined}
      aria-labelledby={titleId}
      aria-describedby={summaryId}
    >
      <SceneHeader id={id} locale={locale} heading={heading} titleId={titleId} />
      {lead}
      <div className={styles.stage} style={stageStyle(id)} data-scene-stage aria-hidden="true">{children}</div>
      {aside ? <div className={styles.aside} aria-hidden="true">{aside}</div> : null}
      <figcaption>
        {variant === "full" ? (
          <>
            <div className={styles.controls} data-scene-essential>
              <ol className={styles.steps} aria-label={ui.stepsLabel} data-scene-meter>
                {copy.stops.map((stop, index) => (
                  <li key={stopNumbers[index]}>
                    <button
                      type="button"
                      className={styles.step}
                      aria-current={index === scene.stop ? "step" : undefined}
                      aria-label={`${ui.stepOf(index + 1, copy.stops.length)}: ${stop.name}`}
                      onClick={() => select(index as StopIndex)}
                    >
                      <span aria-hidden="true">{stopNumbers[index]}</span>
                    </button>
                  </li>
                ))}
              </ol>
              <div className={styles.stepTexts}>
                {copy.stops.map((stop, index) => (
                  // Only the current step is shown and read out; the others hold their space.
                  <p
                    key={stopNumbers[index]}
                    className={styles.stepText}
                    data-scene-step-text={index === scene.stop ? "" : undefined}
                    hidden={index !== scene.stop}
                  >
                    <strong>{stop.name}</strong>
                    {stop.text}
                  </p>
                ))}
              </div>
            </div>
            <p className={styles.note}>{copy.note}</p>
            <p id={summaryId} className={styles.srOnly}>{sceneTitles[locale][id].summary}</p>
            <p className={styles.srOnly} role="status">{announcement}</p>
          </>
        ) : (
          <>
            {/* Names the state the drawing is in. The summary below says it all in words, so this is not read out. */}
            <div className={styles.previewSteps} aria-hidden="true">
              <span className={styles.previewRail} data-scene-meter />
              <span className={styles.previewNames}>
                {copy.stops.map((stop, index) => (
                  <span key={stopNumbers[index]} data-current={index === scene.stop ? "" : undefined}>
                    <b>{stopNumbers[index]}</b>{stop.name}
                  </span>
                ))}
              </span>
            </div>
            <p id={summaryId} className={styles.summary}>{sceneTitles[locale][id].summary}</p>
          </>
        )}
      </figcaption>
    </figure>
  );
}

/**
 * Stands in for a drawing that is still loading or could not be loaded. It
 * keeps the drawing's box, and after a failure it says in words what the
 * example shows.
 */
export function SceneFallback({ id, locale, variant, heading, failed = false }: {
  id: SceneId; locale: Locale; variant: SceneVariant; heading: SceneHeading; failed?: boolean;
}) {
  const ui = sceneUiCopy[locale];
  const titleId = useId();
  return (
    <figure
      id={variant === "full" ? sceneAnchor(id) : undefined}
      className={styles.scene}
      data-scene-id={id}
      data-scene-variant={variant}
      data-scene-state={failed ? "failed" : "loading"}
      tabIndex={variant === "full" ? -1 : undefined}
      aria-labelledby={titleId}
    >
      <SceneHeader id={id} locale={locale} heading={heading} titleId={titleId} />
      <div className={styles.stage} style={stageStyle(id)} data-scene-stage>
        {failed
          ? <p className={styles.failed}>{ui.loadFailed}</p>
          : <span className={styles.srOnly} role="status">{ui.loading}</span>}
      </div>
      <figcaption>
        <p className={styles.summary}>{sceneTitles[locale][id].summary}</p>
      </figcaption>
    </figure>
  );
}
