export type Point = { year: number; total: number };

/** Where each point sits in a width by height box: first bottom left, last top right, years to scale. */
export function plot(points: Point[], width: number, height: number) {
  const first = points[0];
  const last = points[points.length - 1];
  return points.map(({ year, total }) => ({
    year,
    total,
    x: Math.round(((year - first.year) / (last.year - first.year)) * width),
    y: Math.round(height - ((total - first.total) / (last.total - first.total)) * height),
  }));
}

/** SVG path through the points, as placed by `plot`. */
export function linePath(points: Point[], width: number, height: number): string {
  return plot(points, width, height)
    .map(({ x, y }, i) => `${i ? "L" : "M"}${x},${y}`)
    .join("");
}
