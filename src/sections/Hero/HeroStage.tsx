import { useId, useState, type CSSProperties } from "react";
import { nodeProps } from "../../scenes/paint";
import { GLOBE, drawGlobe } from "./hero.globe";
import { HERO_VIEW, ORBIT, heroModel } from "./hero.model";
import { BRIDGE, PLAN_FLAT, ROUTE_LENGTH, SHADE, drawValley, houses, standingOrder, trees } from "./hero.valley";
import styles from "./HeroStage.module.css";

// The parts that never change are drawn once, however often the page is visited.
let art: { globe: ReturnType<typeof drawGlobe>; valley: ReturnType<typeof drawValley> } | undefined;
const drawArt = () => (art ??= { globe: drawGlobe(), valley: drawValley() });

/** Houses and trees from the back of the land to the front, so what stands nearer covers what stands behind it. */
const standing = standingOrder();

const PANEL_CELLS = "M-12 24H12M-12 33H12M-12 42H12M-12 51H12M0 16V60";

interface HeroStageProps {
  /** What the picture shows, for a reader who cannot see it. */
  label: string;
  /** Progress of the first picture: 0 for the start of the story, 1 for its end. */
  initialProgress: number;
}

/**
 * The hero's scene. React draws it once, at `initialProgress`; from then on
 * useHeroTimeline writes the values that change straight to the nodes that
 * carry a key (see scenes/paint.ts), so scrolling never renders it again.
 */
