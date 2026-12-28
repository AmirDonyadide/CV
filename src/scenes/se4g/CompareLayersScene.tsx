import { useCallback, useEffect, useId, useRef, useState } from "react";
import { REDUCED_MOTION_QUERY } from "../../motion/layoutMode";
import { compareCopy } from "../copy/se4g-compare.copy";
import { sceneControllerFor, sceneScrollDriverFor } from "../sceneControllers";
import { SCENE_STOPS, nearestStop, type SceneModel, type StopIndex } from "../progress";
import type { SceneProps } from "../scene.types";
import { DragHint, SceneFigure } from "../SceneFigure";
import { useDividerDrag } from "../useDividerDrag";
import { useScene } from "../useScene";
import { COMPARE_OPENING_STOP, compareModel, dividerAt, progressAtDivider } from "./compare.model";
import { VENUE_ARM } from "./locate.model";
import { ExtentHatch, MarkedBuildings, ScenarioExtent, ValleyBuildings, ValleyGround, VenueMark } from "./ValleyParts";
import { VALLEY_SIZE, buildingsInExtent, townView, venue, viewTransform } from "./valley.geometry";
import styles from "../Scene.module.css";

const town = viewTransform(townView);

/**
 * Where the divider of the full example stands, and whether the visitor has moved it. A change of
 * layout mounts the figure anew (side by side with its neighbour, or below it): the divider stays
 * where it was put, and the opening move does not play a second time. The new figure is rendered
 * before the old one is taken away, so the position is noted as it is painted, not at the end.
 */
const left: { progress: number; taken: "dragged" | "stepped" | null } = { progress: 0, taken: null };
const rememberingModel: SceneModel = (progress) => {
  left.progress = progress;
  return compareModel(progress);
};

/** 2C. One map, two layers. Only the divider moves, and the visitor moves it. */
export default function CompareLayersScene(props: SceneProps) {
  const copy = compareCopy[props.locale];
  const { labels } = copy;
  const clip = useId();
  const hatch = useId();
  const full = props.variant === "full";
  const svgRef = useRef<SVGSVGElement>(null);
  const taken = useRef(full && left.taken !== null);
  // A divider the visitor dragged somewhere stays there. One that was on its way by itself (the opening
  // move, a step) starts from the nearest step again, so that move is made whole or not at all.
  const [resumeAt] = useState(() => (left.taken === "dragged" ? left.progress : SCENE_STOPS[nearestStop(left.progress)]));
  const scene = useScene({ id: "se4g-compare", model: full ? rememberingModel : compareModel, initialProgress: full ? resumeAt : 2 / 3 });
  const { bind, bindHtml, goToStop, openAt, rootRef } = scene;
  // A step the visitor chose is theirs as well: the opening move does not play over it later.
  const chooseStop = useCallback((index: StopIndex) => {
    taken.current = true;
    if (full) left.taken = "stepped";
    goToStop(index);
  }, [full, goToStop]);

  // The divider is moved by hand in the full example, unless something else drives the scene from scroll.
  const byHand = () => props.variant === "full" && !sceneScrollDriverFor(rootRef.current);
  const drag = useDividerDrag({
    box: () => svgRef.current?.getBoundingClientRect(),
    position: () => dividerAt(sceneControllerFor(rootRef.current)?.getProgress() ?? 0) / VALLEY_SIZE.width,
    moveTo: (position) => {
      if (byHand()) sceneControllerFor(rootRef.current)?.setProgress(progressAtDivider(position));
    },
    onTake: () => {
      taken.current = true;
      if (full) left.taken = "dragged";
    },
    remember: () => {
      const progress = sceneControllerFor(rootRef.current)?.getProgress() ?? 0;
      return () => sceneControllerFor(rootRef.current)?.setProgress(progress);
    },
  });

  // The first time the map is well in view the divider moves to the split, where both layers show.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !full || !("IntersectionObserver" in window) || window.matchMedia(REDUCED_MOTION_QUERY).matches) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      const untouched = !taken.current && (sceneControllerFor(rootRef.current)?.getProgress() ?? 0) === 0;
      if (untouched && !sceneScrollDriverFor(rootRef.current)) openAt(COMPARE_OPENING_STOP);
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
        </>
      )}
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
