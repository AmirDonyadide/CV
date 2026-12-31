import { coordinateMark } from "../../geometry/coordinateMark";
import type { XY } from "../../geometry/polygon";
import { buildings, valleyPaths } from "./valley.geometry";
import styles from "../Scene.module.css";

// The drawn parts of the valley, shared by the three SE4G scenes. They are
// static: a scene paints the groups it wraps around them.

/** Hillside form lines, the two roads and the river. */
export function ValleyGround() {
  return (
    <>
      <path className={styles.context} d={valleyPaths.formLines} />
      <path className={styles.road} d={valleyPaths.mainRoad} />
      <path className={styles.road} d={valleyPaths.sideRoad} />
      <path className={styles.waterHalo} d={valleyPaths.river} />
      <path className={styles.water} d={valleyPaths.river} />
    </>
  );
}

/** Municipal boundaries: the region, the lines that divide it, and the middle municipality. */
export function ValleyBoundaries() {
  return (
    <>
      <path className={styles.boundary} d={valleyPaths.region} />
      <path className={styles.boundary} d={valleyPaths.otherBoundaries} />
      <path className={styles.boundary} d={valleyPaths.municipality} />
    </>
  );
}

/** Every building, unmarked. */
export function ValleyBuildings() {
  return <>{valleyPaths.buildings.map((item) => <path key={item.id} className={styles.bodyQuiet} d={item.d} />)}</>;
}

/** The buildings a scene marks: amber, with a heavier outline and a centre dot as a second cue. `bind` lets the scene mark them one by one. */
export function MarkedBuildings({ ids, bind }: { ids: readonly string[]; bind?: (key: string) => Record<string, unknown> }) {
  return (
    <>
      {buildings.filter((item) => ids.includes(item.id)).map((item) => (
        <g key={item.id} {...bind?.(`marked-${item.id}`)}>
          <path className={styles.marked} d={valleyPaths.buildings.find((path) => path.id === item.id)?.d} />
          <circle className={styles.targetFill} cx={item.centre[0]} cy={item.centre[1]} r="1.6" />
        </g>
      ))}
    </>
  );
}

/** The schematic scenario extent: tinted, hatched and outlined with a dash. */
export function ScenarioExtent({ hatchId }: { hatchId: string }) {
  return (
    <>
      <path className={styles.extentFill} d={valleyPaths.extent} />
      <path d={valleyPaths.extent} fill={`url(#${hatchId})`} />
      <path className={styles.extentLine} d={valleyPaths.extent} />
    </>
  );
}

export function ExtentHatch({ id }: { id: string }) {
  return (
    <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
      <path d="M0 0V5" className={styles.extentHatch} />
    </pattern>
  );
}

/** The coordinate mark at a venue. The quiet form marks a venue the scene does not follow. */
export function VenueMark({ at, arm, quiet = false }: { at: XY; arm: number; quiet?: boolean }) {
  const mark = coordinateMark(arm);
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <path className={quiet ? styles.contextStrong : styles.accentLine} d={mark.arms} />
      <circle className={quiet ? styles.venueRingQuiet : styles.venueRing} r={mark.ring} />
      {quiet ? null : <circle className={styles.accentFill} r={mark.centre} />}
    </g>
  );
}
