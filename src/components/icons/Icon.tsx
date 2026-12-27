import { GLYPH_GRID, glyphs, type Glyph, type GlyphName } from "./glyphs";
import styles from "./Icon.module.css";

interface IconProps {
  name: GlyphName;
  className?: string;
}

/**
 * A decorative glyph from the shared family. It takes the text colour and is
 * hidden from assistive technology: the control or heading beside it carries
 * the name.
 */
export function Icon({ name, className }: IconProps) {
  const glyph: Glyph = glyphs[name];
  return (
    <svg
      className={className ? `${styles.icon} ${className}` : styles.icon}
      viewBox={`0 0 ${GLYPH_GRID} ${GLYPH_GRID}`}
      aria-hidden="true"
      focusable="false"
      data-icon={name}
    >
      <path d={glyph.d} />
      {glyph.rings?.map(([cx, cy, r]) => <circle key={`ring-${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
      {glyph.dots?.map(([cx, cy, r]) => <circle className={styles.dot} key={`dot-${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
    </svg>
  );
}
