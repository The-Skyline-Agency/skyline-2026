import type { Project } from "../content/types.ts";

export type Point = { year: number; total: number };

/** How many projects had shipped by the end of each year that has one. */
export function runningTotals(projects: Pick<Project, "year">[]): Point[] {
  const years = [...new Set(projects.map((p) => p.year))].sort((a, b) => a - b);
  return years.map((year) => ({ year, total: projects.filter((p) => p.year <= year).length }));
}

/** SVG path through the points: first bottom left, last top right, years to scale. */
export function linePath(points: Point[], width: number, height: number): string {
  const first = points[0];
  const last = points[points.length - 1];
  return points
    .map(({ year, total }, i) => {
      const x = ((year - first.year) / (last.year - first.year)) * width;
      const y = height - ((total - first.total) / (last.total - first.total)) * height;
      return `${i ? "L" : "M"}${Math.round(x)},${Math.round(y)}`;
    })
    .join("");
}
