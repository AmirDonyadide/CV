import { coordinateMark } from "../../geometry/coordinateMark";
import { polylinePath, resolveEdges, segmentPath } from "../../geometry/geometry";
import {
  HERO_GRID_STEP,
  HERO_SYSTEM_HEADER,
  HERO_SYSTEM_SIDEBAR,
  coordinateCenter,
  gridCenter,
  heroDataFrame,
  heroDataRows,
  heroGrid,
  heroSystemFrame,
  heroSystemPane,
  heroSystemRows,
  layerBoundary,
  layerOutlines,
  layerPoints,
  layerRoute,
  overviewArrows,
  rasterCells,
  rasterGridLines,
} from "./hero.geometry";
import styles from "./Hero.module.css";

const points = [
  [276, 300], [294, 274], [314, 316], [334, 288], [352, 338], [370, 258], [389, 306], [408, 281],
  [426, 326], [445, 267], [466, 310], [486, 285], [506, 342], [320, 354], [346, 374], [382, 360],
  [414, 382], [450, 356], [478, 378], [300, 402], [336, 424], [372, 408], [404, 438], [438, 414],
  [470, 445], [502, 408], [278, 448], [314, 468], [352, 456], [390, 478], [428, 462], [466, 486],
];

const modelPoints = [
  [968, 292], [1026, 270], [1086, 308], [948, 370], [1020, 360], [1098, 390], [980, 448], [1055, 455],
];

const modelEdges = [
  [0, 1], [1, 2], [0, 3], [0, 4], [1, 4], [2, 4], [2, 5], [3, 4], [4, 5], [3, 6],
  [4, 6], [4, 7], [5, 7], [6, 7],
];

const modelNodes = Object.fromEntries(modelPoints.map(([x,y], index) => [String(index), {point:{x,y},radius:index===4?8:6}]));
const modelConnections = resolveEdges(modelNodes, modelEdges.map(([from,to]) => ({from:String(from),to:String(to)})));
const desktopArrows = overviewArrows(false);
const mobileArrows = overviewArrows(true);
const mark = coordinateMark();
const gridColumns = heroGrid.width / HERO_GRID_STEP + 1;
const gridRows = heroGrid.height / HERO_GRID_STEP + 1;
const system = heroSystemFrame;

