import { CheckBadge } from "@/components/ui/check-badge";
import { Count } from "@/components/ui/count";

type Props = { title: string; label: string; figure: string; bars: number[]; className?: string; style?: React.CSSProperties };

/** Dark card: one figure, checked, with bars to scale beside it (the last bar is the figure). */
export function StatCard({ title, label, figure, bars, className = "", style }: Props) {
  const top = Math.max(...bars);
  return (
    <figure style={style} className={`rounded-[18px] bg-[#1b1e22]/90 p-5 text-white shadow-[0_20px_60px_rgb(0_0_0/0.5)] backdrop-blur-md ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <figcaption>
          <span className="block text-[1.125rem] leading-none font-medium tracking-[-0.03em]">{title}</span>
          <span className="text-label mt-2 block text-white/60">{label}</span>
        </figcaption>
        <CheckBadge />
      </div>
      <div className="mt-6 flex items-end justify-between gap-4">
        <span className="text-[2.5rem] leading-[0.8] font-medium tracking-[-0.05em]">
          <Count figure={figure} />
        </span>
        <span role="img" aria-label={bars.join(" to ")} className="flex h-14 items-end gap-1.5">
          {bars.map((bar, i) => (
            <span key={i} data-bar style={{ height: `${(bar / top) * 100}%` }} className={`w-3.5 origin-bottom rounded-t-[3px] ${i === bars.length - 1 ? "bg-accent" : "bg-accent/35"}`} />
          ))}
        </span>
      </div>
    </figure>
  );
}
