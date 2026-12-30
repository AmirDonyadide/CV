export type Point = { readonly x: number; readonly y: number };
export type CircleNode = { readonly point: Point; readonly radius: number };
export type Segment = { readonly start: Point; readonly end: Point };

/** A flat plane drawn as a rhombus: its centre and the half-lengths of its two diagonals. */
export type IsoPlane = { readonly centre: Point; readonly halfWidth: number; readonly halfHeight: number };

/**
 * A point on such a plane. `u` runs along the edge that falls to the right and
 * `v` along the edge that falls to the left, both from the far corner (0..1).
 */
export function isoPlanePoint(plane: IsoPlane, u: number, v: number): Point {
  return {
    x: Math.round((plane.centre.x + plane.halfWidth * (u - v)) * 100) / 100,
    y: Math.round((plane.centre.y - plane.halfHeight + plane.halfHeight * (u + v)) * 100) / 100,
  };
}

export const point = ({ x, y }: Point) => `${x} ${y}`;
const segmentPath = ({ start, end }: Segment) => `M${point(start)}L${point(end)}`;
export const polylinePath = (points: readonly Point[]) => points.map((p, i) => `${i ? "L" : "M"}${point(p)}`).join("");

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Open chevron for a diagram connector: its tip sits on `tip` and it points
 * away from `from`. Diagrams draw arrowheads as geometry, not as filled marker
 * triangles, so their connectors match the interface arrows and keep the same
 * hairline at every scale.
 */
export function chevronPath(from: Point, tip: Point, length = 8, halfWidth = 4.5): string {
  const dx = tip.x - from.x;
  const dy = tip.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (distance === 0) throw new RangeError("A chevron needs a direction");
  const ux = dx / distance;
  const uy = dy / distance;
  const baseX = tip.x - ux * length;
  const baseY = tip.y - uy * length;
  return `M${round(baseX - uy * halfWidth)} ${round(baseY + ux * halfWidth)}L${round(tip.x)} ${round(tip.y)}L${round(baseX + uy * halfWidth)} ${round(baseY - ux * halfWidth)}`;
}

/** A straight connector that ends in an open chevron. */
export const arrowPath = (segment: Segment, length?: number, halfWidth?: number) =>
  `${segmentPath(segment)}${chevronPath(segment.start, segment.end, length, halfWidth)}`;

/** A connector through several points that ends in an open chevron. */
export function polylineArrowPath(points: readonly Point[], length?: number, halfWidth?: number): string {
  if (points.length < 2) throw new RangeError("A connector needs at least two points");
  return `${polylinePath(points)}${chevronPath(points[points.length - 2], points[points.length - 1], length, halfWidth)}`;
}
