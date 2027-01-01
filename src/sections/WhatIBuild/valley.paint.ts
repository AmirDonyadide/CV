import type { XY } from "../../geometry/polygon.ts";
import type { Theme } from "../../theme/theme.ts";
import { classShown, layerOffset, middleOf, viewAt, type View } from "./valley.camera.ts";
import {
  CELL, COLUMNS, GROUND, ROWS, bridge, cellCentre, classAt, contours, houses, lightAt, riverBanks, road, type Cell,
} from "./valley.geometry.ts";
import { markReach } from "./valley.labels.ts";

/** What one picture of the map shows. Lengths are CSS pixels, so lines keep their weight at every size. */
export interface ValleyPicture {
  readonly width: number;
  readonly height: number;
  /** Place in the story, 0 to 1 (see valley.camera.ts). */
  readonly progress: number;
  readonly cell: Cell;
  readonly theme: Theme;
}

/** Pixels the canvas reaches past the picture on every side: the mark of a cell at the edge is not cut off there. */
export const BLEED = 14;

type Colour = readonly [red: number, green: number, blue: number];

interface Palette {
  /** The four classes, lowest first. The legend takes its colours from here as well. */
  readonly classes: readonly [Colour, Colour, Colour, Colour];
  /** The bare ground, in shade and in full light. */
  readonly shade: Colour;
  readonly light: Colour;
  readonly contour: Colour;
  /** Contours over the classes have to hold against darker and against lighter colours. */
  readonly contourOnClasses: Colour;
  readonly grid: string;
  readonly sample: string;
  readonly river: string;
  readonly bank: string;
  readonly road: string;
  readonly roadEdge: string;
  readonly house: string;
  readonly houseEdge: string;
  readonly frame: string;
  readonly number: string;
  readonly marked: string;
  readonly wash: string;
  /** The outline of the marked cell, and what sets it off from any class. */
  readonly outline: string;
  readonly halo: string;
}

/**
 * The canvas has its own colours in both themes. They are looked up once, not read from the page for every picture.
 * The marked cell leads in every step, so the classes are muted and the highest is the only warm one. The water is
 * the hero's (--water and --banks in HeroStage.module.css): a river is the same thing on both drawings.
 */
export const PALETTES: Readonly<Record<Theme, Palette>> = {
  dark: {
    classes: [[18, 34, 41], [29, 62, 75], [45, 98, 114], [178, 134, 89]],
    shade: [11, 17, 21], light: [38, 54, 63],
    contour: [196, 218, 222], contourOnClasses: [220, 235, 238], grid: "#9cc3cf", sample: "#9cc3cf",
    river: "#154559", bank: "#5fb2c5", road: "#c9c8ba", roadEdge: "#0c1418", house: "#b9c6ca", houseEdge: "#0c1418",
    frame: "#66808a", number: "#8d969d", marked: "#45bfe6", wash: "rgb(69 191 230 / 0.2)", outline: "#ffffff", halo: "#071014",
  },
  light: {
    classes: [[242, 240, 232], [205, 218, 212], [163, 192, 194], [206, 153, 108]],
    shade: [222, 218, 204], light: [252, 251, 246],
    contour: [138, 122, 75], contourOnClasses: [77, 74, 56], grid: "#5c7680", sample: "#5c7680",
    river: "#a5d3e1", bank: "#237f9d", road: "#fffdf6", roadEdge: "#5b625f", house: "#37474f", houseEdge: "#f7f5ee",
    frame: "#7f8d92", number: "#54636e", marked: "#0b6582", wash: "rgb(11 101 130 / 0.16)", outline: "#0d1c26", halo: "#fffefa",
  },
};
export const cssColour = ([red, green, blue]: Colour) => `rgb(${red} ${green} ${blue})`;
const between = (from: Colour, to: Colour, share: number): Colour => {
  const part = (index: 0 | 1 | 2) => Math.round(from[index] + (to[index] - from[index]) * share);
  return [part(0), part(1), part(2)];
};

// --- Paths, in units of the ground. They are built once and then only moved and scaled. ------------

