import { pieces } from "./address.data";
import styles from "./SafeScenes.module.css";

/** A supplied value as it came: every space that cleaning takes away is a dot. `extra` lets a scene fade those dots. */
export const RawText = ({ value, extra }: { value: string; extra?: Record<string, unknown> }) => (
  <>
    {pieces(value).map((piece) => (piece.extra
      ? <span key={piece.at} className={styles.extra} {...extra}>{"·".repeat(piece.text.length)}</span>
      : <span key={piece.at}>{piece.text}</span>))}
  </>
);
