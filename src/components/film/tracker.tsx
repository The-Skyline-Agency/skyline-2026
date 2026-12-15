/** Thin square that moves over the stone, with a name chip and a readout. Decoration only. */
export function Tracker({ chip, readout, className = "" }: { chip: string; readout: string[]; className?: string }) {
  return (
    <div aria-hidden className={`text-label text-[0.6875rem] text-white ${className}`}>
      <div className="relative size-24 border border-lime/80 [animation:track_18s_var(--ease-panel)_infinite] md:size-32">
        {["-top-1.5 -left-1.5", "-top-1.5 -right-1.5", "-bottom-1.5 -left-1.5", "-right-1.5 -bottom-1.5"].map((corner) => (
          <svg key={corner} viewBox="0 0 11 11" className={`absolute size-[11px] stroke-lime ${corner}`}>
            <path d="M5.5 0v11M0 5.5h11" />
          </svg>
        ))}
        <span className="absolute bottom-full left-0 mb-3 rounded-[4px] bg-lime px-1.5 py-1 whitespace-nowrap text-forest">{chip}</span>
        <span className="absolute top-full left-0 mt-3 rounded-[4px] bg-forest/70 px-1.5 py-1 whitespace-nowrap">
          {readout.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
