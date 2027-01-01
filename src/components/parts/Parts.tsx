import styles from "./Parts.module.css";

interface PartsProps {
  /** What stands beside each other with a dot between. */
  items: readonly string[];
  /** A name for the list, where it is one: a row of tools. Without it the parts are one line of text. */
  label?: string;
  list?: boolean;
}

/**
 * Parts of a line with a dot between them. A part that does not fit goes to the next line as a whole, and the dot
 * before it is not seen there: no line begins or ends with one. The dots are text, so a copied line still reads
 * "A · B". Of a list they are not read out: it says by itself where an item ends.
 */
export function Parts({ items, label, list = false }: PartsProps) {
  const [Row, Part] = list ? (["ul", "li"] as const) : (["span", "span"] as const);
  return (
    <Row className={styles.parts} aria-label={label}>
      {items.map((item, index) => (
        <Part key={item} className={styles.part}>
          {index > 0 ? <i className={styles.dot} aria-hidden={list || undefined}>{" · "}</i> : null}
          {item}
        </Part>
      ))}
    </Row>
  );
}

/** The parts of a text that is written in one line: "A · B". */
export const partsOf = (text: string) => text.split(" · ");
