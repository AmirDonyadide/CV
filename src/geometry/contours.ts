import type { XY } from "./polygon.ts";

/**
 * Contour lines of a sampled field (marching squares). `values[row][column]`
 * holds the field at grid node (column, row). Lines come back in grid
 * coordinates, joined end to end into the longest runs the segments allow.
 */
export function contourLines(values: readonly (readonly number[])[], level: number): XY[][] {
  const rows = values.length - 1;
  const columns = values[0].length - 1;
  const segments: [XY, XY][] = [];
  // Where the level crosses the edge between two nodes.
  const cut = (x1: number, y1: number, v1: number, x2: number, y2: number, v2: number): XY => {
    const t = (level - v1) / (v2 - v1);
    return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
  };

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const nw = values[row][column];
      const ne = values[row][column + 1];
      const se = values[row + 1][column + 1];
      const sw = values[row + 1][column];
      const code = (nw >= level ? 8 : 0) | (ne >= level ? 4 : 0) | (se >= level ? 2 : 0) | (sw >= level ? 1 : 0);
      if (code === 0 || code === 15) continue;
      const top = () => cut(column, row, nw, column + 1, row, ne);
      const right = () => cut(column + 1, row, ne, column + 1, row + 1, se);
      const bottom = () => cut(column, row + 1, sw, column + 1, row + 1, se);
      const left = () => cut(column, row, nw, column, row + 1, sw);
      switch (code) {
        case 1: case 14: segments.push([left(), bottom()]); break;
        case 2: case 13: segments.push([bottom(), right()]); break;
        case 3: case 12: segments.push([left(), right()]); break;
        case 4: case 11: segments.push([top(), right()]); break;
        case 6: case 9: segments.push([top(), bottom()]); break;
        case 7: case 8: segments.push([left(), top()]); break;
        // Saddles: the cell centre decides which corners are joined.
        case 5: case 10: {
          const high = (nw + ne + se + sw) / 4 >= level;
          if ((code === 5) === high) segments.push([left(), top()], [bottom(), right()]);
          else segments.push([left(), bottom()], [top(), right()]);
          break;
        }
        default: break;
      }
    }
  }
  // A level that passes exactly through a grid node cuts both edges of a cell at that node.
  // Such a segment has no length; drawn with round caps it would be a stray dot.
  return joinSegments(segments.filter(([a, b]) => key(a) !== key(b)));
}

const key = ([x, y]: XY) => `${Math.round(x * 1000)},${Math.round(y * 1000)}`;

/** Joins segments that share end points into polylines. */
export function joinSegments(segments: readonly (readonly [XY, XY])[]): XY[][] {
  const byEnd = new Map<string, number[]>();
  segments.forEach(([a, b], index) => {
    for (const end of [a, b]) {
      const list = byEnd.get(key(end));
      if (list) list.push(index);
      else byEnd.set(key(end), [index]);
    }
  });
  const used = Array.from({ length: segments.length }, () => false);
  const lines: XY[][] = [];

  const extend = (line: XY[], atEnd: boolean) => {
    for (;;) {
      const tip = atEnd ? line[line.length - 1] : line[0];
      const next = (byEnd.get(key(tip)) ?? []).find((index) => !used[index]);
      if (next === undefined) return;
      used[next] = true;
      const [a, b] = segments[next];
      const other = key(a) === key(tip) ? b : a;
      if (atEnd) line.push(other);
      else line.unshift(other);
    }
  };

  segments.forEach(([a, b], index) => {
    if (used[index]) return;
    used[index] = true;
    const line: XY[] = [a, b];
    extend(line, true);
    extend(line, false);
    lines.push(line);
  });
  return lines;
}
