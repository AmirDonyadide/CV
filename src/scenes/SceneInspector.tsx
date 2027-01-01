import type { MouseEvent, ReactNode } from "react";
import type { Locale } from "../sections/Hero/hero.types";
import type { HeldChoice } from "./SceneFigure";
import { sceneUiCopy } from "./scenes.titles";
import styles from "./SceneInspector.module.css";

interface ChoiceProps<Value extends string> {
  label: string;
  /** `name` is said where the button shows only a number. It contains what is shown. */
  options: readonly { value: Value; label: string; name?: string }[];
  /** The option in use, or null while the walkthrough shows more than one. */
  chosen: Value | null;
  onChoose: (value: Value) => void;
}

/** One question a visitor can answer by hand: plain buttons, of which one is pressed. */
export function Choice<Value extends string>({ label, options, chosen, onChoose }: ChoiceProps<Value>) {
  return (
    <div className={styles.choice} role="group" aria-label={label}>
      <span className={styles.label} aria-hidden="true">{label}</span>
      {options.map((option) => (
        <button key={option.value} type="button" className={styles.option} aria-label={option.name} aria-pressed={option.value === chosen} onClick={() => onChoose(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

interface SceneInspectorProps {
  locale: Locale;
  /** Set once the visitor has chosen something: the drawing then stays as it is until they choose again, take a step or go back. */
  held: HeldChoice | null;
  children: ReactNode;
}

/**
 * Lets a visitor look into a drawing by hand. The scroll position and the step buttons play the walkthrough; a
 * choice made here holds the drawing still, whatever the page does, until the visitor returns to the walkthrough.
 */
export function SceneInspector({ locale, held, children }: SceneInspectorProps) {
  const ui = sceneUiCopy[locale];
  // The button goes away with the choice. The focus moves on to the step the drawing now shows.
  const resume = (event: MouseEvent<HTMLButtonElement>) => {
    const figure = event.currentTarget.closest("figure");
    figure?.querySelectorAll<HTMLElement>("[data-scene-meter] button")[Number(figure.dataset.sceneStop)]?.focus({ preventScroll: true });
    held?.release();
  };
  return (
    <div className={styles.inspector} data-scene-essential data-by-hand={held ? "" : undefined}>
      {children}
      {/* One place for both, so that a choice never moves the page. */}
      <span className={styles.mode}>
        <span data-shown={held ? undefined : ""}>{ui.follows}</span>
        <button type="button" className={styles.resume} data-shown={held ? "" : undefined} onClick={resume} disabled={!held}>{ui.resume}</button>
      </span>
      {/* Said when the choice changes, and never while the drawing moves by itself. */}
      <p className={styles.result} role="status">{held?.text}</p>
    </div>
  );
}
