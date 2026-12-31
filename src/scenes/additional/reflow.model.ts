import { arriving, leaving, leg, mix, round, type SceneModel } from "../progress.ts";

// Scene 06. An invented academy page in a browser window that narrows to the
// width of a phone. The three class cards are the same three elements
// throughout: they move from a row to two columns to one stack.

export const REFLOW_STAGE = { width: 720, height: 440 } as const;

export interface Box { x: number; y: number; width: number; height: number }

/** One layout of the page: the window and everything in it, in stage units. */
export interface Layout {
  frame: Box;
  title: { y: number; size: number };
  cards: readonly [Box, Box, Box];
}

export const PADDING = 24;
const TOP = 26;
const HEIGHT = 388;
/** Cards in `columns` columns of equal width inside a window, read left to right, top to bottom. */
const grid = (frame: Box, y: number, columns: number, gap: number, height: number, rowGap = gap): [Box, Box, Box] => {
  const width = (frame.width - 2 * PADDING - (columns - 1) * gap) / columns;
  return [0, 1, 2].map((index) => ({
    x: frame.x + PADDING + (index % columns) * (width + gap),
    y: y + Math.floor(index / columns) * (height + rowGap),
    width,
    height,
  })) as [Box, Box, Box];
};

const desktopFrame: Box = { x: 40, y: TOP, width: 640, height: HEIGHT };
const tabletFrame: Box = { x: 130, y: TOP, width: 460, height: HEIGHT };
const phoneFrame: Box = { x: 206, y: TOP, width: 308, height: HEIGHT };

const desktopTitle = { y: 124, size: 31 };
const tabletTitle = { y: 116, size: 28 };
const phoneTitle = { y: 110, size: 26 };

const desktop: Layout = { frame: desktopFrame, title: desktopTitle, cards: grid(desktopFrame, 258, 3, 16, 118) };
const twoColumns: Layout = { frame: tabletFrame, title: tabletTitle, cards: grid(tabletFrame, 226, 2, 14, 80) };
const phone: Layout = { frame: phoneFrame, title: phoneTitle, cards: grid(phoneFrame, 206, 1, 10, 52) };

/** The three layouts the window rests in: three cards in a row, two columns, one stack. */
export const layouts: readonly [Layout, Layout, Layout] = [desktop, twoColumns, phone];

// Between two resting layouts the page does what a narrowing page does: the
// window narrows and the columns are squeezed, a card that no longer fits drops
// to the next row, and the cards take the width that is free again. Moving in
// this order, no card ever passes over another.
const squeezedRow = grid(tabletFrame, 226, 3, 16, 80);
const squeezedColumns = grid(phoneFrame, 226, 2, 14, 80);
const stackedY = phone.cards.map((card) => card.y);

/** Every layout the page passes through, with its place between desktop (0), two columns (1) and the stack (2). */
const keyframes: readonly { at: number; layout: Layout }[] = [
  { at: 0, layout: desktop },
  // Three squeezed columns in the narrower window.
  { at: 0.45, layout: { frame: tabletFrame, title: tabletTitle, cards: squeezedRow } },
  // The third card has dropped to a second row.
  { at: 0.7, layout: { frame: tabletFrame, title: tabletTitle, cards: [squeezedRow[0], squeezedRow[1], { ...squeezedRow[2], y: twoColumns.cards[2].y }] } },
  { at: 1, layout: twoColumns },
  // Two squeezed columns at phone width.
  { at: 1.45, layout: { frame: phoneFrame, title: phoneTitle, cards: squeezedColumns } },
  // Each card has moved to its row of the stack; the second one is still in the right column.
  {
    at: 1.7,
    layout: {
      frame: phoneFrame,
      title: phoneTitle,
      cards: squeezedColumns.map((card, index) => ({ ...card, y: stackedY[index], height: phone.cards[index].height })) as [Box, Box, Box],
    },
  },
  { at: 2, layout: phone },
];

const mixBox = (from: Box, to: Box, t: number): Box => ({
  x: mix(from.x, to.x, t), y: mix(from.y, to.y, t), width: mix(from.width, to.width, t), height: mix(from.height, to.height, t),
});

/** The layout at a place between desktop (0), two columns (1) and the phone stack (2). */
export function layoutAt(position: number): Layout {
  const place = Math.min(2, Math.max(0, position));
  const next = Math.max(1, keyframes.findIndex((keyframe) => keyframe.at >= place));
  const from = keyframes[next - 1];
  const to = keyframes[next];
  const t = (place - from.at) / (to.at - from.at);
  return {
    frame: mixBox(from.layout.frame, to.layout.frame, t),
    title: { y: mix(from.layout.title.y, to.layout.title.y, t), size: mix(from.layout.title.size, to.layout.title.size, t) },
    cards: from.layout.cards.map((card, index) => mixBox(card, to.layout.cards[index], t)) as [Box, Box, Box],
  };
}

/** Cards that stand in the first row, and the rows they fill. */
export function cardGrid({ cards }: Layout): { columns: number; rows: number } {
  const tops = cards.map((card) => Math.round(card.y));
  return { columns: tops.filter((top) => top === tops[0]).length, rows: new Set(tops).size };
}

const boxVars = (box: Box) => ({ "--x": round(box.x), "--y": round(box.y), "--w": round(box.width), "--h": round(box.height) });

/** Stops: desktop layout, identify the class cards, two columns, phone stack. */
export const reflowModel: SceneModel = (progress) => {
  const identify = leg(progress, 0);
  const narrow = leg(progress, 1);
  const stack = leg(progress, 2);
  const layout = layoutAt(narrow + stack);
  const { frame } = layout;
  return {
    frame: { ...boxVars(frame), "--radius": round(mix(10, 26, stack)) },
    bar: { "--x": round(frame.x), "--y": round(frame.y + 34), "--w": round(frame.width) },
    dots: { "--x": round(frame.x + 16), "--y": round(frame.y + 17), opacity: 1 - stack },
    notch: { "--x": round(frame.x + frame.width / 2), "--y": round(frame.y + 17), opacity: stack },
    brand: { "--x": round(frame.x + PADDING), "--y": round(frame.y + 64) },
    links: { "--x": round(frame.x + frame.width - PADDING), "--y": round(frame.y + 64), opacity: leaving(narrow) },
    menu: { "--x": round(frame.x + frame.width - PADDING), "--y": round(frame.y + 64), opacity: arriving(narrow) },
    title: { "--x": round(frame.x + PADDING), "--y": round(layout.title.y), "--w": round(frame.width - 2 * PADDING), "--fs": round(layout.title.size) },
    "card-0": boxVars(layout.cards[0]),
    "card-1": boxVars(layout.cards[1]),
    "card-2": boxVars(layout.cards[2]),
    identified: { opacity: identify },
    // One readout at a time: each is gone before the next stands in its place.
    "width-wide": { opacity: leaving(narrow) },
    "width-medium": { opacity: arriving(narrow) * leaving(stack) },
    "width-narrow": { opacity: arriving(stack) },
    columns: { text: String(cardGrid(layout).columns) },
    "key-cards": { "--lit": identify },
  };
};
