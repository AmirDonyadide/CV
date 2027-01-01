import { useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import { fillCellText, type ValleyCopy } from "./whatIBuild.copy";
import { useTheme } from "../../theme/useTheme";
import { SPREAD, groundAt, isMap, middleOf, scaleBar, viewAt, type View } from "./valley.camera";
import { COLUMNS, FOLLOWED_CELL, ROWS, cellAt, cellBeside, classAt, slopeOf, type Cell } from "./valley.geometry";
import { markBox, placeLabel, placeScale } from "./valley.labels";
import { BLEED, PALETTES, cssColour, paintValley, type ValleyPicture } from "./valley.paint";
import styles from "./WhatIBuild.module.css";

export interface ValleyMapHandle {
  /** Shows a moment of the story, 0 to 1. */
  show: (progress: number) => void;
}

interface ValleyMapProps {
  ref: Ref<ValleyMapHandle>;
  copy: ValleyCopy;
  /** Opens the map: its controls were reached while another step is shown. */
  onOpenMap: () => void;
  /** Leaves the controls of the map, so that the arrow keys scroll the page again. */
  onLeaveMap: () => void;
}

/** Cells an arrow key moves by, with and without the Shift key. */
const STRIDE = { one: 1, many: 5 } as const;
const ARROWS: Readonly<Record<string, readonly [columns: number, rows: number]>> = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
};
/** The box of the scale bar in pixels: its height, the room its longest words need, and what it has on both sides together. */
const SCALE_BOX = { height: 34, words: 62, around: 14 } as const;
/** Pixels a finger may move between touching and letting go and still have tapped. */
const TAP = 8;

const classValues = (cell: Cell) => ({ class: classAt(cell), slope: slopeOf(cell), column: cell.column + 1, row: cell.row + 1 });

/**
 * The map and the cell that is followed on it. The picture is painted outside React, for every place in the
 * story; React knows only the chosen cell, and whether the whole map is shown. On the whole map a cell is
 * chosen by pointer, or with two native sliders that lie unseen over the picture: they work with a keyboard,
 * and with the gestures of a screen reader on a phone.
 */
