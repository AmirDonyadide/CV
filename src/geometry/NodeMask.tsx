import type { CircleNode } from "./geometry";

// Mask connectors rather than relying on node opacity or the page background.
// The same centers/radii render the visible nodes and the holes beneath them.
export function NodeMask({
  id,
  nodes,
  width,
  height,
  bleed = 0,
}: {
  id: string;
  nodes: readonly CircleNode[];
  width: number;
  height: number;
  /** How far the drawing reaches past its box, on every side. */
  bleed?: number;
}) {
  const area = { x: -bleed, y: -bleed, width: width + 2 * bleed, height: height + 2 * bleed };
  return (
    <mask id={id} maskUnits="userSpaceOnUse" {...area}>
      <rect {...area} style={{ fill: "white", stroke: "none" }} />
      {nodes.map(({ point, radius }) => (
        <circle
          key={`${point.x}:${point.y}`}
          cx={point.x}
          cy={point.y}
          r={radius}
          style={{ fill: "black", stroke: "none" }}
        />
      ))}
    </mask>
  );
}
