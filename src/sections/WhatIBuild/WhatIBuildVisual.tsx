import { NodeMask } from "../../geometry/NodeMask";
import { arrowPath, point, polylinePath, segmentPath, type Point } from "../../geometry/geometry";
import {
  SYSTEM_HEADER,
  SYSTEM_ROW_SIZE,
  SYSTEM_SIDEBAR,
  middlePlane,
  spatialOutput,
  tableFrame,
  tableTransform,
  tableRows,
  tableInput,
  tableOutput,
  buildModelNodes,
  buildModelEdges,
  buildModelConnections,
  systemFrame,
  systemInput,
  systemPane,
  systemRows,
  spatialRoute,
  mobilePlanes,
  mobileSpatialRoute,
  mobileSystemFrame,
  mobileSystemPane,
  mobileSystemRows,
  mobileTable,
  mobileTableRows,
  mobileModelNodes,
  mobileModelConnections,
} from "./build.geometry";
import styles from "./WhatIBuild.module.css";

type Plane = readonly [
  readonly [number, number],
  readonly [number, number],
  readonly [number, number],
  readonly [number, number],
];

const topPlane: Plane = [
  [42, 96],
  [188, 14],
  [364, 71],
  [213, 158],
];
const bottomPlane: Plane = [
  [46, 430],
  [199, 347],
  [368, 407],
  [214, 498],
];

