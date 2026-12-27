export type Point = { readonly x: number; readonly y: number };
export type CircleNode = { readonly point: Point; readonly radius: number };
export type Segment = { readonly start: Point; readonly end: Point };
export type Rectangle = Point & { readonly width: number; readonly height: number };
export type Transform = Point & { readonly scaleX: number; readonly scaleY: number };
export function trimSegmentBetweenCircles(a: CircleNode, b: CircleNode): Segment | null {
  if (a.radius < 0 || b.radius < 0) throw new RangeError("Circle radii must be nonnegative");
  const dx = b.point.x - a.point.x;
  const dy = b.point.y - a.point.y;
  const length = Math.hypot(dx, dy);
  if (length <= a.radius + b.radius) return null;
  return {
    start: { x: a.point.x + (dx / length) * a.radius, y: a.point.y + (dy / length) * a.radius },
    end: { x: b.point.x - (dx / length) * b.radius, y: b.point.y - (dy / length) * b.radius },
  };
}
export function resolveEdges<Key extends string>(
  nodes: Record<Key, CircleNode>,
  edges: readonly { from: Key; to: Key }[],
) {
  return edges.map((edge) => ({
    from: nodes[edge.from],
    to: nodes[edge.to],
    segment: trimSegmentBetweenCircles(nodes[edge.from], nodes[edge.to]),
  }));
}
export function rectangleAnchor(rectangle: Rectangle, side: "left" | "right" | "top" | "bottom"): Point {
  return {
    x: rectangle.x + rectangle.width * (side === "left" ? 0 : side === "right" ? 1 : 0.5),
    y: rectangle.y + rectangle.height * (side === "top" ? 0 : side === "bottom" ? 1 : 0.5),
  };
}
export function transformPoint(point: Point, transform: Transform): Point {
  return { x: transform.x + point.x * transform.scaleX, y: transform.y + point.y * transform.scaleY };
}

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
export const segmentPath = ({ start, end }: Segment) => `M${point(start)}L${point(end)}`;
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