const middle = ([ax, ay]: XY, [bx, by]: XY): XY => [(ax + bx) / 2, (ay + by) / 2];
/** A line through the middles of its pieces, bent at its points: close up a contour is a curve and not a chain. */
function addCurve(path: Path2D, line: readonly XY[]) {
  const closed = line.length > 3 && Math.hypot(line[0][0] - line[line.length - 1][0], line[0][1] - line[line.length - 1][1]) < 1e-6;
  if (closed) path.moveTo(...middle(line[0], line[1]));
  else path.moveTo(...line[0]);
  for (let index = 1; index < line.length - 1; index += 1) path.quadraticCurveTo(...line[index], ...middle(line[index], line[index + 1]));
  if (closed) path.quadraticCurveTo(...line[0], ...middle(line[0], line[1]));
  else path.lineTo(...line[line.length - 1]);
}
const curves = (lines: readonly (readonly XY[])[]) => {
  const path = new Path2D();
  lines.forEach((line) => addCurve(path, line));
  return path;
};
const outline = (points: readonly XY[], path = new Path2D()) => {
  points.forEach(([x, y], index) => (index === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
  path.closePath();
  return path;
};
function drawPaths() {
  const buildings = new Path2D();
  houses.forEach((plan) => outline(plan, buildings));
  return {
    fine: curves(contours.fine),
    heavy: curves(contours.heavy),
    water: outline([...riverBanks[0], ...[...riverBanks[1]].reverse()]),
    banks: curves(riverBanks),
    road: curves([road]),
    bridge: curves([bridge]),
    buildings,
  };
}
let paths: ReturnType<typeof drawPaths> | undefined;

// --- The picture ------------------------------------------------------------------------------------

/** Paints in units of the ground. `width` turns a line of so many pixels into those units. */
function onGround(context: CanvasRenderingContext2D, view: View, paint: (width: (pixels: number) => number) => void, moved: XY = [0, 0]) {
  context.save();
  context.translate(view.x(moved[0]), view.y(moved[1]));
  context.scale(view.scale, view.scale);
  paint((pixels) => pixels / view.scale);
  context.restore();
}

function stroke(context: CanvasRenderingContext2D, colour: string, width: number, path?: Path2D) {
  context.strokeStyle = colour;
  context.lineWidth = width;
  if (path) context.stroke(path);
  else context.stroke();
}

/** The cells that lie in the picture, first and last, along one side. */
const visible = (from: number, to: number, zero: number, size: number, count: number) =>
  [Math.max(0, Math.floor((from - zero) / size)), Math.min(count - 1, Math.floor((to - zero) / size))] as const;

function paintCells(context: CanvasRenderingContext2D, view: View, { progress, cell }: ValleyPicture, { classes, shade, light }: Palette) {
  const size = CELL * view.scale;
  const [left, top] = [view.x(-GROUND.halfWidth), view.y(-GROUND.halfDepth)];
  const columns = visible(view.frame.left, view.frame.right, left, size, COLUMNS);
  const rows = visible(view.frame.top, view.frame.bottom, top, size, ROWS);
  for (let row = rows[0]; row <= rows[1]; row += 1) {
    for (let column = columns[0]; column <= columns[1]; column += 1) {
      const shown = classShown(progress, Math.hypot(column - cell.column, row - cell.row));
      const own = classes[classAt({ column, row }) - 1];
      const lit = lightAt(column, row);
      // A cell that has its class has exactly the colour of the legend: its slope is told by the contours.
      context.fillStyle = cssColour(shown === 1 ? own : between(between(shade, light, lit), own, shown));
      // Half a pixel more to the right and below closes the seam to the next cell, which is painted over it.
      context.fillRect(left + column * size, top + row * size, size + 0.6, size + 0.6);
    }
  }
}

/** Where a layer starts, before it is moved into its place: cells to the east and to the south. */
const BESIDE = { contours: [-0.34, 0.26], grid: [0.44, -0.3] } as const;

function paintContours(context: CanvasRenderingContext2D, view: View, progress: number, covered: number, palette: Palette) {
  const { fine, heavy } = paths!;
  const beside = layerOffset(progress) * CELL;
  onGround(context, view, (width) => {
    const colour = cssColour(between(palette.contour, palette.contourOnClasses, covered));
    // Far out there are many lines on few pixels: the fine ones step back.
    context.globalAlpha = (0.62 - 0.32 * view.out) * (1 - 0.3 * covered);
    stroke(context, colour, width(1 - 0.2 * view.out), fine);
    context.globalAlpha = 0.95 - 0.35 * covered - 0.18 * view.out;
    stroke(context, colour, width(1.7 - 0.5 * view.out), heavy);
  }, [BESIDE.contours[0] * beside, BESIDE.contours[1] * beside]);
}

/** The cells' edges and the middles they are sampled at. They are what all layers are aligned to. */
function paintGrid(context: CanvasRenderingContext2D, view: View, progress: number, covered: number, palette: Palette) {
  const size = CELL * view.scale;
  const beside = layerOffset(progress) * size;
  const [left, top] = [view.x(-GROUND.halfWidth) + BESIDE.grid[0] * beside, view.y(-GROUND.halfDepth) + BESIDE.grid[1] * beside];
  const { frame } = view;
  const columns = visible(frame.left, frame.right, left, size, COLUMNS + 1);
  const rows = visible(frame.top, frame.bottom, top, size, ROWS + 1);
  context.beginPath();
  for (let column = columns[0]; column <= columns[1]; column += 1) {
    context.moveTo(left + column * size, frame.top);
    context.lineTo(left + column * size, frame.bottom);
  }
  for (let row = rows[0]; row <= rows[1]; row += 1) {
    context.moveTo(frame.left, top + row * size);
    context.lineTo(frame.right, top + row * size);
  }
  // On the whole map the classes show the cells by themselves.
  context.globalAlpha = (0.42 - 0.34 * view.out) * (1 - 0.25 * covered);
  stroke(context, palette.grid, 1);
  const near = 1 - view.out;
  if (near > 0.02) {
    context.beginPath();
    for (let row = rows[0]; row <= rows[1]; row += 1) {
      for (let column = columns[0]; column <= columns[1]; column += 1) {
        const [x, y] = [left + (column + 0.5) * size, top + (row + 0.5) * size];
        context.moveTo(x - 2, y);
        context.lineTo(x + 2, y);
        context.moveTo(x, y - 2);
        context.lineTo(x, y + 2);
      }
    }
    context.globalAlpha = 0.75 * near * (1 - 0.5 * covered);
    stroke(context, palette.sample, 1);
  }
  context.globalAlpha = 1;
}

function paintPlace(context: CanvasRenderingContext2D, view: View, palette: Palette) {
  const { water, banks, road: way, bridge: over, buildings } = paths!;
  const weight = Math.max(0.62, Math.min(1.5, view.scale / 300));
  onGround(context, view, (width) => {
    context.fillStyle = palette.river;
    context.fill(water);
    stroke(context, palette.bank, width(1.2 * weight), banks);
    context.lineCap = "butt";
    stroke(context, palette.roadEdge, width(5 * weight), way);
    stroke(context, palette.roadEdge, width(9 * weight), over);
    stroke(context, palette.road, width(6.4 * weight), over);
    stroke(context, palette.roadEdge, width(5 * weight), over);
    stroke(context, palette.road, width(2.6 * weight), way);
    context.lineCap = "round";
    context.fillStyle = palette.house;
    context.fill(buildings);
    stroke(context, palette.houseEdge, width(0.8), buildings);
  });
}

/** The marked cell: its outline, brackets around it, and a line to the number of its column and of its row. Returns its middle. */
function paintMark(context: CanvasRenderingContext2D, view: View, cell: Cell, covered: number, palette: Palette) {
  const size = CELL * view.scale;
  const { x, y } = middleOf(view, cell);
  const { frame } = view;
  const reach = markReach(view);

  context.setLineDash([2, 3]);
  context.beginPath();
  context.moveTo(x, y - reach);
  context.lineTo(x, frame.top);
  context.moveTo(x - reach, y);
  context.lineTo(frame.left, y);
  stroke(context, palette.halo, 2.6);
  stroke(context, palette.marked, 1.2);
  context.setLineDash([]);

  if (covered < 1) {
    context.globalAlpha = 1 - covered;
    context.fillStyle = palette.wash;
    context.fillRect(x - size / 2, y - size / 2, size, size);
    context.globalAlpha = 1;
  }
  const box = () => {
    context.beginPath();
    context.rect(x - size / 2, y - size / 2, size, size);
  };
  box();
  stroke(context, palette.halo, 4.4);
  box();
  stroke(context, palette.outline, 1.9);

  const arm = Math.max(5, Math.min(12, size * 0.22));
  context.beginPath();
  for (const [sideX, sideY] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    context.moveTo(x + sideX * (reach - arm), y + sideY * reach);
    context.lineTo(x + sideX * reach, y + sideY * reach);
    context.lineTo(x + sideX * reach, y + sideY * (reach - arm));
  }
  context.lineCap = "square";
  stroke(context, palette.halo, 4);
  stroke(context, palette.marked, 2);
  context.lineCap = "round";
  return { x, y };
}

const NUMBERS = '500 11px ui-monospace, "SFMono-Regular", "Cascadia Mono", monospace';

/** The numbers of the columns over the map and of the rows beside it, as on the margin of a sheet. The marked cell's own always stand there. */
function paintMargin(context: CanvasRenderingContext2D, view: View, cell: Cell, palette: Palette) {
  const size = CELL * view.scale;
  const { frame } = view;
  const every = [1, 2, 4, 8, 16].find((step) => step * size >= 38) ?? 16;
  context.beginPath();
  context.rect(frame.left, frame.top, frame.right - frame.left, frame.bottom - frame.top);
  stroke(context, palette.frame, 1);
  context.font = NUMBERS;
  context.textBaseline = "middle";
  const side = (count: number, marked: number, at: (index: number) => number, from: number, to: number, gap: number, write: (text: string, place: number) => void) => {
    for (let index = 0; index < count; index += 1) {
      const place = at(index);
      const own = index === marked;
      if (place < from + 5 || place > to - 5 || (!own && (index + 1) % every !== 0) || (!own && Math.abs(place - at(marked)) < gap)) continue;
      context.fillStyle = own ? palette.marked : palette.number;
      write(String(index + 1), place);
    }
  };
  context.textAlign = "center";
  side(COLUMNS, cell.column, (index) => view.x(cellCentre({ column: index, row: 0 })[0]), frame.left, frame.right, 20, (text, x) => context.fillText(text, x, frame.top - 9));
  context.textAlign = "right";
  side(ROWS, cell.row, (index) => view.y(cellCentre({ column: 0, row: index })[1]), frame.top, frame.bottom, 14, (text, y) => context.fillText(text, frame.left - 6, y));
}

/** Paints one picture. Returns the view, and where the marked cell stands in it. */
export function paintValley(context: CanvasRenderingContext2D, picture: ValleyPicture) {
  const { width, height, progress, cell } = picture;
  paths ??= drawPaths();
  const palette = PALETTES[picture.theme];
  const view = viewAt(progress, width, height, cell);
  const covered = classShown(progress, 5);
  const { left, top, right, bottom } = view.frame;
  context.clearRect(-BLEED, -BLEED, width + 2 * BLEED, height + 2 * BLEED);
  context.lineJoin = "round";
  context.lineCap = "round";
  context.save();
  context.beginPath();
  context.rect(left, top, right - left, bottom - top);
  context.clip();
  paintCells(context, view, picture, palette);
  paintContours(context, view, progress, covered, palette);
  paintGrid(context, view, progress, covered, palette);
  paintPlace(context, view, palette);
  context.restore();
  paintMargin(context, view, cell, palette);
  return { view, mark: paintMark(context, view, cell, classShown(progress, 0), palette) };
}