const pointOnPlane = (plane: Plane, u: number, v: number) => {
  const [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = plane;
  return [
    (1 - u) * (1 - v) * ax + u * (1 - v) * bx + u * v * cx + (1 - u) * v * dx,
    (1 - u) * (1 - v) * ay + u * (1 - v) * by + u * v * cy + (1 - u) * v * dy,
  ] as const;
};

const linePath = (start: readonly [number, number], end: readonly [number, number]) =>
  `M${start[0].toFixed(1)} ${start[1].toFixed(1)}L${end[0].toFixed(1)} ${end[1].toFixed(1)}`;

const cellPath = (column: number, row: number) => {
  const corners = [
    pointOnPlane(topPlane, column / 6, row / 5),
    pointOnPlane(topPlane, (column + 1) / 6, row / 5),
    pointOnPlane(topPlane, (column + 1) / 6, (row + 1) / 5),
    pointOnPlane(topPlane, column / 6, (row + 1) / 5),
  ];
  return `${corners.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join("")}z`;
};

const topGridLines = [
  ...Array.from({ length: 5 }, (_, index) => {
    const u = (index + 1) / 6;
    return linePath(pointOnPlane(topPlane, u, 0), pointOnPlane(topPlane, u, 1));
  }),
  ...Array.from({ length: 4 }, (_, index) => {
    const v = (index + 1) / 5;
    return linePath(pointOnPlane(topPlane, 0, v), pointOnPlane(topPlane, 1, v));
  }),
];

const observationCoordinates = [
  [0.12, 0.2],
  [0.28, 0.16],
  [0.46, 0.18],
  [0.65, 0.15],
  [0.82, 0.2],
  [0.18, 0.4],
  [0.38, 0.36],
  [0.57, 0.42],
  [0.76, 0.38],
  [0.88, 0.46],
  [0.1, 0.62],
  [0.3, 0.58],
  [0.5, 0.64],
  [0.7, 0.6],
  [0.84, 0.68],
  [0.2, 0.8],
  [0.42, 0.78],
  [0.62, 0.82],
  [0.78, 0.8],
] as const;

const observationPoints = observationCoordinates.map(([u, v]) => pointOnPlane(bottomPlane, u, v));

// Connector heads are open chevrons drawn as geometry (see geometry.chevronPath).
const CONNECTOR_HEAD = [9, 5] as const;

// Phone planes use the same bilinear placement as the desktop ones.
const onPhonePlane = ([a, b, c, d]: readonly [Point, Point, Point, Point], u: number, v: number) => {
  const x = (1 - u) * (1 - v) * a.x + u * (1 - v) * b.x + u * v * c.x + (1 - u) * v * d.x;
  const y = (1 - u) * (1 - v) * a.y + u * (1 - v) * b.y + u * v * c.y + (1 - u) * v * d.y;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
};
const [phoneRasterPlane, phoneVectorPlane, phonePointPlane] = mobilePlanes;
const phoneGridLines = [1 / 3, 2 / 3]
  .flatMap((t) => [
    [onPhonePlane(phoneRasterPlane, t, 0), onPhonePlane(phoneRasterPlane, t, 1)],
    [onPhonePlane(phoneRasterPlane, 0, t), onPhonePlane(phoneRasterPlane, 1, t)],
  ])
  .map(([start, end]) => segmentPath({ start, end }))
  .join("");
// The filled cell sits in the far row, clear of the plane drawn below it.
const phoneRasterCell = `${polylinePath([
  onPhonePlane(phoneRasterPlane, 1 / 3, 0),
  onPhonePlane(phoneRasterPlane, 2 / 3, 0),
  onPhonePlane(phoneRasterPlane, 2 / 3, 1 / 3),
  onPhonePlane(phoneRasterPlane, 1 / 3, 1 / 3),
])}Z`;
const phoneObservations = (
  [
    [0.2, 0.3], [0.45, 0.2], [0.72, 0.28], [0.3, 0.62], [0.55, 0.55], [0.8, 0.66], [0.5, 0.82],
  ] as const
).map(([u, v]) => onPhonePlane(phonePointPlane, u, v));

function DesktopDefinitions() {
  return (
    <defs>
      <NodeMask
        id="build-spatial-node-mask"
        nodes={spatialRoute.map((center) => ({ point: center, radius: 4 }))}
        width={1600}
        height={500}
      />
      <NodeMask id="build-model-node-mask" nodes={Object.values(buildModelNodes)} width={1600} height={500} />
      <clipPath id="build-spatial-top-clip" clipPathUnits="userSpaceOnUse">
        <path d="M42 96l146-82 176 57-151 87z" />
      </clipPath>
      <clipPath id="build-spatial-middle-clip" clipPathUnits="userSpaceOnUse">
        <path d={`${polylinePath(middlePlane)}Z`} />
      </clipPath>
      <clipPath id="build-spatial-bottom-clip" clipPathUnits="userSpaceOnUse">
        <path d="M46 430l153-83 169 60-154 91z" />
      </clipPath>
      <clipPath id="build-system-pane-clip" clipPathUnits="userSpaceOnUse">
        <rect {...systemPane} />
      </clipPath>
    </defs>
  );
}

type ResponsiveStageIndex = 0 | 1 | 2;

function SpatialStageVisual() {
  return (
    <svg viewBox="0 0 320 190" role="presentation" focusable="false">
      <defs>
        <NodeMask
          id="build-mobile-spatial-mask"
          nodes={mobileSpatialRoute.map((center) => ({ point: center, radius: 4 }))}
          width={320}
          height={190}
        />
        <clipPath id="build-responsive-vector-clip" clipPathUnits="userSpaceOnUse">
          <path d={`${polylinePath(phoneVectorPlane)}Z`} />
        </clipPath>
      </defs>
      <g transform="translate(50 10)">
        {/* Raster, vector and point planes, as in the desktop drawing. */}
        <path className={styles.planeDetail} d={phoneGridLines} />
        <path className={styles.cellFill} d={phoneRasterCell} />
        {mobilePlanes.map((plane) => (
          <path key={point(plane[0])} d={`${polylinePath(plane)}Z`} />
        ))}
        {phoneObservations.map((dot, index) => (
          <circle className={styles.planeDot} key={point(dot)} cx={dot.x} cy={dot.y} r={index % 3 === 0 ? 2 : 1.4} />
        ))}
        <g data-mobile-spatial-content clipPath="url(#build-responsive-vector-clip)">
          <path
            className={styles.accentPath}
            d={polylinePath(mobileSpatialRoute)}
            mask="url(#build-mobile-spatial-mask)"
          />
          {mobileSpatialRoute.map((node, index) => (
            <circle
              className={index === 3 ? styles.accentNode : styles.routePoint}
              key={point(node)}
              cx={node.x}
              cy={node.y}
              r="4"
            />
          ))}
        </g>
      </g>
    </svg>
  );
}

function IntelligenceStageVisual() {
  const input = mobileModelNodes["0"].point;
  const tableRight = mobileTable.x + mobileTable.width;
  return (
    <svg viewBox="0 0 320 210" role="presentation" focusable="false">
      <defs>
        <NodeMask id="build-mobile-model-mask" nodes={Object.values(mobileModelNodes)} width={320} height={210} />
      </defs>
      <g transform="translate(20 0)">
        <rect className={styles.dataFrame} {...mobileTable} />
        {mobileTableRows.map((y) => (
          <g key={y}>
            <rect x={mobileTable.x + 14} y={y - 10} width="20" height="20" />
            <path d={`M${mobileTable.x + 48} ${y - 3}h55`} />
            <path className={styles.accentPath} d={`M${mobileTable.x + 48} ${y + 5}h${[30, 20, 36, 24][mobileTableRows.indexOf(y)]}`} />
          </g>
        ))}
        <g className={styles.streams} mask="url(#build-mobile-model-mask)">
          {mobileTableRows.map((y, row) => (
            <path
              className={row === 1 || row === 2 ? styles.accentPath : undefined}
              key={y}
              d={`M${tableRight} ${y}C${tableRight + 20} ${y} ${input.x - 18} ${input.y} ${point(input)}`}
            />
          ))}
        </g>
        {mobileModelConnections.map(
          ({ segment }, index) =>
            segment && (
              <path
                className={buildModelEdges[index].accent ? styles.accentPath : undefined}
                key={segmentPath(segment)}
                d={segmentPath(segment)}
              />
            ),
        )}
        {Object.entries(mobileModelNodes).map(([id, node]) => (
          <circle
            className={node.accent ? styles.accentNode : styles.routePoint}
            key={id}
            cx={node.point.x}
            cy={node.point.y}
            r={node.radius}
          />
        ))}
      </g>
    </svg>
  );
}

function SystemsStageVisual() {
  const frame = mobileSystemFrame;
  const pane = mobileSystemPane;
  const rightColumn = pane.x + pane.width;
  return (
    <svg viewBox="0 0 320 220" role="presentation" focusable="false">
      <defs>
        <clipPath id="build-mobile-system-clip" clipPathUnits="userSpaceOnUse">
          <rect {...pane} />
        </clipPath>
      </defs>
      <rect className={styles.systemOuter} {...frame} rx="5" />
      <path d={`M${frame.x} ${pane.y}h${frame.width}M${pane.x} ${pane.y}v${pane.height}M${rightColumn} ${pane.y}v${pane.height}`} />
      {[13, 23, 33].map((offset) => (
        <circle key={offset} cx={frame.x + offset} cy={frame.y + 14} r="2.5" />
      ))}
      {/* Map lines cross the whole pane; the clip trims them at its edge. */}
      <g clipPath="url(#build-mobile-system-clip)">
        <path d="M66 176c34-70 60-44 80-96 18-48 58-40 108 22" />
        <path d="M66 58c44 36 76 50 104 50 28 0 54 20 84 60" />
        <path className={styles.accentSelection} d="M162 87l40-16 30 31-18 45-43 7-25-36z" />
      </g>
      {mobileSystemRows.map(({ y, line }, row) => (
        <g key={y}>
          <rect className={row === 1 ? styles.accentPath : undefined} x={frame.x + 11} y={y} width="7" height="7" />
          <path className={row === 1 ? styles.accentPath : undefined} d={`M${frame.x + 23} ${y + 3.5}h${line}`} />
          <rect className={row === 3 ? styles.accentPath : undefined} x={rightColumn + 11} y={y} width="7" height="7" />
          <path className={row === 3 ? styles.accentPath : undefined} d={`M${rightColumn + 23} ${y + 3.5}h${mobileSystemRows[(row + 2) % mobileSystemRows.length].line}`} />
        </g>
      ))}
    </svg>
  );
}

export function WhatIBuildResponsiveVisual({ stage }: { stage: ResponsiveStageIndex }) {
  if (stage === 0) return <SpatialStageVisual />;
  if (stage === 1) return <IntelligenceStageVisual />;
  return <SystemsStageVisual />;
}

export function WhatIBuildVisual() {
  return (
    <div className={styles.desktopVisual} data-build-visual aria-hidden="true">
      <svg viewBox="0 0 1600 500" role="presentation" focusable="false">
        <DesktopDefinitions />

        <g data-build-spatial transform="translate(30 0)">
          <g data-spatial-layer className={styles.spatialLayerTop}>
            <path data-layer-boundary d="M42 96l146-82 176 57-151 87z" />
            <g data-spatial-content="top" clipPath="url(#build-spatial-top-clip)">
              {topGridLines.map((path) => (
                <path key={path} d={path} />
              ))}
              <path className={styles.cellFill} d={cellPath(2, 1)} />
              <path d={cellPath(4, 3)} />
            </g>
          </g>

          <g data-spatial-layer>
            <path data-layer-boundary d={`${polylinePath(middlePlane)}Z`} />
            <g data-spatial-content="middle" clipPath="url(#build-spatial-middle-clip)">
              <g mask="url(#build-spatial-node-mask)">
                {/* Both lines cross the whole plane; the clip trims them at its edge. */}
                <path d="M70 281c32-49 75-56 119-28 40 25 88 12 160-52" />
                <path d="M58 250c50-3 96-14 129-36 39-26 90-14 178 56" />
                <path className={styles.accentPath} d={polylinePath(spatialRoute)} />
              </g>
              {spatialRoute.map((node, index) => (
                <circle
                  className={index === 4 ? styles.accentNode : styles.routePoint}
                  key={point(node)}
                  cx={node.x}
                  cy={node.y}
                  r="4"
                />
              ))}
            </g>
          </g>

          <g data-spatial-layer className={styles.spatialLayerBottom}>
            <path data-layer-boundary d="M46 430l153-83 169 60-154 91z" />
            <g data-spatial-content="bottom" clipPath="url(#build-spatial-bottom-clip)">
              <path d="M70 444c44-58 96-69 151-35 43 27 80 19 135-17" />
              <path d="M82 464c37-36 75-51 112-45 49 8 87-5 126-38" />
              {observationPoints.map(([cx, cy], index) => (
                <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={index % 4 === 0 ? 2.5 : 1.5} />
              ))}
            </g>
          </g>
        </g>

        <g className={styles.connector} data-flow-connector>
          <path
            d={arrowPath(
              {
                start: { x: spatialOutput.x + 11, y: spatialOutput.y },
                end: { x: tableInput.x - 12, y: tableInput.y },
              },
              ...CONNECTOR_HEAD,
            )}
          />
          <circle
            className={styles.accentFill}
            cx={(spatialOutput.x + 11 + tableInput.x - 12) / 2}
            cy={spatialOutput.y}
            r="5"
          />
        </g>

        <g className={styles.intelligenceComposite} data-build-intelligence>
          <g
            transform={`translate(${tableTransform.x} ${tableTransform.y}) scale(${tableTransform.scaleX} ${tableTransform.scaleY})`}
          >
            <g data-build-data>
              <rect className={styles.dataFrame} {...tableFrame} />
              {tableRows.map(({ top, center }) => (
                <g data-data-row key={top}>
                  <rect x={tableFrame.x + 14} y={top + 3} width="30" height="30" />
                  {/* Value lines keep 14 units to the dividers and the frame. */}
                  <path d={`M${tableFrame.x + 72} ${center}h60M${tableFrame.x + 160} ${center}h80`} />
                  <path className={styles.accentPath} d={`M${tableFrame.x + 190} ${center}h20`} />
                </g>
              ))}
              <path
                d={`M${tableFrame.x + 58} ${tableFrame.y}v${tableFrame.height}M${tableFrame.x + 146} ${tableFrame.y}v${tableFrame.height}`}
              />
            </g>
          </g>

          <g className={styles.streams} data-build-streams mask="url(#build-model-node-mask)">
            {[0, 2, 3, 5].map((row, index) => {
              const start = { x: tableOutput.x, y: tableTransform.y + tableRows[row].center * tableTransform.scaleY };
              const end = buildModelNodes["0"].point;
              return (
                <path
                  data-stream
                  key={row}
                  className={index === 1 || index === 2 ? styles.accentPath : undefined}
                  d={`M${point(start)}C${start.x + 34} ${start.y} ${end.x - 32} ${end.y} ${point(end)}`}
                />
              );
            })}
          </g>
          <g data-build-model>
            {buildModelConnections.map(
              ({ segment }, index) =>
                segment && (
                  <path
                    data-model-edge
                    className={buildModelEdges[index].accent ? styles.accentPath : undefined}
                    key={segmentPath(segment)}
                    d={segmentPath(segment)}
                  />
                ),
            )}
            {Object.entries(buildModelNodes).map(([id, node]) => (
              <circle
                data-model-node
                className={node.accent ? styles.accentNode : styles.routePoint}
                key={id}
                cx={node.point.x}
                cy={node.point.y}
                r={node.radius}
              />
            ))}
          </g>
        </g>

        <path
          className={`${styles.connector} ${styles.systemArrow}`}
          data-system-arrow
          d={arrowPath(
            {
              start: {
                x: buildModelNodes["5"].point.x + buildModelNodes["5"].radius + 8,
                y: buildModelNodes["5"].point.y,
              },
              end: { x: systemInput.x - 12, y: systemInput.y },
            },
            ...CONNECTOR_HEAD,
          )}
        />

        <g data-build-system>
          <rect className={styles.systemOuter} {...systemFrame} rx="8" />
          <path
            d={`M${systemFrame.x} ${systemPane.y}h${systemFrame.width}M${systemPane.x} ${systemPane.y}v${systemPane.height}M${systemPane.x + systemPane.width} ${systemPane.y}v${systemPane.height}`}
          />
          {[17, 29, 41].map((offset) => (
            <circle key={offset} cx={systemFrame.x + offset} cy={systemFrame.y + SYSTEM_HEADER / 2} r="3" />
          ))}
          {systemRows.map((row) => (
            <g data-system-control key={`left-${row.y}`}>
              <rect
                className={row.left.selected ? styles.accentPath : undefined}
                x={systemFrame.x + 14}
                y={row.y}
                width={SYSTEM_ROW_SIZE}
                height={SYSTEM_ROW_SIZE}
              />
              <path
                className={row.left.selected ? styles.accentPath : undefined}
                d={`M${systemFrame.x + 31} ${row.y + SYSTEM_ROW_SIZE / 2}h${row.left.line}`}
              />
            </g>
          ))}
          <g clipPath="url(#build-system-pane-clip)">
            <path d="M1214 372c40-92 88-70 110-148 22-78 84-78 128-14 20 30 34 52 64 62" />
            <path d="M1250 87c40 50 86 80 126 90 46 12 80 44 140 60" />
            <path d="M1240 425c50-40 100-56 144-42 40 12 78 6 132-30" />
            <path className={styles.accentSelection} d="M1338 236l56-30 52 40-18 66-66 12-38-48z" />
          </g>
          {systemRows.map((row) => (
            <g data-system-control key={`right-${row.y}`}>
              <rect
                className={row.right.selected ? styles.accentPath : undefined}
                x={systemFrame.x + systemFrame.width - SYSTEM_SIDEBAR + 14}
                y={row.y}
                width={SYSTEM_ROW_SIZE}
                height={SYSTEM_ROW_SIZE}
              />
              <path
                className={row.right.selected ? styles.accentPath : undefined}
                d={`M${systemFrame.x + systemFrame.width - SYSTEM_SIDEBAR + 31} ${row.y + SYSTEM_ROW_SIZE / 2}h${row.right.line}`}
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
