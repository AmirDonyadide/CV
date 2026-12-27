/** A vertex as a pair, the compact form the project illustrations are written in. */
export type XY = readonly [x: number, y: number];

const round = (value: number) => Math.round(value * 100) / 100;

/** A closed path through the vertices. */
export const polygonPath = (vertices: readonly XY[]) =>
  `${vertices.map(([x, y], index) => `${index ? "L" : "M"}${round(x)} ${round(y)}`).join("")}Z`;

/** An open path through the vertices. */
export const linePath = (vertices: readonly XY[]) =>
  vertices.map(([x, y], index) => `${index ? "L" : "M"}${round(x)} ${round(y)}`).join("");

/** Signed area: positive when the vertices run clockwise on screen (y grows downward). */
export function signedArea(vertices: readonly XY[]): number {
  let twice = 0;
  for (let index = 0; index < vertices.length; index += 1) {
    const [x1, y1] = vertices[index];
    const [x2, y2] = vertices[(index + 1) % vertices.length];
    twice += x1 * y2 - x2 * y1;
  }
  return twice / 2;
}

export const polygonArea = (vertices: readonly XY[]) => Math.abs(signedArea(vertices));

export function bounds(vertices: readonly XY[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of vertices) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
}

/** Even-odd test. A point exactly on an edge may fall on either side. */
export function pointInPolygon([x, y]: XY, vertices: readonly XY[]): boolean {
  let inside = false;
  for (let index = 0, previous = vertices.length - 1; index < vertices.length; previous = index, index += 1) {
    const [xi, yi] = vertices[index];
    const [xj, yj] = vertices[previous];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

const cross = (a: XY, b: XY, c: XY) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

/** True when the open segments a–b and c–d cross at one interior point. */
export function segmentsCross(a: XY, b: XY, c: XY, d: XY): boolean {
  const d1 = cross(c, d, a);
  const d2 = cross(c, d, b);
  const d3 = cross(a, b, c);
  const d4 = cross(a, b, d);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/** A polygon is simple when no two of its edges cross. */
export function isSimplePolygon(vertices: readonly XY[]): boolean {
  const count = vertices.length;
  for (let first = 0; first < count; first += 1) {
    for (let second = first + 1; second < count; second += 1) {
      if (segmentsCross(vertices[first], vertices[(first + 1) % count], vertices[second], vertices[(second + 1) % count])) {
        return false;
      }
    }
  }
  return true;
}

/**
 * True when two polygons share any area: their outlines cross, or one lies
 * inside the other. Polygons that only touch along an edge do not count.
 */
export function polygonsIntersect(first: readonly XY[], second: readonly XY[]): boolean {
  for (let i = 0; i < first.length; i += 1) {
    for (let j = 0; j < second.length; j += 1) {
      if (segmentsCross(first[i], first[(i + 1) % first.length], second[j], second[(j + 1) % second.length])) return true;
    }
  }
  return pointInPolygon(first[0], second) || pointInPolygon(second[0], first);
}

/** The vertex turned by `degrees` (clockwise on screen) about `centre`. */
export function rotate([x, y]: XY, degrees: number, [cx, cy]: XY): XY {
  const angle = (degrees * Math.PI) / 180;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [round(cx + (x - cx) * cos - (y - cy) * sin), round(cy + (x - cx) * sin + (y - cy) * cos)];
}

/** The centre of a rectangle's corners, or of any convex outline. */
export function centroid(vertices: readonly XY[]): XY {
  let x = 0, y = 0;
  for (const [vx, vy] of vertices) {
    x += vx;
    y += vy;
  }
  return [round(x / vertices.length), round(y / vertices.length)];
}
