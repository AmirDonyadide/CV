import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import type { Locale } from "../sections/Hero/hero.types";
import type { StopIndex } from "./progress";
import type { SceneCopy, SceneHeading, SceneProps, SceneVariant } from "./scene.types";
import { narrowSceneSizes, sceneAnchor, sceneSizes, type SceneId } from "./scenes.registry";
import { sceneTitles, sceneUiCopy } from "./scenes.titles";
import type { SceneHandle } from "./useScene";
import styles from "./Scene.module.css";

/** Milliseconds a chosen step may take to be reached. After that the visitor has stopped the scene on its way there. */
const ARRIVAL_TIMEOUT = 3000;

const stopNumbers = ["01", "02", "03", "04"] as const;

function SceneHeader({ id, locale, heading: Heading, titleId }: {
  id: SceneId; locale: Locale; heading: SceneHeading; titleId: string;
}) {
  return (
    <div className={styles.header}>
      <Heading id={titleId} className={styles.title}>{sceneTitles[locale][id].title}</Heading>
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

const ratio = ([width, height]: readonly [number, number]) => `${width} / ${height}`;
const stageStyle = (id: SceneId) => ({ "--stage-ratio": ratio(sceneSizes[id]), "--stage-ratio-narrow": ratio(narrowSceneSizes[id] ?? sceneSizes[id]) }) as CSSProperties;

/** A choice made by hand: in words, and with the way back to the steps. */
export interface HeldChoice {
  text: string;
  release: () => void;
}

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
  /** A control laid over the drawing for a keyboard and a screen reader. The drawing itself stays hidden from the latter. */
  control?: ReactNode;
  /** Set while a visitor's own choice holds the drawing: what it shows then, and how to let go of it. */
  held?: HeldChoice | null;
  /** Buttons with which a visitor chooses what a full example shows. They stand above its steps. */
  inspector?: ReactNode;
}

/**
 * The figure around a drawing. A preview shows the drawing with the name of
 * the step it is at and its summary; the full example adds four step buttons,
 * the text of the current step and a note on what is invented. Both draw a
 * line that follows the scene's progress.
 */
export function SceneFigure({ id, locale, variant, heading, scene, copy, lead, aside, children, control, held = null, inspector }: SceneFigureProps) {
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
  // A step that was not reached is forgotten: the page coming to it much later is not the answer to that choice.
  const awaited = announced !== null && !announced.reached ? announced : null;
  useEffect(() => {
    if (!awaited) return;
    const timer = window.setTimeout(() => setAnnounced((current) => (current === awaited ? null : current)), ARRIVAL_TIMEOUT);
    return () => window.clearTimeout(timer);
  }, [awaited]);
  const announcement = announced && announced.stop === scene.stop && announced.locale === locale ? announced.text : "";

  const select = (index: StopIndex) => {
    // A step is a choice as well: the drawing follows it again, and does not stay with the one made before.
    held?.release();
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
      // Said when a link to the example takes the focus here.
      aria-describedby={variant === "full" ? summaryId : undefined}
    >
      <SceneHeader id={id} locale={locale} heading={heading} titleId={titleId} />
      {/* The drawing in words, read where the drawing stands. A preview shows these words below it. */}
      {variant === "full" ? <p id={summaryId} className={styles.srOnly}>{sceneTitles[locale][id].summary}</p> : null}
      {lead}
      <div className={styles.stage} style={stageStyle(id)} data-scene-stage>
        <div className={styles.drawing} aria-hidden="true">{children}</div>
        {control}
      </div>
      {aside ? <div className={styles.aside} aria-hidden="true">{aside}</div> : null}
      <figcaption>
        {variant === "full" ? (
          <>
            {inspector}
            <div className={styles.controls} data-scene-essential>
              <ol className={styles.steps} aria-label={ui.stepsLabel} data-scene-meter>
                {copy.stops.map((stop, index) => (
                  <li key={stopNumbers[index]}>
                    <button
                      type="button"
                      className={styles.step}
                      aria-current={index === scene.stop && !held ? "step" : undefined}
                      // The visible "01" is part of the name, so the button can be called by what it shows.
                      aria-label={`${ui.stepOf(stopNumbers[index], copy.stops.length)}: ${stop.name}`}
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
                    data-scene-step-text={index === scene.stop && !held ? "" : undefined}
                    hidden={index !== scene.stop || held !== null}
                  >
                    <strong>{stop.name}</strong>
                    {stop.text}
                  </p>
                ))}
                {/* What holds the drawing now, in the place of the steps. The inspector says it aloud. */}
                {held ? <p className={styles.stepText} aria-hidden="true"><strong>{ui.yourChoice}</strong>{held.text}</p> : null}
              </div>
            </div>
            <p className={styles.note}>{copy.note}</p>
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
            <p className={styles.summary}>{sceneTitles[locale][id].summary}</p>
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
