import {
  BLOCK_BASE, COLUMNS, GROUND, ROWS, bridge, cellCentre, classAt, contourRows, cornerHeight, houses, lightAt, riverBackwards, riverBanks, road,
  type Cell, type GroundLine,
} from "./valley.geometry";
import { classShown, isHidden, viewAt, type View } from "./valley.camera";

/** What one picture of the valley shows. Lengths are CSS pixels, so lines keep their weight at every size. */
export interface ValleyPicture {
  readonly width: number;
  readonly height: number;
  /** Place in the story, 0 to 1 (see valley.camera.ts). */
  readonly progress: number;
  readonly cell: Cell;
}

/** Pixels the canvas reaches past the picture on every side: the ring round a cell at the edge is not cut off there. */
export const BLEED = 14;

type Colour = readonly [red: number, green: number, blue: number];

/** The four classes, lowest first. The legend takes its colours from here as well. */
export const CLASS_COLOURS: readonly Colour[] = [[20, 41, 50], [32, 84, 105], [57, 138, 163], [214, 163, 102]];
export const cssColour = ([red, green, blue]: Colour) => `rgb(${red} ${green} ${blue})`;

/** The bare ground, in shade and in full light. */
const SHADE: Colour = [9, 17, 21];
const LIT: Colour = [47, 70, 82];

const corner = (column: number, row: number) => row * (COLUMNS + 1) + column;
const cornerX = new Float32Array((COLUMNS + 1) * (ROWS + 1));
const cornerY = new Float32Array((COLUMNS + 1) * (ROWS + 1));

function projectCorners(view: View) {
  const { halfWidth, halfDepth } = GROUND;
  for (let row = 0; row <= ROWS; row += 1) {
    const y = (row / ROWS) * 2 * halfDepth - halfDepth;
    for (let column = 0; column <= COLUMNS; column += 1) {
      const x = (column / COLUMNS) * 2 * halfWidth - halfWidth;
      const index = corner(column, row);
      cornerX[index] = view.x(x, y);
      cornerY[index] = view.y(x, y, cornerHeight(column, row));
    }
  }
}

