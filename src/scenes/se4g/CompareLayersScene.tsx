import { useCallback, useEffect, useId, useRef, type KeyboardEvent } from "react";
import { REDUCED_MOTION_QUERY } from "../../motion/layoutMode";
import { readings } from "../copy/readings.copy";
import { compareCopy } from "../copy/se4g-compare.copy";
import { Reading, Readings } from "../Reading";
import { sceneControllerFor, sceneScrollDriverFor } from "../sceneControllers";
import { SCENE_STOPS, type StopIndex } from "../progress";
import type { SceneProps } from "../scene.types";
import { DragHint, SceneFigure } from "../SceneFigure";
import { dividerAfterKey } from "../dividerKeys";
import { useDividerDrag } from "../useDividerDrag";
import { useScene } from "../useScene";
import { COMPARE_OPENING_STOP, DIVIDER_STOPS, compareModel, dividerAt, progressAtDivider } from "./compare.model";
import { VENUE_ARM } from "./locate.model";
import { ExtentHatch, MarkedBuildings, ScenarioExtent, ValleyBuildings, ValleyGround, VenueMark } from "./ValleyParts";
import { VALLEY_SIZE, buildingsInExtent, municipalityBuildings, townView, venue, viewTransform } from "./valley.geometry";
import styles from "../Scene.module.css";

const town = viewTransform(townView);

/** Where the divider stands, in percent of the map's width. */
const percentAt = (progress: number) => Math.round((dividerAt(progress) / VALLEY_SIZE.width) * 100);
const [firstPercent, , , lastPercent] = DIVIDER_STOPS.map((share) => Math.round(share * 100));
const valueText = (template: string, scenario: number) => (
  template.replace("{scenario}", String(scenario)).replace("{base}", String(100 - scenario))
);

