import { useId, useMemo } from "react";
import { locateCopy } from "../copy/se4g-locate.copy";
import { readings } from "../copy/readings.copy";
import { Reading, Readings } from "../Reading";
import { fillSceneCopy, type SceneProps } from "../scene.types";
import { SceneFigure } from "../SceneFigure";
import { useScene } from "../useScene";
import { VENUE_ARM, locateModel } from "./locate.model";
import { ExtentHatch, MarkedBuildings, ScenarioExtent, ValleyBoundaries, ValleyBuildings, ValleyGround, VenueMark } from "./ValleyParts";
import { buildingsInExtent, municipalityBuildings, otherVenues, venue } from "./valley.geometry";
import styles from "../Scene.module.css";

const counts = { n: buildingsInExtent.length, total: municipalityBuildings.length };

/** 2A. From the region to the town beside a venue, then the extent and the buildings it touches. */
export default function LocateVenueScene(props: SceneProps) {
  const copy = useMemo(() => fillSceneCopy(locateCopy[props.locale], counts), [props.locale]);
  const { labels } = copy;
  const hatch = useId();
  const scene = useScene({ id: "se4g-locate", model: locateModel, initialProgress: props.variant === "preview" ? 1 : 0 });
  const { bind, bindHtml } = scene;

  return (
    <SceneFigure
      {...props}
      id="se4g-locate"
      scene={scene}
      copy={copy}
      aside={(
        <>
          <span className={styles.key} {...bindHtml("key-extent")}><i className={`${styles.swatch} ${styles.swatchExtent}`} />{labels.keyExtent}</span>
          <span className={styles.key} {...bindHtml("key-marked")}><i className={`${styles.swatch} ${styles.swatchMarked}`} />{labels.keyMarked}</span>
          <Readings>
            <span className={styles.readout}>
              <span {...bindHtml("view-region")}>{labels.viewRegion}</span>
              <span {...bindHtml("view-town")}>{labels.viewTown}</span>
              <Reading when="count" bindHtml={bindHtml} text={readings[props.locale].intersecting} values={{ total: counts.total }} />
            </span>
          </Readings>
        </>
      )}
    >
      <svg viewBox="0 0 720 420" focusable="false">
        <defs><ExtentHatch id={hatch} /></defs>
        <g {...bind("map")}>
          <ValleyGround />
          <g {...bind("boundaries")}><ValleyBoundaries /></g>
          <g {...bind("extent")}><ScenarioExtent hatchId={hatch} /></g>
          <ValleyBuildings />
          <MarkedBuildings ids={buildingsInExtent} bind={bind} />
          <g {...bind("other-venues")}>
            {otherVenues.map((at) => <VenueMark key={at.join("-")} at={at} arm={VENUE_ARM * 0.8} quiet />)}
          </g>
          <VenueMark at={venue} arm={VENUE_ARM} />
        </g>
      </svg>
      <span className={`${styles.label} ${styles.labelAccent}`} {...bindHtml("venue-label")}>{labels.venue}</span>
    </SceneFigure>
  );
}
