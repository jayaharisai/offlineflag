"use client";

import { useId } from "react";
import { useInView } from "../../hooks/useInView";
import styles from "./Visuals.module.css";

/** A line chart that draws itself once it scrolls into view. `points` are values from 0 to 100. */
export function ChartVisualization({ points, height = 120 }: { points: number[]; height?: number }) {
  const { ref, seen } = useInView<SVGSVGElement>(0.3);
  const id = useId();
  const width = 400;
  const step = width / (points.length - 1);
  const coords = points.map((value, index) => `${index * step},${height - (value / 100) * (height - 12) - 6}`);
  const line = `M${coords.join(" L")}`;
  const area = `${line} L${width},${height} L0,${height} Z`;

  return (
    <svg
      aria-hidden="true"
      className={`${styles.chart} ${seen ? styles.chartDrawn : ""}`}
      preserveAspectRatio="none"
      ref={ref}
      viewBox={`0 0 ${width} ${height}`}
    >
      <defs>
        <linearGradient id={`${id}-fade`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#d4ff2e" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#d4ff2e" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((fraction) => (
        <line className={styles.chartGrid} key={fraction} x1="0" x2={width} y1={height * fraction} y2={height * fraction} />
      ))}
      <path className={styles.chartArea} d={area} style={{ fill: `url(#${id}-fade)` }} />
      <path className={styles.chartLine} d={line} pathLength={1} />
    </svg>
  );
}
