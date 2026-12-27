import { rectangleAnchor, transformPoint, resolveEdges, type Point } from "../../geometry/geometry.ts";

export const middlePlane = [
  { x: 44, y: 261 },
  { x: 195, y: 178 },
  { x: 367, y: 240 },
  { x: 213, y: 327 },
];
export const spatialOutput = { x: middlePlane[2].x + 30, y: middlePlane[2].y };
const flowY = spatialOutput.y;
export const tableFrame = { x: 470, y: 92, width: 254, height: 308 };
export const tableTransform = {
  x: 157,
  y: flowY - (tableFrame.y + tableFrame.height / 2) * 0.84,
  scaleX: 0.84,
  scaleY: 0.84,
};
export const tableInput = transformPoint(rectangleAnchor(tableFrame, "left"), tableTransform);
export const tableOutput = transformPoint(rectangleAnchor(tableFrame, "right"), tableTransform);
export const tableRows = Array.from({ length: 6 }, (_, i) => ({ top: 108 + i * 48, center: 126 + i * 48 }));
export const modelBaseline = tableOutput.y;
const modelTransform = { x: 72, y: 37.8, scaleX: 0.86, scaleY: 0.86 };
const modelY = 242.1;
const originalBaseline = transformPoint({ x: 0, y: modelY }, modelTransform).y;
const modelPoints = [
  [904.65, modelY, true],
  [970, 178, false],
  [970, 316, false],
  [1038, modelY, true],
  [1078, 330, false],
  [1120, modelY, true],
] as const;
export const buildModelNodes = Object.fromEntries(
  modelPoints.map(([x, y, accent], index) => {
    const p = transformPoint({ x, y }, modelTransform);
    return [
      String(index),
      {
        point: { x: p.x, y: modelBaseline + p.y - originalBaseline },
        radius: (accent ? 9 : 8) * modelTransform.scaleX,
        accent,
      },
    ];
  }),
);
export const buildModelEdges = [
  { from: "0", to: "1" },
  { from: "0", to: "2" },
  { from: "0", to: "3", accent: true },
  { from: "1", to: "3" },
  { from: "1", to: "5" },
  { from: "2", to: "3" },
  { from: "2", to: "4" },
  { from: "3", to: "4" },
  { from: "3", to: "5", accent: true },
  { from: "4", to: "5" },
];
export const buildModelConnections = resolveEdges(buildModelNodes, buildModelEdges);

// The system window is drawn at its final size. It used to be a narrower
// drawing stretched 1.245 times sideways, which made its checkboxes oblong.
const SYSTEM_HEIGHT = 370;
export const systemFrame = { x: 1150, y: flowY - SYSTEM_HEIGHT / 2, width: 430, height: SYSTEM_HEIGHT };
export const SYSTEM_HEADER = 32;
export const SYSTEM_SIDEBAR = 64;
export const systemPane = {
  x: systemFrame.x + SYSTEM_SIDEBAR,
  y: systemFrame.y + SYSTEM_HEADER,
  width: systemFrame.width - SYSTEM_SIDEBAR * 2,
  height: systemFrame.height - SYSTEM_HEADER,
};
export const systemInput = rectangleAnchor(systemFrame, "left");
const SYSTEM_ROW_LINES = [22, 16, 22, 13, 19, 15, 22, 17];
export const SYSTEM_ROW_SIZE = 9;
const SYSTEM_ROW_STEP = 40;
/** The row the workflow arrow points at: the selected layer. */
export const SYSTEM_AXIS_ROW = 3;
/**
 * Sidebar rows: a square checkbox and a label line that stays inside its
 * sidebar. One row is centred on the workflow axis, so the arrow that reaches
 * the window points at it.
 */
export const systemRows = SYSTEM_ROW_LINES.map((line, index) => ({
  y: flowY - SYSTEM_ROW_SIZE / 2 + (index - SYSTEM_AXIS_ROW) * SYSTEM_ROW_STEP,
  left: { line, selected: index === SYSTEM_AXIS_ROW },
  right: { line: SYSTEM_ROW_LINES[(index + 2) % SYSTEM_ROW_LINES.length], selected: index === 1 || index === 5 },
}));

/** Route across the vector plane; every node sits at least 14 units inside the plane. */
export const spatialRoute = [
  [104, 270],
  [131, 246],
  [163, 254],
  [189, 228],
  [228, 239],
  [268, 222],
  [306, 236],
].map(([x, y]) => ({ x, y }));

// --- Phone illustrations (320-unit drawings) ---------------------------------
export type Plane = readonly [Point, Point, Point, Point];
const phonePlane = (top: number): Plane => [
  { x: 4, y: top + 42 },
  { x: 114, y: top },
  { x: 216, y: top + 38 },
  { x: 105, y: top + 83 },
];
/** Raster, vector and point planes of the phone drawing, from top to bottom. */
export const mobilePlanes = [phonePlane(4), phonePlane(49), phonePlane(94)] as const;
export const mobileSpatialRoute = [
  [40, 98],
  [70, 84],
  [98, 96],
  [124, 74],
  [154, 88],
  [180, 84],
].map(([x, y]) => ({ x, y }));

/** The phone system window and its map pane. */
export const mobileSystemFrame = { x: 26, y: 16, width: 268, height: 188 };
export const mobileSystemPane = { x: 66, y: 43, width: 188, height: 161 };
export const mobileSystemRows = [11, 8, 11, 6, 9].map((line, index) => ({ y: 60 + index * 30, line }));

export const mobileTable = { x: 12, y: 28, width: 120, height: 154 };
export const mobileTableRows = [0, 1, 2, 3].map((row) => mobileTable.y + 26 + row * 34);
const mobileBaseline = mobileTable.y + mobileTable.height / 2;
// The phone model is the desktop graph at a smaller size: the same six nodes,
// the same edges and the same accent axis.
const mobileModelPoints = [
  [168, mobileBaseline, true],
  [200, mobileBaseline - 39, false],
  [200, mobileBaseline + 39, false],
  [232, mobileBaseline, true],
  [254, mobileBaseline + 45, false],
  [272, mobileBaseline, true],
] as const;
export const mobileModelNodes = Object.fromEntries(
  mobileModelPoints.map(([x, y, accent], index) => [
    String(index),
    { point: { x, y }, radius: accent ? 6.5 : 5.5, accent },
  ]),
);
export const mobileModelConnections = resolveEdges(mobileModelNodes, buildModelEdges);
