import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { REDUCED_MOTION_QUERY } from "../../motion/layoutMode";
import { gsap } from "../../motion/loadGsap";
import type { Locale } from "../../sections/Hero/hero.types";
import { fillSplitText, splitCopy } from "../copy/nl2map-split.copy";
import { collectNodes, nodeProps, paintFrame } from "../paint";
import { clampProgress } from "../progress";
import type { SceneHeading } from "../scene.types";
import { DragHint } from "../SceneFigure";
import { sceneUiCopy } from "../scenes.titles";
import { useDividerDrag } from "../useDividerDrag";
import {
  SPLIT_SIZE, SPLIT_START, blockLots, blockStreets, blockTurn, clampSplit, generalizedPaths, generalizedPercent,
  originalPaths, splitCounts, splitModel, splitShareAt,
} from "./split.model";
import styles from "../Scene.module.css";

/** Anchor of the figure, for a link to it. */
const SPLIT_FIGURE_ID = "before-and-after";

interface SplitMapFigureProps {
  locale: Locale;
  heading: SceneHeading;
}

/** How far a key moves the divider, as a share of its range. */
const KEY_STEP = 0.04;
const KEY_LEAP = 0.2;

/** The slider's own value: the same number its words give for the original. */
const sliderValue = (share: number) => String(100 - generalizedPercent(share));

/** A text of the figure with the counts of its geometry filled in. */
const counted = (template: string) => fillSplitText(template, splitCounts);

const footprintClass: Record<(typeof generalizedPaths)[number]["change"], string> = {
  kept: styles.body,
  simplified: styles.result,
  merged: styles.result,
  removed: styles.ghost,
};

/**
 * One invented block before and after generalization, with a divider the
 * visitor moves. The original lies left of the divider and the generalized map
 * right of it. The divider can be dragged, moved with the arrow keys, or sent
 * to either end with a button, and nothing else on the page moves it.
 */
