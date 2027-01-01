import { useId } from "react";
import { NodeMask } from "../../geometry/NodeMask";
import { point } from "../../geometry/geometry";
import { LINE_LENGTH, journeyArc, journeyNodes, journeyRoute, journeySize } from "./journey.geometry";
import styles from "./Journey.module.css";

interface JourneyRouteProps {
  label: string;
}

export function JourneyRoute({ label }: JourneyRouteProps) {
  const maskId = useId();
  return (
    <svg
      className={styles.routeGraphic}
      viewBox={`0 0 ${journeySize.width} ${journeySize.height}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <NodeMask id={maskId} nodes={Object.values(journeyNodes)} {...journeySize} />
      </defs>

      <path className={styles.geographicArc} d={journeyArc} />

      <g mask={`url(#${maskId})`}>
        {/* The same line twice: the way as it lies there, and the part of it that is travelled. */}
        <path className={styles.routeBase} d={journeyRoute} />
        <path className={styles.routeTravelled} data-journey-travelled d={journeyRoute} pathLength={LINE_LENGTH} />
        {Object.values(journeyNodes).map((node) => (
          <path
            key={node.point.x + ":" + node.point.y}
            className={node.primary ? styles.originDrop : styles.exchangeTick}
            d={
              node.primary
                ? `M${point(node.point)}v82`
                : `M${node.point.x} ${node.point.y - 36}V${node.point.y + (node.terminal ? 0 : 36)}`
            }
          />
        ))}
      </g>

      {Object.entries(journeyNodes).map(([id, node]) => (
        <g
          key={id}
          className={styles.routeNode}
          data-journey-node={id}
          data-primary={node.primary ? "true" : undefined}
          data-terminal={node.terminal ? "true" : undefined}
          transform={`translate(${point(node.point)})`}
        >
          {node.terminal && <circle className={styles.terminalRing} r={node.radius} />}
          <circle className={styles.nodeHalo} r={node.terminal ? journeyNodes.karlsruhe.radius : node.radius} />
          <circle className={styles.nodeCore} r={node.primary ? 5 : 4} />
        </g>
      ))}
    </svg>
  );
}
