import { useId } from "react";
import { Count } from "@/components/ui/count";
import { linePath, plot, type Point } from "@/lib/chart";

type Props = {
  title: string;
  label: string;
  figure: string;
  points: Point[];
  footer: { label: string; figure: string };
  className?: string;
  style?: React.CSSProperties;
};

const W = 260;
const H = 90;
const at = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });

/** How far the sweep that uncovers the line starts before it and ends after it, so the stroke is never cut. */
const PAD = 10;

/** Glass card: a headline figure, then the running total as a line with the last two gains tagged, and one more figure below.
 * A scroll timeline can draw it: `[data-sweep]` widens over the line, and `[data-at]` marks what appears once the sweep has come that far (0 to 1). */
export function ChartCard({ title, label, figure, points, footer, className = "", style }: Props) {
  const sweep = useId();
  const reached = (x: number) => (x + PAD) / (W + 2 * PAD);
  const placed = plot(points, W, H);
  const last = placed[placed.length - 1];
  const before = placed[placed.length - 2];
  const line = linePath(points, W, H);
  return (
    <figure style={style} className={`glass rounded-[20px] p-5 text-white md:p-6 md:low:p-5 ${className}`}>
      <figcaption>
        <span className="block text-[1.125rem] leading-none font-medium tracking-[-0.03em] md:text-[1.375rem]">{title}</span>
        <span className="text-label mt-2 block text-white/60">{label}</span>
      </figcaption>
      <p className="mt-5 text-[3rem] leading-[0.8] font-medium tracking-[-0.05em] md:text-[3.5rem] short:mt-3 md:low:mt-4 md:low:text-[3rem]">
        <Count figure={figure} />
      </p>
      <div className="relative mt-6 film:short:hidden md:mt-10 md:low:mt-8">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={points.map((p) => `${p.year}: ${p.total}`).join(", ")} className="w-full overflow-visible">
          <clipPath id={sweep}>
            <rect data-sweep x={-PAD} y={-PAD} width={W + 2 * PAD} height={H + 2 * PAD} />
          </clipPath>
          <g clipPath={`url(#${sweep})`}>
            <path d={`${line}V${H}H0Z`} className="fill-accent/15" />
            <path d={line} className="fill-none stroke-accent stroke-2" />
          </g>
          {placed.map(({ year, x, y }) => (
            <circle key={year} data-at={reached(x)} cx={x} cy={y} r={year === before.year ? 5 : 3.5} className={year === before.year ? "fill-accent drop-shadow-[0_0_8px_#c3f26b]" : "fill-white"} />
          ))}
        </svg>
        <span aria-hidden data-at={reached(before.x)} style={at(before.x, before.y)} className="text-label absolute hidden -translate-x-1/2 translate-y-3 rounded-[4px] bg-accent px-2 py-1 text-[0.75rem] whitespace-nowrap text-night md:block">
          {before.total} by {before.year}
        </span>
        <span aria-hidden data-at={reached(last.x)} style={at(last.x, last.y)} className="text-label absolute hidden -translate-x-full -translate-y-[calc(100%+12px)] items-center gap-2 rounded-[6px] bg-white px-2.5 py-1.5 text-[0.75rem] whitespace-nowrap text-night shadow-[0_10px_30px_rgb(0_0_0/0.35)] md:flex">
          <span className="size-2.5 rounded-[2px] bg-accent" />+{last.total - before.total} in {last.year}
        </span>
        <div aria-hidden className="text-label relative mt-2 h-4 text-[0.75rem] text-white/60">
          {placed.map(({ year, x }, i) => (
            <span
              key={year}
              style={{ left: at(x, 0).left }}
              className={`absolute ${i === 0 ? "" : i === placed.length - 1 ? "-translate-x-full" : "hidden -translate-x-1/2 md:block"}`}
            >
              {year}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-5 border-t border-white/10 pt-4 short:mt-3 short:pt-3 md:low:mt-4 md:low:pt-3">
        <span className="text-label block text-white/60">{footer.label}</span>
        <span className="text-lead mt-2 block">{footer.figure}</span>
      </p>
    </figure>
  );
}
