/** A line that grows down with the scroll, from the moment its top enters the window until its foot is halfway up. Line and dot share one timeline: the dot pops in only once the line has reached it. The inset of 0 keeps the page's scroll-padding out of the measure. */
export function GrowLine({ className }: { className: string }) {
  return (
    <div aria-hidden data-line className={`w-px flex-col items-center [view-timeline-name:--grow-line] [view-timeline-inset:0px] ${className}`}>
      <div className="w-px grow origin-top bg-night motion-safe:[animation:grow-down_linear_both] motion-safe:[animation-timeline:--grow-line] motion-safe:[animation-range:cover_0%_cover_calc(100%-50vh)]" />
      <div className="size-2.5 shrink-0 rounded-full bg-night motion-safe:[animation:dot-in_ease-out_both] motion-safe:[animation-timeline:--grow-line] motion-safe:[animation-range:cover_calc(100%-50vh)_cover_calc(100%-45vh)]" />
    </div>
  );
}