export function HeroStage({ label, initialProgress }: HeroStageProps) {
  const id = useId();
  const [{ globe, valley }] = useState(drawArt);
  const [frame] = useState(() => heroModel(initialProgress));
  const node = (key: string) => nodeProps(key, frame[key]);
  const url = (name: string) => `url(#${id}${name})`;
  const { bridge } = valley;

  return (
    <div className={styles.shell} role="img" aria-label={label}>
      <svg
        className={styles.stage}
        viewBox={`0 0 ${HERO_VIEW.width} ${HERO_VIEW.height}`}
        aria-hidden="true"
        focusable="false"
        style={{ "--route": ROUTE_LENGTH } as CSSProperties}
      >
        <defs>
          <radialGradient id={`${id}globe`} cx=".34" cy=".2" r=".86">
            <stop style={{ stopColor: "var(--globe-lit)" }} />
            <stop offset=".72" style={{ stopColor: "var(--globe-half)" }} />
            <stop offset="1" style={{ stopColor: "var(--globe-dark)" }} />
          </radialGradient>
          <linearGradient id={`${id}ground`} x1=".2" y1="0" x2=".8" y2="1">
            <stop style={{ stopColor: "var(--ground-lit)" }} />
            <stop offset="1" style={{ stopColor: "var(--ground-dark)" }} />
          </linearGradient>
          <linearGradient id={`${id}rock`} x1=".25" y1="0" x2=".7" y2="1">
            <stop style={{ stopColor: "var(--rock-lit)" }} />
            <stop offset=".45" style={{ stopColor: "var(--rock-half)" }} />
            <stop offset="1" style={{ stopColor: "var(--rock-dark)" }} />
          </linearGradient>
          <radialGradient id={`${id}beam`} gradientUnits="userSpaceOnUse" cx="640" cy="190" r="330">
            <stop style={{ stopColor: "var(--accent)", stopOpacity: "var(--beam-near)" }} />
            <stop offset="1" style={{ stopColor: "var(--accent)", stopOpacity: "var(--beam-far)" }} />
          </radialGradient>
          <linearGradient id={`${id}shade`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={BRIDGE.front * PLAN_FLAT} y2={(BRIDGE.front + SHADE) * PLAN_FLAT}>
            <stop style={{ stopColor: "var(--shade)", stopOpacity: "var(--shade-strength)" }} />
            <stop offset="1" style={{ stopColor: "var(--shade)", stopOpacity: 0 }} />
          </linearGradient>
          <clipPath id={`${id}land`}><path d={valley.land} /></clipPath>
        </defs>

        <g {...node("orbit")}>
          <ellipse className={styles.orbitBehind} cx={GLOBE.x} cy={GLOBE.y} rx={ORBIT.halfLength} ry={ORBIT.halfWidth} transform={`rotate(${ORBIT.lean} ${GLOBE.x} ${GLOBE.y})`} />
        </g>
        <g {...node("globe")}>
          <circle className={styles.air} cx={GLOBE.x} cy={GLOBE.y} r={GLOBE.radius + 6} />
          <circle className={styles.globe} cx={GLOBE.x} cy={GLOBE.y} r={GLOBE.radius} fill={url("globe")} />
          <path className={styles.graticule} d={globe.graticule} />
          <path className={styles.landMass} d={globe.land} fillRule="evenodd" />
          <path className={styles.dots} d={globe.dots[0]} />
          <path className={`${styles.dots} ${styles.fineDetail}`} d={globe.dots[1]} />
          <path className={styles.coast} d={globe.coast} />
          <circle className={styles.rim} cx={GLOBE.x} cy={GLOBE.y} r={GLOBE.radius} />
        </g>
        <g data-node="orbit"><path className={styles.trail} {...node("trail")} /></g>

        <g {...node("frame")}>
          <circle className={styles.frameGround} {...node("frame-ground")} />
          <circle className={styles.frameRing} {...node("frame-ring")} />
          <path className={styles.frameTicks} {...node("frame-ticks")} />
        </g>

        <g {...node("land")}>
          <path className={styles.sideLeft} {...node("side-left")} />
          <path className={styles.sideRight} {...node("side-right")} />
          <path className={styles.strata} {...node("strata")} />
          <path className={styles.mouthLeft} {...node("mouth-left")} />
          <path className={styles.mouthRight} {...node("mouth-right")} />
          <g {...node("plan")}>
            <path className={styles.ground} d={valley.land} fill={url("ground")} />
            <path className={styles.sheet} d={valley.sheet} />
            <g clipPath={url("land")}>
              <path className={styles.lowland} d={valley.lowland} />
              <path className={styles.water} d={valley.water} />
              <path className={styles.bankShade} d={valley.bankShade} />
              <path className={styles.ripples} d={valley.ripples} />
              <g {...node("bridge")}><path d={valley.bridgeShade} fill={url("shade")} /></g>
              <path className={styles.banks} d={valley.banks} {...node("banks")} />
            </g>
            <path className={styles.landEdge} d={valley.land} {...node("land-edge")} />
            <g {...node("road")}>
              <path className={styles.roadCasing} d={valley.road} />
              <path className={styles.roadSurface} d={valley.road} />
              <path className={styles.roadLine} d={valley.road} />
            </g>
          </g>

          <g {...node("mountains")}>
            {[0, 1].map((index) => (
              <g key={index}>
                <path className={styles.rock} {...node(`mountain-${index}-body`)} fill={url("rock")} />
                <path className={styles.tint} {...node(`mountain-${index}-tint-0`)} />
                <path className={styles.tint} {...node(`mountain-${index}-tint-1`)} />
                <path className={`${styles.contourFine} ${styles.fineDetail}`} {...node(`mountain-${index}-fine`)} />
                <path className={styles.contour} {...node(`mountain-${index}-strong`)} />
                <path className={styles.ridge} {...node(`mountain-${index}-ridge`)} />
              </g>
            ))}
          </g>

          <g {...node("town")}>
            {standing.map(({ kind, index }) => {
              if (kind === "tree") return <path key={`tree-${index}`} className={trees[index].extra ? `${styles.tree} ${styles.fineDetail}` : styles.tree} d={valley.tree} {...node(`tree-${index}`)} />;
              const { left, right, roof, roofEdge } = valley.houses[index];
              return (
                <g key={`house-${index}`} className={houses[index].marked ? `${styles.house} ${styles.houseMarked}` : styles.house} {...node(`house-${index}`)}>
                  <g {...node(`house-${index}-left`)}>
                    <path className={styles.wallLeft} d={left.wall} />
                    <path className={styles.windows} d={left.windows} />
                  </g>
                  <g {...node(`house-${index}-right`)}>
                    <path className={styles.wallRight} d={right.wall} />
                    <path className={styles.windows} d={right.windows} />
                  </g>
                  <g {...node(`house-${index}-roof`)}>
                    <path className={styles.roof} d={roof} />
                    {roofEdge ? <path className={styles.roofEdge} d={roofEdge} /> : null}
                  </g>
                </g>
              );
            })}
          </g>

          <g {...node("bridge")}>
            <path className={styles.rail} d={bridge.backRail + bridge.backPosts} />
            <path className={styles.deck} d={bridge.deck} />
            <path className={styles.bridgeSide} d={bridge.side} />
            <path className={styles.arch} d={bridge.arch} />
          </g>
        </g>

        <g {...node("beam")}>
          <path className={styles.beam} fill={url("beam")} {...node("beam-cone")} />
          <ellipse className={styles.spot} {...node("beam-spot")} />
        </g>
        <line className={styles.straightLine} {...node("straight-line")} />

        <g data-node="land" transform={String(frame.land.transform)}>
          <g {...node("route")}>
            <path className={styles.routeCasing} d={valley.route} {...node("route-line")} />
            <path className={styles.route} d={valley.route} {...node("route-line")} />
          </g>
          <g {...node("parapet")}>
            <path className={styles.rail} d={bridge.frontRail + bridge.frontPosts} />
          </g>
          <circle className={styles.routeHead} r="5" {...node("route-head")} />
        </g>

        <g className={styles.start} {...node("start")}>
          <circle className={styles.halo} r="24" />
          <circle className={styles.markerRing} r="15" />
          <circle className={styles.markerDot} r="5.6" />
          <circle className={styles.markerCore} r="2.3" />
        </g>
        <g className={styles.destination} {...node("destination")}>
          <circle className={styles.halo} r="24" />
          <circle className={styles.arrival} {...node("arrival")} />
          <circle className={styles.markerRing} r="15" />
          <circle className={styles.markerDot} r="5.6" />
          <circle className={styles.markerCore} r="2.3" />
        </g>

        <g {...node("satellite")}>
          <path className={styles.mast} d="M0 -17V17" />
          {[1, -1].map((side) => (
            <g key={side} transform={`scale(1 ${side})`}>
              <path className={styles.panel} d="M-12 16H12V60H-12Z" />
              <path className={styles.panelCells} d={PANEL_CELLS} />
            </g>
          ))}
          <path className={styles.dish} d="M13 -8Q22 -7 22 0T13 8" />
          <path className={styles.body} d="M-9 -12H9L13 -8V8L9 12H-9L-13 8V-8Z" />
          <path className={styles.sensor} d="M-13 -5L-19 -8V8L-13 5Z" />
          <circle className={styles.eye} r="5" />
          <circle className={styles.eyeCore} r="2.1" />
        </g>
      </svg>
    </div>
  );
}
