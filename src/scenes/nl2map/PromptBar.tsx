import type { SceneHandle } from "../useScene";
import styles from "../Scene.module.css";

/**
 * The written instruction above an NL2MAP example. The placeholder gives way
 * to the prompt (node `prompt`), then the operation appears (node `operation`).
 */
export function PromptBar({ scene, placeholder, prompt, operation }: {
  scene: SceneHandle; placeholder: string; prompt: string; operation: string;
}) {
  return (
    <div className={styles.prompt} aria-hidden="true">
      <span className={styles.promptMark}>&gt;_</span>
      <span className={styles.promptText}>
        <span className={styles.promptPlaceholder} {...scene.bindHtml("placeholder")}>{placeholder}</span>
        <span {...scene.bindHtml("prompt")}>{prompt}</span>
      </span>
      <span className={styles.chip} {...scene.bindHtml("operation")}>{operation}</span>
    </div>
  );
}
