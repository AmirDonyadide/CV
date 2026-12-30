// Interface and geospatial glyphs, drawn on one grid so they read as a family.
//
// Grid: 24 x 24 units with 2 units of padding, so artwork stays inside 2..22.
// Every glyph is stroke-only (butt caps, mitre joins) apart from small filled
// dots. The stroke is constant in CSS pixels at any size; see Icon.module.css.

export const GLYPH_GRID = 24;
export const GLYPH_PADDING = 2;

/** A circle as [centre x, centre y, radius]. */
export type GlyphCircle = readonly [number, number, number];

export interface Glyph {
  /** Stroked outline. */
  readonly d: string;
  /** Stroked circles. */
  readonly rings?: readonly GlyphCircle[];
  /** Filled dots. */
  readonly dots?: readonly GlyphCircle[];
}

// The straight arrows share one head: 5.5 units deep and 9 units across (about
// 78 degrees), on a 17-unit shaft. Each direction has one meaning. Arrows that
// end a row of text (right, up-right, download) keep their ink within one unit
// of x = 20, so a column of them lines up on the right.
//
// Only glyphs the site uses are listed. The rest of the geospatial family
// (cartography, spatial analysis, remote sensing, geocoding, database) is kept with the
// design handoff until a page needs it.
export const glyphs = {
  /** Go on within this site. */
  "arrow-right": { d: "M3.5 12h17M15 7.5l5.5 4.5-5.5 4.5" },
  /** Leaves this site, or opens another application. */
  "arrow-up-right": { d: "M8.5 17.5l11-11M12.5 6.5h7v7" },
  /** Continue down the page. */
  "arrow-down": { d: "M12 3.5v17M7.5 15l4.5 5.5 4.5-5.5" },
  /** Saves a file: the arrow lands on a baseline. */
  download: { d: "M12 3.5v12.5M7.5 10.5l4.5 5.5 4.5-5.5M4.5 20.5h15" },
  /** Opens or closes content in place. */
  "chevron-down": { d: "M6 9.5l6 5.5 6-5.5" },
  menu: { d: "M4 8h16M4 16h16" },
  close: { d: "M6 6l12 12M18 6L6 18" },

  /** Small feed-forward network: two inputs, two hidden nodes, one output. */
  "machine-learning": {
    d: "M6.4 7h3.7M6.4 17h3.7M5.64 8.52l5.22 6.96M5.64 15.48l5.22-6.96M13.58 8.05l4.34 2.9M13.58 15.95l4.34-2.9",
    rings: [[4.5, 7, 1.9], [4.5, 17, 1.9], [12, 7, 1.9], [12, 17, 1.9], [19.5, 12, 1.9]],
  },
} as const satisfies Record<string, Glyph>;

export type GlyphName = keyof typeof glyphs;