function trace(context: CanvasRenderingContext2D, view: View, line: GroundLine, start = true) {
  for (let index = 0; index < line.length; index += 3) {
    const [x, y] = [view.x(line[index], line[index + 1]), view.y(line[index], line[index + 1], line[index + 2])];
    if (start && index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
}

function stroke(context: CanvasRenderingContext2D, colour: string, width: number) {
  context.strokeStyle = colour;
  context.lineWidth = width;
  context.stroke();
}

/** The two sides of the block of land that face the viewer. They fold away as the camera climbs. */
function paintBlock(context: CanvasRenderingContext2D, view: View) {
  if (view.rise < 0.02) return;
  const sides = [
    { length: COLUMNS, at: (step: number) => ({ column: step, row: ROWS }), fill: "#0f171b" },
    { length: ROWS, at: (step: number) => ({ column: COLUMNS, row: step }), fill: "#121e24" },
  ];
  for (const { length, at, fill } of sides) {
    const foot = (step: number) => {
      const { column, row } = at(step);
      const [x, y] = [(column / COLUMNS) * 2 * GROUND.halfWidth - GROUND.halfWidth, (row / ROWS) * 2 * GROUND.halfDepth - GROUND.halfDepth];
      return [view.x(x, y), view.y(x, y, BLOCK_BASE)] as const;
    };
    context.beginPath();
    for (let step = 0; step <= length; step += 1) {
      const { column, row } = at(step);
      context.lineTo(cornerX[corner(column, row)], cornerY[corner(column, row)]);
    }
    context.lineTo(...foot(length));
    context.lineTo(...foot(0));
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    stroke(context, "#3c5059", 1);
  }
}

/** The edge of the land. Its two far sides are drawn before the ground, so the hills hide them. */
function paintEdge(context: CanvasRenderingContext2D, side: "far" | "near") {
  context.beginPath();
  if (side === "far") {
    for (let row = ROWS; row >= 0; row -= 1) context.lineTo(cornerX[corner(0, row)], cornerY[corner(0, row)]);
    for (let column = 0; column <= COLUMNS; column += 1) context.lineTo(cornerX[corner(column, 0)], cornerY[corner(column, 0)]);
  } else {
    for (let column = 0; column <= COLUMNS; column += 1) context.lineTo(cornerX[corner(column, ROWS)], cornerY[corner(column, ROWS)]);
    for (let row = ROWS; row >= 0; row -= 1) context.lineTo(cornerX[corner(COLUMNS, row)], cornerY[corner(COLUMNS, row)]);
  }
  stroke(context, "#8ea6ae", side === "far" ? 1.8 : 1.1);
}

/** Longest distance between two cells: the spread of the classes is measured against it. */
const LONGEST = Math.hypot(COLUMNS, ROWS);

function paintGround(context: CanvasRenderingContext2D, view: View, progress: number, cell: Cell) {
  // The lines of a row are drawn once the next row stands in front of it, so that row does not cut into them.
  const paintContours = (row: number, covered: number) => {
    for (const [lines, width, strength] of [[contourRows[row].light, 0.8, 0.42], [contourRows[row].heavy, 1.25, 0.78]] as const) {
      context.beginPath();
      for (let index = 0; index < lines.length; index += 5) {
        const level = lines[index + 4];
        context.moveTo(view.x(lines[index], lines[index + 1]), view.y(lines[index], lines[index + 1], level));
        context.lineTo(view.x(lines[index + 2], lines[index + 3]), view.y(lines[index + 2], lines[index + 3], level));
      }
      context.globalAlpha = strength * (1 - 0.4 * covered);
      stroke(context, "#c4dade", width);
    }
    context.globalAlpha = 1;
  };
  const covered = classShown(progress, 0.6);

  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      const lit = lightAt(column, row);
      const shown = classShown(progress, Math.hypot(column - cell.column, row - cell.row) / LONGEST);
      const layer = CLASS_COLOURS[classAt({ column, row }) - 1];
      const [red, green, blue] = [0, 1, 2].map((part) => {
        const ground = SHADE[part] + (LIT[part] - SHADE[part]) * lit;
        return Math.round(ground + (layer[part] * (0.72 + 0.42 * lit) - ground) * shown);
      });
      const colour = `rgb(${red},${green},${blue})`;
      const [a, b] = [corner(column, row), corner(column, row + 1)];
      context.beginPath();
      context.moveTo(cornerX[a], cornerY[a]);
      context.lineTo(cornerX[a + 1], cornerY[a + 1]);
      context.lineTo(cornerX[b + 1], cornerY[b + 1]);
      context.lineTo(cornerX[b], cornerY[b]);
      context.closePath();
      context.fillStyle = colour;
      context.fill();
      // Closes the hairline between two neighbours.
      stroke(context, colour, 0.8);
    }
    // The cells themselves: they are what the layers are aligned to, so the bare ground shows them faintly.
    context.beginPath();
    for (let column = 0; column <= COLUMNS; column += 1) {
      const [a, b] = [corner(column, row), corner(column, row + 1)];
      context.moveTo(cornerX[a], cornerY[a]);
      context.lineTo(cornerX[b], cornerY[b]);
      if (column < COLUMNS) context.lineTo(cornerX[b + 1], cornerY[b + 1]);
    }
    context.globalAlpha = 0.13 * (1 - 0.55 * covered);
    stroke(context, "#9cc3cf", 0.7);
    context.globalAlpha = 1;
    if (row > 0) paintContours(row - 1, covered);
  }
  paintContours(ROWS - 1, covered);
}