export function ValleyMap({ ref, copy, onOpenMap, onLeaveMap }: ValleyMapProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const scaleRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();
  const [cell, setCell] = useState<Cell>(FOLLOWED_CELL);
  const [open, setOpen] = useState(false);
  const [classed, setClassed] = useState(false);
  // The arrow keys move the cell: after the Tab key brought the focus to the map, or a click lent it to the map.
  const [focus, setFocus] = useState<"keyboard" | "pointer" | null>(null);
  // Said when a cell was chosen by pointer, in the language it was chosen in. The sliders say their own value.
  const [announced, setAnnounced] = useState<{ text: string; copy: ValleyCopy } | null>(null);
  const firstSliderRef = useRef<HTMLInputElement>(null);
  const lending = useRef(false);
  const picture = useRef<ValleyPicture>({ width: 0, height: 0, progress: 0, cell: FOLLOWED_CELL, theme });
  // The view of the last picture: a press is read with the very same one.
  const seen = useRef<View | null>(null);
  const pressed = useRef<{ x: number; y: number } | null>(null);
  const [descriptionId, hintId] = [useId(), useId()];

  const paint = useCallback(() => {
    const context = canvasRef.current?.getContext("2d");
    const label = labelRef.current;
    if (!context || !label || picture.current.width === 0) return;
    const { width, height, cell: marked } = picture.current;
    const { view, mark } = paintValley(context, picture.current);
    seen.current = view;

    const whole = viewAt(1, width, height, marked);
    const { box, below, stem } = placeLabel(view, mark, whole, middleOf(whole, marked), { width: label.offsetWidth, height: label.offsetHeight });
    label.style.transform = `translate(${Math.round(box.left)}px, ${Math.round(box.top)}px)`;
    label.style.setProperty("--stem", `${Math.round(mark.x - box.left)}px`);
    label.style.setProperty("--stem-length", `${Math.round(stem)}px`);
    label.toggleAttribute("data-below", below);

    const [bar, { cells, width: length }] = [scaleRef.current, scaleBar(view)];
    if (!bar) return;
    const place = placeScale(view, { width: Math.max(length, SCALE_BOX.words) + SCALE_BOX.around, height: SCALE_BOX.height }, [markBox(view, mark), box]);
    bar.toggleAttribute("data-shown", place !== null);
    if (place) bar.style.transform = `translate(${Math.round(place.left)}px, ${Math.round(place.top)}px)`;
    bar.style.setProperty("--length", `${Math.round(length)}px`);
    bar.dataset.cells = String(cells);
  }, []);

  const show = useCallback((progress: number) => {
    const state = picture.current;
    setOpen(isMap(progress));
    // The first cell to take its class is the marked one.
    setClassed(progress > SPREAD.from + 0.03);
    if (progress === state.progress) return;
    picture.current = { ...state, progress };
    paint();
  }, [paint]);
  useImperativeHandle(ref, () => ({ show }), [show]);

  // The picture has the pixels its box has on the screen, at the size of the window and the zoom of now.
  useLayoutEffect(() => {
    const [stage, canvas] = [stageRef.current, canvasRef.current];
    if (!stage || !canvas) return;
    const fit = () => {
      const [width, height] = [stage.clientWidth, stage.clientHeight];
      if (width === 0) return;
      const density = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round((width + 2 * BLEED) * density);
      canvas.height = Math.round((height + 2 * BLEED) * density);
      canvas.getContext("2d")?.setTransform(density, 0, 0, density, BLEED * density, BLEED * density);
      picture.current = { ...picture.current, width, height };
      paint();
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [paint]);

  // The class stands first and the input it depends on most below it: both belong to the one marked cell.
  const labelText = fillCellText(`${classed ? copy.className : copy.cell}\n${copy.input}`, classValues(cell));
  // Another cell, other words or another theme: the picture of this very moment is painted again.
  useLayoutEffect(() => {
    picture.current = { ...picture.current, cell, theme };
    paint();
  }, [cell, theme, labelText, paint]);

  const choose = (next: Cell) => {
    if (!open) onOpenMap();
    setCell(next);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    pressed.current = event.isPrimary && event.button === 0 ? { x: event.clientX, y: event.clientY } : null;
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pressed.current;
    pressed.current = null;
    // A finger that moved was scrolling the page.
    if (!open || !start || !seen.current || Math.hypot(event.clientX - start.x, event.clientY - start.y) > TAP) return;
    const box = event.currentTarget.getBoundingClientRect();
    const place = groundAt(seen.current, event.clientX - box.left, event.clientY - box.top);
    const next = cellAt(place.x, place.y);
    if (!next) return;
    setCell(next);
    setAnnounced({ text: fillCellText(copy.position, classValues(next)), copy });
    // From a mouse the arrow keys carry on. A finger needs none.
    if (event.pointerType !== "mouse") return;
    lending.current = true;
    firstSliderRef.current?.focus({ preventScroll: true });
    lending.current = false;
  };
  // What a click has lent is given back as soon as the page scrolls: there the arrow keys belong to the page.
  useEffect(() => {
    if (focus !== "pointer") return;
    const giveBack = () => {
      if (stageRef.current?.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    };
    window.addEventListener("scroll", giveBack, { passive: true, once: true });
    return () => window.removeEventListener("scroll", giveBack);
  }, [focus]);

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape") {
      event.preventDefault();
      onLeaveMap();
      return;
    }
    const arrow = ARROWS[event.key];
    if (!arrow) return;
    // On either slider all four arrows move the cell the way they point.
    event.preventDefault();
    setAnnounced(null);
    const stride = event.shiftKey ? STRIDE.many : STRIDE.one;
    choose(cellBeside(cell, arrow[0] * stride, arrow[1] * stride));
  };
  const slider = (label: string, value: number, last: number, onValue: (value: number) => void, inputRef?: Ref<HTMLInputElement>) => (
    <input
      ref={inputRef}
      type="range"
      className={styles.slider}
      min={1}
      max={last}
      value={value}
      aria-label={label}
      aria-valuetext={fillCellText(copy.position, classValues(cell))}
      aria-describedby={hintId}
      onFocus={() => {
        setFocus(lending.current ? "pointer" : "keyboard");
        if (lending.current) return;
        setAnnounced(null);
        if (!open) onOpenMap();
      }}
      onBlur={() => setFocus(null)}
      onKeyDown={onKeyDown}
      onChange={(event) => onValue(Number(event.currentTarget.value))}
    />
  );

  return (
    <figure className={styles.figure} data-open={open ? "" : undefined} data-focus={focus ?? undefined} aria-describedby={descriptionId}>
      <div className={styles.figureHeader}>
        <div className={styles.key} data-classed={classed ? "" : undefined} aria-hidden="true">
          <span>{copy.relief}</span>
          <span className={styles.legend}>
            <span>{copy.susceptibility}</span>
            <span className={styles.classes}>
              {copy.lower}
              {PALETTES[theme].classes.map((colour) => <i key={cssColour(colour)} style={{ background: cssColour(colour) }} />)}
              {copy.higher}
            </span>
          </span>
        </div>
        <span className={styles.tag}>{copy.illustrative}</span>
      </div>

      <p id={descriptionId} className={styles.srOnly}>{copy.description}</p>
      <div ref={stageRef} className={styles.stage} onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        {slider(copy.westToEast, cell.column + 1, COLUMNS, (value) => choose({ ...cell, column: value - 1 }), firstSliderRef)}
        {slider(copy.northToSouth, cell.row + 1, ROWS, (value) => choose({ ...cell, row: value - 1 }))}
        <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
        <div ref={scaleRef} className={styles.scale} aria-hidden="true">
          {[1, 2, 5, 10].map((count) => <span key={count} data-count={count}>{count === 1 ? copy.scaleOne : copy.scaleMany.replace("{n}", String(count))}</span>)}
        </div>
        <div ref={labelRef} className={styles.cellLabel} aria-hidden="true">{labelText}</div>
      </div>

      <figcaption className={styles.caption}>
        <p>{copy.note}</p>
        <p className={styles.hint} aria-hidden="true">
          <span>{copy.hint}</span>
          <span>{copy.keyboardHint}</span>
        </p>
      </figcaption>
      <p id={hintId} className={styles.srOnly}>{copy.keyboardHint}</p>
      <p className={styles.srOnly} role="status">{announced?.copy === copy ? announced.text : ""}</p>
    </figure>
  );
}
