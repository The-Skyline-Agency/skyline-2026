export type Hotspot = { figure: string; label: string; x: number; y: number; phoneX: number; phoneY: number };

/** Lilac dots with a figure and a label. Positions are percentages of the nearest positioned parent; `stacked` lines them up one under another instead (phones). */
export function Hotspots({ items, stacked = false, className = "" }: { items: Hotspot[]; stacked?: boolean; className?: string }) {
  return (
    <ul className={`${stacked ? "flex flex-col gap-3" : ""} ${className}`}>
      {items.map(({ figure, label, x, y, phoneX, phoneY }) => (
        <li
          key={label}
          data-hotspot
          style={{ "--x": `${x}%`, "--y": `${y}%`, "--px": `${phoneX}%`, "--py": `${phoneY}%` } as React.CSSProperties}
          className={`flex origin-left items-center gap-2.5 ${stacked ? "" : "absolute top-(--py) left-(--px) md:top-(--y) md:left-(--x) md:gap-3"}`}
        >
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-lilac/25 ring-1 ring-lilac md:size-9">
            <span className="size-2.5 rounded-full bg-lilac" />
          </span>
          <span className={`rounded-[8px] bg-night/55 px-2.5 py-2 backdrop-blur-[12px] md:px-3 ${stacked ? "flex-1" : ""}`}>
            <span className="block text-[1.375rem] leading-none font-medium tracking-[-0.04em] text-lilac md:text-[1.75rem]">{figure}</span>
            <span className={`text-label mt-1 block text-[0.6875rem] md:text-[0.75rem] ${stacked ? "" : "max-w-[17ch]"}`}>{label}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