/** 2C. One map, two layers. Only the divider moves, and the visitor moves it. */
export default function CompareLayersScene(props: SceneProps) {
  const copy = compareCopy[props.locale];
  const { labels } = copy;
  const clip = useId();
  const hatch = useId();
  const full = props.variant === "full";
  const svgRef = useRef<SVGSVGElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const taken = useRef(false);
  // True while the divider makes its opening move.
  const opening = useRef(false);
  const initialProgress = full ? 0 : 2 / 3;
  // The slider says where the divider is, whatever moved it.
  const showPosition = useCallback((progress: number) => {
    const input = inputRef.current;
    if (!input) return;
    const percent = percentAt(progress);
    input.value = String(percent);
    input.setAttribute("aria-valuetext", valueText(labels.sliderValue, percent));
    if (progress >= SCENE_STOPS[COMPARE_OPENING_STOP]) opening.current = false;
  }, [labels]);
  const scene = useScene({ id: "se4g-compare", model: compareModel, initialProgress, onPaint: showPosition });
  const { bind, bindHtml, goToStop, openAt, rootRef } = scene;
  // A step the visitor chose is theirs as well: the opening move does not play over it later.
  const chooseStop = useCallback((index: StopIndex) => {
    taken.current = true;
    goToStop(index);
  }, [goToStop]);

  // The divider is moved by hand in the full example, unless something else drives the scene from scroll.
  const byHand = () => props.variant === "full" && !sceneScrollDriverFor(rootRef.current);
  const shareNow = () => dividerAt(sceneControllerFor(rootRef.current)?.getProgress() ?? 0) / VALLEY_SIZE.width;
  const moveTo = (share: number) => {
    if (byHand()) sceneControllerFor(rootRef.current)?.setProgress(progressAtDivider(share));
  };
  const drag = useDividerDrag({
    box: () => svgRef.current?.getBoundingClientRect(),
    position: shareNow,
    moveTo,
    onTake: () => {
      taken.current = true;
    },
    remember: () => {
      const progress = sceneControllerFor(rootRef.current)?.getProgress() ?? 0;
      return () => sceneControllerFor(rootRef.current)?.setProgress(progress);
    },
  });

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const next = dividerAfterKey(event.key, event.shiftKey, shareNow());
    if (next === undefined) return;
    event.preventDefault();
    taken.current = true;
    moveTo(next);
  };

  // Once the slider has the focus its value does not change by itself: the opening move ends at once, or is not made.
  const onFocus = () => {
    if (opening.current) sceneControllerFor(rootRef.current)?.setProgress(SCENE_STOPS[COMPARE_OPENING_STOP]);
    opening.current = false;
    taken.current = true;
  };

  // The first time the map is well in view the divider moves to the split, where both layers show.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !full || !("IntersectionObserver" in window) || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const untouched = !taken.current && (sceneControllerFor(rootRef.current)?.getProgress() ?? 0) === 0;
      if (untouched && !sceneScrollDriverFor(rootRef.current)) {
        opening.current = true;
        openAt(COMPARE_OPENING_STOP);
      }
    }, { threshold: 0.6 });
    observer.observe(svg);
    return () => observer.disconnect();
  }, [full, openAt, rootRef]);

  return (
    <SceneFigure
      {...props}
      id="se4g-compare"
      scene={{ ...scene, goToStop: chooseStop }}
      copy={copy}
      aside={(
        <>
          <span className={`${styles.key} ${styles.keyList} ${styles.keyNarrow}`}>
            <span className={styles.keyPart}><b>1</b>{labels.scenario}</span>
            <span className={styles.keyPart}><b>2</b>{labels.base}</span>
          </span>
          <span className={styles.key}><i className={`${styles.swatch} ${styles.swatchExtent}`} />{labels.keyExtent}</span>
          <span className={styles.key}><i className={`${styles.swatch} ${styles.swatchMarked}`} />{labels.keyMarked}</span>
          {full ? <DragHint locale={props.locale} /> : null}
          <Readings>
            <Reading bindHtml={bindHtml} text={readings[props.locale].shown} />
            <Reading support bindHtml={bindHtml} text={readings[props.locale].sameMarked} values={{ n: buildingsInExtent.length, total: municipalityBuildings.length }} />
          </Readings>
        </>
      )}
      // The divider for a keyboard and a screen reader: a slider laid over the drawing.
      control={full ? (
        <input
          ref={inputRef}
          className={styles.splitInput}
          type="range"
          min={firstPercent}
          max={lastPercent}
          step="1"
          defaultValue={percentAt(initialProgress)}
          aria-label={labels.slider}
          aria-valuetext={valueText(labels.sliderValue, percentAt(initialProgress))}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onInput={(event) => {
            taken.current = true;
            moveTo(Number(event.currentTarget.value) / 100);
          }}
        />
      ) : null}
    >
      <svg ref={svgRef} viewBox="0 0 720 420" focusable="false" className={full ? styles.dragSurface : undefined} {...(full ? drag : {})}>
        <defs>
          <ExtentHatch id={hatch} />
          <clipPath id={clip}><rect x="0" y="0" height="420" {...bind("reveal")} /></clipPath>
        </defs>
        {/* Base map: drawn everywhere, under the scenario layer. */}
        <g transform={town}>
          <ValleyGround />
          <ValleyBuildings />
        </g>
        {/* Scenario layer: the same coordinates, cut at the divider. */}
        <g clipPath={`url(#${clip})`}>
          <rect className={styles.layerTint} width="720" height="420" />
          <g transform={town}>
            <ScenarioExtent hatchId={hatch} />
            <MarkedBuildings ids={buildingsInExtent} />
          </g>
        </g>
        <g transform={town}><VenueMark at={venue} arm={VENUE_ARM} /></g>
        <g {...bind("divider")}>
          <path className={styles.dividerLine} d="M0 0V420" />
          <rect className={styles.dividerHandle} x="-13" y="188" width="26" height="44" rx="13" />
          <path className={styles.dividerLine} d="M-3.5 203l-4.5 7 4.5 7M3.5 203l4.5 7-4.5 7" />
        </g>
      </svg>
      <span className={`${styles.label} ${styles.labelEnd} ${styles.labelAccent}`} {...bindHtml("label-scenario")}>
        <span className={styles.labelName}>{labels.scenario}</span><b className={styles.labelNumberEnd}>1</b>
      </span>
      <span className={styles.label} {...bindHtml("label-base")}><b>2</b><span className={styles.labelName}>{labels.base}</span></span>
    </SceneFigure>
  );
}
