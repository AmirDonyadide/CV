import { useId, useLayoutEffect, useRef } from "react";
import { NodeMask } from "../../geometry/NodeMask";
import { point, segmentPath } from "../../geometry/geometry";
import { experienceNodes, experienceDestination, experiencePath } from "./experience.geometry";
import type { ExperienceRole } from "./experience.types";
import styles from "./Experience.module.css";

interface ExperiencePathProps {
  roles: ExperienceRole[];
  label: string;
  currentLabel: string;
  originLabel: string;
}

const VIEW = { width: 620, height: 820 };

export function ExperiencePath({ roles, label, currentLabel, originLabel }: ExperiencePathProps) {
  const maskId = useId();
  const svgRef = useRef<SVGSVGElement>(null);
  const current = experienceNodes.safe.point;

  // The drawing scales with its column, from about 0.6 to 1.4 pixels per unit.
  // Publishing that scale lets the stylesheet size the labels in screen pixels,
  // so they stay at the label size instead of shrinking with the path.
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const publishScale = () => {
      const { width, height } = svg.getBoundingClientRect();
      if (!width || !height) return;
      svg.style.setProperty("--svg-scale", String(Math.min(width / VIEW.width, height / VIEW.height)));
    };
    publishScale();
    const observer = new ResizeObserver(publishScale);
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svgRef}
      className={styles.pathGraphic}
      viewBox={`0 0 ${VIEW.width} ${VIEW.height}`}
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <NodeMask id={maskId} nodes={Object.values(experienceNodes)} {...VIEW} />
        <linearGradient id="experience-path-fade" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#879197" />
          <stop offset="0.7" stopColor="#566168" />
          <stop offset="1" stopColor="#2d373d" />
        </linearGradient>
      </defs>

      <g mask={`url(#${maskId})`}>
        <path className={styles.pathGuide} d={experiencePath} />
        <path className={styles.pathProgress} data-experience-path d={experiencePath} />
        <path className={styles.currentBranch} d={segmentPath({ start: current, end: { x: 560, y: current.y } })} />

        <g className={styles.pathOrigin}>
          <path d={segmentPath({ start: { x: 34, y: current.y }, end: current })} />
          <text x="34" y={current.y} dy="-1.15em">
            {currentLabel}
          </text>
        </g>
      </g>

      {roles.map((role, index) => {
        const { point: position, radius } = experienceNodes[role.id];
        return (
          <g
            key={role.id}
            className={styles.pathNode}
            data-current={role.current ? "true" : undefined}
            transform={`translate(${position.x} ${position.y})`}
          >
            <g data-experience-node={role.id}>
              <circle className={styles.nodeHalo} r={radius} />
              <circle className={styles.nodeCore} r="5" />
              {!role.current && position.y !== experienceDestination.y && (
                <path className={styles.nodeTick} d={`M${radius} 0H47`} />
              )}
              {/* Offsets are in em so they follow the label size, not the drawing. */}
              <text className={styles.nodeIndex} x="56" dy="-0.7em">
                {String(index + 1).padStart(2, "0")}
              </text>
              <text className={styles.nodeLabel} x="56" dy="1.3em">
                {role.pathLabel}
              </text>
              {/* The origin note sits with the first job, under its name, not
                  beside the next entry's heading. */}
              {position.y === experienceDestination.y && (
                <text className={styles.nodeNote} x="56" dy="2.9em">
                  {originLabel}
                </text>
              )}
            </g>
          </g>
        );
      })}

      <g className={styles.pathDestination} transform={`translate(${point(experienceDestination)})`}>
        <path d="M0 -22v44" />
        <circle r="4" />
      </g>
    </svg>
  );
}