export default function SplitMapFigure({ locale, heading: Heading }: SplitMapFigureProps) {
  const copy = splitCopy[locale];
  const titleId = useId();
  const summaryId = useId();
  const clipOriginal = useId();
  const clipGeneralized = useId();
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [firstFrame] = useState(() => splitModel(SPLIT_START));
  const runtime = useRef({
    share: SPLIT_START,
    nodes: new Map() as ReturnType<typeof collectNodes>,
    written: new Map<string, string>(),
    tween: null as gsap.core.Tween | null,
    moved: false,
  });
  const valueText = useCallback((share: number) => {
    const generalized = generalizedPercent(share);
    return fillSplitText(copy.sliderValue, { original: 100 - generalized, generalized });
  }, [copy.sliderValue]);
  // The painter reads the wording through a ref and so stays the same function in every language:
  // a change of language must not set the figure up again and replay its opening hint.
  const wording = useRef(valueText);
  useEffect(() => {
    wording.current = valueText;
  });

  const paint = useCallback((share: number) => {
    const state = runtime.current;
    state.share = clampProgress(share);
    paintFrame(state.nodes, state.written, splitModel(state.share));
    const input = inputRef.current;
    if (!input) return;
    input.value = sliderValue(state.share);
    input.setAttribute("aria-valuetext", wording.current(state.share));
  }, []);

  const stopTween = useCallback(() => {
    runtime.current.tween?.kill();
    runtime.current.tween = null;
  }, []);

  /** Takes the divider to `share`: in one move, or at once when the visitor prefers reduced motion. */
  const moveTo = useCallback((share: number, duration = 0.6) => {
    const state = runtime.current;
    stopTween();
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      paint(share);
      return;
    }
    const holder = { value: state.share };
    state.tween = gsap.to(holder, {
      value: share,
      duration,
      ease: "power2.inOut",
      onUpdate: () => paint(holder.value),
      onComplete: () => {
        state.tween = null;
        paint(share);
      },
    });
  }, [paint, stopTween]);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const state = runtime.current;
    state.nodes = collectNodes(root);
    state.written.clear();
    paint(state.share);

    // The first time the drawing is well in view the divider moves aside and back once, to show that it can be moved.
    // The preference counts as it is at that moment, not as it was when the page loaded.
    let observer: IntersectionObserver | null = null;
    const motion = window.matchMedia(REDUCED_MOTION_QUERY);
    // A move that is under way when reduced motion is turned on ends at once, at its last state.
    const onPreference = () => {
      if (motion.matches) state.tween?.progress(1);
    };
    motion.addEventListener("change", onPreference);
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer?.disconnect();
        observer = null;
        if (state.moved || motion.matches) return;
        const holder = { value: state.share };
        state.tween = gsap.to(holder, {
          keyframes: [
            { value: SPLIT_START + 0.14, duration: 0.55, ease: "power2.inOut" },
            { value: SPLIT_START, duration: 0.7, ease: "power2.inOut" },
          ],
          delay: 0.25,
          onUpdate: () => paint(holder.value),
          onComplete: () => {
            state.tween = null;
          },
        });
      }, { threshold: 0.6 });
      observer.observe(stage);
    }

    return () => {
      observer?.disconnect();
      motion.removeEventListener("change", onPreference);
      stopTween();
    };
  }, [paint, stopTween]);

  // A new language words the divider's position differently.
  useEffect(() => {
    inputRef.current?.setAttribute("aria-valuetext", valueText(runtime.current.share));
  }, [valueText]);

  const take = () => {
    runtime.current.moved = true;
    stopTween();
  };

  const drag = useDividerDrag({
    box: () => stageRef.current?.getBoundingClientRect(),
    position: () => clampSplit(runtime.current.share),
    moveTo: (position) => paint(splitShareAt(position)),
    onTake: take,
  });

  // An arrow key moves the divider by a step that can be seen; with Shift, by one percent.
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const share = runtime.current.share;
    const step = event.shiftKey ? 0.01 : KEY_STEP;
    const next = {
      ArrowRight: share + step, ArrowUp: share + step, ArrowLeft: share - step, ArrowDown: share - step,
      PageUp: share + KEY_LEAP, PageDown: share - KEY_LEAP, Home: 0, End: 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    take();
    paint(next);
  };

  return (
    <figure
      data-place-mark
      ref={rootRef}
      id={SPLIT_FIGURE_ID}
      className={styles.scene}
      data-split-figure
      aria-labelledby={titleId}
      aria-describedby={summaryId}
    >
      <div className={styles.header}>
        <Heading id={titleId} className={styles.title}>{copy.title}</Heading>
        <span className={styles.tag}>{sceneUiCopy[locale].illustrative}</span>
      </div>
      <div
        ref={stageRef}
        className={`${styles.stage} ${styles.splitStage}`}
        style={{ aspectRatio: `${SPLIT_SIZE.width} / ${SPLIT_SIZE.height}` }}
        data-scene-stage
        {...drag}
      >
        <svg viewBox={`0 0 ${SPLIT_SIZE.width} ${SPLIT_SIZE.height}`} focusable="false" aria-hidden="true">
          <defs>
            <clipPath id={clipOriginal}><rect x="0" y="0" height={SPLIT_SIZE.height} {...nodeProps("clip-original", firstFrame["clip-original"])} /></clipPath>
            <clipPath id={clipGeneralized}><rect y="0" height={SPLIT_SIZE.height} {...nodeProps("clip-generalized", firstFrame["clip-generalized"])} /></clipPath>
          </defs>
          <g transform={blockTurn}>
            <path className={styles.context} d={blockLots} />
            <path className={styles.contextStrong} d={blockStreets} />
          </g>
          {/* The original: every footprint as it was mapped, left of the divider. */}
          <g clipPath={`url(#${clipOriginal})`}>
            <g transform={blockTurn}>
              {originalPaths.map((footprint) => <path key={footprint.id} className={styles.body} d={footprint.d} />)}
            </g>
          </g>
          {/* The generalized map: the same coordinates, right of the divider. */}
          <g clipPath={`url(#${clipGeneralized})`}>
            <rect className={styles.layerTint} width={SPLIT_SIZE.width} height={SPLIT_SIZE.height} />
            <g transform={blockTurn}>
              {generalizedPaths.map((footprint) => <path key={footprint.id} className={footprintClass[footprint.change]} d={footprint.d} />)}
            </g>
          </g>
          <g {...nodeProps("divider", firstFrame.divider)}>
            <path className={styles.dividerLine} d={`M0 0V${SPLIT_SIZE.height}`} />
            <rect className={styles.dividerHandle} x="-13" y={SPLIT_SIZE.height / 2 - 22} width="26" height="44" rx="13" />
            <path className={styles.dividerLine} d={`M-3.5 ${SPLIT_SIZE.height / 2 - 7}l-4.5 7 4.5 7M3.5 ${SPLIT_SIZE.height / 2 - 7}l4.5 7-4.5 7`} />
          </g>
        </svg>
        <span className={`${styles.label} ${styles.labelInk}`} style={{ "--x": 3, "--y": 8 } as React.CSSProperties} aria-hidden="true">
          <span {...nodeProps("label-original", firstFrame["label-original"], true)}>{copy.original}</span>
        </span>
        <span className={`${styles.label} ${styles.labelEnd} ${styles.labelResult}`} style={{ "--x": 97, "--y": 8 } as React.CSSProperties} aria-hidden="true">
          <span {...nodeProps("label-generalized", firstFrame["label-generalized"], true)}>{copy.generalized}</span>
        </span>
        {/* The divider for a keyboard and a screen reader: a slider laid over the drawing. */}
        <input
          ref={inputRef}
          className={styles.splitInput}
          type="range"
          min="0"
          max="100"
          step="1"
          defaultValue={sliderValue(SPLIT_START)}
          aria-label={copy.sliderLabel}
          aria-valuetext={valueText(SPLIT_START)}
          onKeyDown={onKeyDown}
          onInput={(event) => {
            take();
            paint(Number(event.currentTarget.value) / 100);
          }}
        />
      </div>
      <div className={styles.aside} aria-hidden="true">
        <span className={styles.key}><i className={`${styles.swatch} ${styles.swatchResult}`} />{copy.keyChanged}</span>
        <span className={styles.key}><i className={`${styles.swatch} ${styles.swatchGhost}`} />{copy.keyRemoved}</span>
        <span className={styles.readout}>
          <span>{counted(copy.footprints)}</span>
        </span>
        <span className={styles.readout}>
          <span>{counted(copy.corners)}</span>
        </span>
      </div>
      <figcaption>
        <div className={styles.splitControls}>
          <DragHint locale={locale} />
          <button type="button" className={styles.splitButton} onClick={() => { take(); moveTo(1); }}>{copy.showOriginal}</button>
          <button type="button" className={styles.splitButton} onClick={() => { take(); moveTo(0); }}>{copy.showGeneralized}</button>
        </div>
        <p className={styles.note}>{copy.note}</p>
        <p id={summaryId} className={styles.srOnly}>{counted(copy.summary)}</p>
      </figcaption>
    </figure>
  );
}