export function HeroStage() {
  return (
    <div className={styles.stageShell} data-stage-shell aria-hidden="true">
      <svg className={styles.stage} viewBox="0 0 1600 620" role="presentation" focusable="false">
        <defs>
          <clipPath id="system-viewport-clip">
            <rect {...heroSystemPane} />
          </clipPath>
        </defs>

        <g className={styles.sequenceArrows} data-layer="arrows">
          {desktopArrows.map(d => <path key={d} d={d} />)}
        </g>

        <g className={`${styles.sequenceArrows} ${styles.mobileSequenceArrows}`} data-layer="mobile-arrows">
          {mobileArrows.map(d => <path key={d} d={d} />)}
        </g>

        <g className={styles.layerCoordinate} data-layer="coordinate">
          <g data-state-artwork="coordinate">
            <g data-coordinate-mark>
              <g transform={`translate(${coordinateCenter.x} ${coordinateCenter.y})`}>
              <path d={mark.arms} />
              <circle r={mark.ring} fill="var(--graphite)" />
              <circle className={styles.accentFill} r={mark.centre} />
              </g>
            </g>
          </g>
        </g>

        <g className={styles.layerPoints} data-layer="points">
          <g data-state-artwork="points">
            {points.map(([cx, cy], index) => (
              <circle
                data-point
                className={index === 8 ? styles.accentFill : undefined}
                key={`${cx}-${cy}`}
                cx={cx}
                cy={cy}
                r={index % 5 === 0 ? 3 : 2}
              />
            ))}
          </g>
        </g>

        <g className={styles.layerGrid} data-layer="grid">
          <g data-state-artwork="grid">
            {Array.from({ length: gridColumns }, (_, index) => (
              <path
                data-grid-line
                key={`v-${index}`}
                d={`M${heroGrid.x + index * HERO_GRID_STEP} ${heroGrid.y}v${heroGrid.height}`}
              />
            ))}
            {Array.from({ length: gridRows }, (_, index) => (
              <path
                data-grid-line
                key={`h-${index}`}
                d={`M${heroGrid.x} ${heroGrid.y + index * HERO_GRID_STEP}h${heroGrid.width}`}
              />
            ))}
            <path
              className={styles.accentStroke}
              d={`M${gridCenter.x} ${heroGrid.y}v${heroGrid.height}M${heroGrid.x} ${gridCenter.y}h${heroGrid.width}`}
            />
            <circle className={styles.accentFill} cx={gridCenter.x} cy={gridCenter.y} r="3.5" />
          </g>
        </g>

        <g className={styles.layerSpatial} data-layer="layers">
          <g data-state-artwork="layers">
            {/* Three planes: observations, vector features and a raster. The
                outlines and grid are single paths with several subpaths, so the
                reveal draws each group at once. */}
            <path data-vector-path d={layerOutlines} />
            <path data-vector-path d={layerBoundary} />
            <path className={styles.accentStroke} data-vector-path d={polylinePath(layerRoute)} />
            <path className={styles.rasterGrid} data-vector-path d={rasterGridLines} />
            {rasterCells.map(({ d, accent }) => (
              <path className={accent ? styles.accentRaster : styles.rasterCell} data-raster-cell key={d} d={d} />
            ))}
            {layerRoute.map(({ x, y }, index) => (
              <circle
                className={index === 2 ? styles.accentNode : styles.routeNode}
                data-raster-cell
                key={`route-${x}-${y}`}
                cx={x}
                cy={y}
                r="3"
              />
            ))}
            {layerPoints.map(({ x, y }, index) => (
              <circle
                className={index === 4 ? styles.accentFill : styles.layerDot}
                data-raster-cell
                key={`point-${x}-${y}`}
                cx={x}
                cy={y}
                r={index % 3 === 0 ? 2.6 : 2}
              />
            ))}
          </g>
        </g>

        <g className={styles.layerData} data-layer="data">
          <g data-state-artwork="data">
            <rect {...heroDataFrame} />
            {heroDataRows.map((row) => (
              <g data-data-row key={`data-row-${row.y}`}>
                <rect
                  className={"selected" in row ? styles.accentStroke : undefined}
                  x={heroDataFrame.x + 14}
                  y={row.y}
                  width="18"
                  height="18"
                />
                <path
                  className={"selected" in row ? styles.accentStroke : undefined}
                  d={`M${heroDataFrame.x + 46} ${row.y + 6}h${row.lines[0]}`}
                />
                <path d={`M${heroDataFrame.x + 46} ${row.y + 13}h${row.lines[1]}`} />
              </g>
            ))}
          </g>
        </g>

        <g className={styles.layerModel} data-layer="model">
          <g data-state-artwork="model">
            {modelConnections.map(({segment}) => segment && <path data-model-edge key={segmentPath(segment)} d={segmentPath(segment)} />)}
            {Object.entries(modelNodes).map(([id, node]) => (
              <circle data-model-node className={id === '4' ? styles.accentNode : undefined} key={id}
                cx={node.point.x} cy={node.point.y} r={node.radius} />
            ))}
          </g>
        </g>

        <g className={styles.layerSystem} data-layer="system">
          <g data-state-artwork="system">
            <rect className={styles.systemOuter} {...system} rx="8" />
            <path
              d={`M${system.x} ${heroSystemPane.y}h${system.width}M${heroSystemPane.x} ${heroSystemPane.y}v${heroSystemPane.height}M${heroSystemPane.x + heroSystemPane.width} ${heroSystemPane.y}v${heroSystemPane.height}`}
            />
            {[17, 29, 41].map((offset) => (
              <circle key={offset} cx={system.x + offset} cy={system.y + HERO_SYSTEM_HEADER / 2} r="3" />
            ))}
            {/* Sidebar rows stay inside their sidebar: a checkbox and a label line. */}
            {heroSystemRows.map((row) => (
              <g key={`left-${row.y}`}>
                <rect
                  className={row.left.selected ? styles.accentStroke : undefined}
                  x={system.x + 12}
                  y={row.y}
                  width="9"
                  height="9"
                  rx="1"
                />
                <path
                  className={row.left.selected ? styles.accentStroke : undefined}
                  d={`M${system.x + 28} ${row.y + 4.5}h${row.left.line}`}
                />
              </g>
            ))}
            <g clipPath="url(#system-viewport-clip)">
              <path d="M1234 462c30-78 66-64 84-112 20-54 62-52 90-16 24 31 30 80 70 96" />
              <path d="M1262 270c28 24 56 36 90 40 46 5 84 8 126 20" />
              <path d="M1250 524c40-44 84-58 120-46 38 12 70 6 108-26" />
              <path className={styles.accentSelection} d="M1326 352l52-24 40 42-22 59-58 8-32-48z" />
            </g>
            {heroSystemRows.map((row) => (
              <g key={`right-${row.y}`}>
                <rect
                  className={row.right.selected ? styles.accentStroke : undefined}
                  x={system.x + system.width - HERO_SYSTEM_SIDEBAR + 12}
                  y={row.y}
                  width="9"
                  height="9"
                  rx="1"
                />
                <path
                  className={row.right.selected ? styles.accentStroke : undefined}
                  d={`M${system.x + system.width - HERO_SYSTEM_SIDEBAR + 28} ${row.y + 4.5}h${row.right.line}`}
                />
              </g>
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
