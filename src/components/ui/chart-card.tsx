import { linePath, type Point } from "@/lib/chart";

type Props = { title: string; label: string; points: Point[]; className?: string };

/** Glass card: a running total and its line. */
export function ChartCard({ title, label, points, className = "" }: Props) {
  const total = points[points.length - 1].total;
  const line = linePath(points, 260, 90);
  return (
    <figure className={`glass rounded-[16px] p-5 text-white ${className}`}>
      <figcaption className="text-label">{title}</figcaption>
      <div className="mt-6 flex items-end justify-between">
        <span className="text-label opacity-80">{label}</span>
        <span className="text-[4rem] leading-[0.8] font-medium tracking-[-0.05em]">{total}</span>
      </div>
      <svg viewBox="-6 -8 272 106" role="img" aria-label={points.map((p) => `${p.year}: ${p.total}`).join(", ")} className="mt-6 w-full overflow-visible">
        <path d={`${line}V90H0Z`} className="fill-lime/20" />
        <path d={line} className="fill-none stroke-lime stroke-2" />
        {[...line.matchAll(/(\d+),(\d+)/g)].map(([point, x, y]) => (
          <circle key={point} cx={x} cy={y} r="4" className="fill-lime" />
        ))}
      </svg>
      <div aria-hidden className="text-label mt-2 flex justify-between">
        <span>{points[0].year}</span>
        <span>{points[points.length - 1].year}</span>
      </div>
    </figure>
  );
}
