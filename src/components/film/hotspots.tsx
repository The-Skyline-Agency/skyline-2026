export type Hotspot = { figure: string; label: string; x: number; y: number };

/** Accent dots with a figure and a label. Positions are percentages of the nearest positioned parent; Below `md`, or with `stacked`, they line up one under another instead. */
export function Hotspots({ items, stacked = false, className = "" }: { items: Hotspot[]; stacked?: boolean; className?: string }) {
  return (
    <ul className={`flex flex-col gap-3 ${stacked ? "" : "md:block"} ${className}`}>
      {items.map(({ figure, label, x, y }) => (
        <li
          key={label}
          data-hotspot
          style={{ "--x": `${x}%`, "--y": `${y}%` } as React.CSSProperties}
          className={`flex origin-left items-center gap-2.5 ${stacked ? "" : "md:absolute md:top-(--y) md:left-(--x) md:gap-3"}`}
        >
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-accent/25 ring-1 ring-accent md:size-9">
            <span className="size-2.5 rounded-full bg-accent" />
          </span>
          <span className={`rounded-[8px] bg-night/55 px-2.5 py-2 backdrop-blur-[12px] md:px-3 flex-1`}>
            <span className="block text-[1.375rem] leading-none font-medium tracking-[-0.04em] text-accent md:text-[1.75rem]">{figure}</span>
            <span className={`text-label mt-1 block text-[0.6875rem] md:text-[0.75rem] ${stacked ? "" : "md:max-w-[17ch]"}`}>{label}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