function paintRiverAndRoad(context: CanvasRenderingContext2D, view: View) {
  const weight = Math.max(0.62, Math.min(1, view.scale / 240));
  context.beginPath();
  trace(context, view, riverBanks[0]);
  trace(context, view, riverBackwards, false);
  context.closePath();
  context.fillStyle = "#2796bb";
  context.fill();
  for (const bank of riverBanks) {
    context.beginPath();
    trace(context, view, bank);
    stroke(context, "#a6eefd", 1.2 * weight);
  }

  const line = (points: GroundLine, layers: readonly (readonly [string, number])[]) => {
    for (const [colour, width] of layers) {
      context.beginPath();
      trace(context, view, points);
      stroke(context, colour, width * weight);
    }
  };
  line(road, [["#0c1418", 5.4], ["#cfcfc2", 1.8]]);
  context.lineCap = "butt";
  line(bridge, [["#080e10", 11], ["#dfe8e4", 8], ["#1a2b31", 4.8]]);
  context.lineCap = "round";

  for (const { base, roof } of houses) {
    context.beginPath();
    trace(context, view, base);
    context.closePath();
    context.fillStyle = "#141f24";
    context.fill();
    // The two walls that face the viewer, between the ground and the roof.
    for (const [from, to] of [[1, 2], [2, 3]]) {
      context.beginPath();
      for (const [corners, index] of [[base, from], [base, to], [roof, to], [roof, from]] as const) {
        const [x, y, z] = corners.subarray(index * 3, index * 3 + 3);
        context.lineTo(view.x(x, y), view.y(x, y, z));
      }
      context.closePath();
      context.fillStyle = "#33464e";
      context.fill();
    }
    context.beginPath();
    trace(context, view, roof);
    context.closePath();
    context.fillStyle = "#6d858d";
    context.fill();
    stroke(context, "#e2ebe7", weight);
  }
}

/**
 * Outlines the followed cell on the ground and rings it, so that it is found again in every view. Behind a hill
 * its lines are broken and faint, as hidden edges are drawn. Returns its middle and the size of the ring.
 */
function paintCell(context: CanvasRenderingContext2D, view: View, { column, row }: Cell) {
  const [a, b] = [corner(column, row), corner(column, row + 1)];
  const [x, y, z] = cellCentre({ column, row });
  const middle = { x: view.x(x, y), y: view.y(x, y, z) };
  const outline = () => {
    context.beginPath();
    for (const index of [a, a + 1, b + 1, b]) context.lineTo(cornerX[index], cornerY[index]);
    context.closePath();
  };
  const radius = Math.min(20, Math.max(12, view.scale * 0.078));
  const ring = () => {
    context.beginPath();
    context.arc(middle.x, middle.y, radius, 0, Math.PI * 2);
  };
  if (isHidden(view, { column, row })) {
    context.setLineDash([3, 3.5]);
    context.globalAlpha = 0.75;
    ring();
    stroke(context, "#eafcff", 1.2);
    context.setLineDash([]);
    context.globalAlpha = 1;
    return { ...middle, radius };
  }
  outline();
  stroke(context, "#071014", 4.6);
  outline();
  stroke(context, "#ffffff", 2);
  ring();
  stroke(context, "#071014", 3.4);
  ring();
  stroke(context, "#eafcff", 1.4);
  return { ...middle, radius };
}

/** Paints one picture and returns where the followed cell stands in it. */
export function paintValley(context: CanvasRenderingContext2D, { width, height, progress, cell }: ValleyPicture) {
  const view = viewAt(progress, width, height);
  context.clearRect(-BLEED, -BLEED, width + 2 * BLEED, height + 2 * BLEED);
  context.lineJoin = "round";
  context.lineCap = "round";
  projectCorners(view);
  paintBlock(context, view);
  paintEdge(context, "far");
  paintGround(context, view, progress, cell);
  paintRiverAndRoad(context, view);
  paintEdge(context, "near");
  return paintCell(context, view, cell);
}
