import { Fragment, type ReactNode } from "react";
import styles from "./Scene.module.css";

type Values = Readonly<Record<string, string | number>>;
const NO_VALUES: Values = {};

interface ReadingProps {
  /** The words of the reading. A name in braces that `values` does not hold is painted by the scene under that key. */
  text: string;
  values?: Values;
  bindHtml: (key: string) => Record<string, unknown>;
  /** The node that shows and hides the reading. Without one it always stands. */
  when?: string;
  /** Says what the main reading leaves open. A drawing has one of these at the most. */
  support?: boolean;
}

/** A number that is read off the drawing, with the words that say of what. */
export function Reading({ text, values = NO_VALUES, bindHtml, when, support = false }: ReadingProps) {
  // A piece is known by where it stands in the text.
  const parts = Array.from(text.matchAll(/\{(\w+)\}|[^{]+/g), ({ 0: words, 1: name, index }) => ({ words, name, at: index }));
  return (
    <span className={support ? styles.support : undefined} {...(when ? bindHtml(when) : {})}>
      {parts.map(({ words, name, at }) => {
        if (name === undefined) return <Fragment key={at}>{words}</Fragment>;
        return name in values ? <Fragment key={at}>{values[name]}</Fragment> : <b key={at} {...bindHtml(name)} />;
      })}
    </span>
  );
}

/** The readings of a drawing, at the end of the line under it. */
export const Readings = ({ children }: { children: ReactNode }) => <span className={styles.readings}>{children}</span>;
