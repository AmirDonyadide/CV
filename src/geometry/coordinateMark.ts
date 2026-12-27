// The coordinate mark is the site's identity symbol: two arms through a ring
// with an accent centre. One set of proportions serves the hero and the
// missing-page view. The favicon in index.html is its reduced form for 16 px:
// the ring is left out and the arms stop short of the centre.

const ARM = 62;
const RING = 9;
const CENTRE = 4.5;

const round = (value: number) => Math.round(value * 100) / 100;

export interface CoordinateMark {
  /** Half-length of each arm. */
  readonly arm: number;
  /** Radius of the ring the arms meet. */
  readonly ring: number;
  /** Radius of the accent centre. */
  readonly centre: number;
  /** Both arms as one path around the origin. */
  readonly arms: string;
}

/** The mark drawn around the origin with arms of the given half-length. */
export function coordinateMark(arm: number = ARM): CoordinateMark {
  if (!(arm > 0)) throw new RangeError("The coordinate mark needs a positive arm length");
  const scale = arm / ARM;
  return {
    arm,
    ring: round(RING * scale),
    centre: round(CENTRE * scale),
    arms: `M0 ${-arm}v${arm * 2}M${-arm} 0h${arm * 2}`,
  };
}
