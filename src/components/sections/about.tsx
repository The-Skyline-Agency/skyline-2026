import { Reveal } from "@/components/ui/reveal";

/** A line grows down into the statement, with numbered claims below it. */
export function About({ id, title, points }: { id: string; title: string; points: string[] }) {
  return (
    <section id={id} data-nav="dark" className="bg-paper px-page pb-24 md:pb-32">
      {/* Line and dot share one scroll timeline: the dot pops in only once the line has reached it. */}
      <div aria-hidden className="mx-auto flex h-40 w-px flex-col items-center [view-timeline-name:--about-line] md:h-56">
        <div className="w-px grow origin-top bg-night motion-safe:[animation:grow-down_linear_both] motion-safe:[animation-timeline:--about-line] motion-safe:[animation-range:entry_60%_cover_55%]" />
        <div className="size-2.5 shrink-0 rounded-full bg-night motion-safe:[animation:dot-in_ease-out_both] motion-safe:[animation-timeline:--about-line] motion-safe:[animation-range:cover_55%_cover_58%]" />
      </div>
      <Reveal as="h2" className="text-section mx-auto mt-8 max-w-[30ch] text-center">
        {title}
      </Reveal>
      <ol className="mx-auto mt-12 grid gap-3 md:mt-16 md:w-[82%] md:grid-cols-2">
        {points.map((point, i) => (
          <Reveal key={point} as="li" kind="panel" delay={(i % 2) * 0.1} className="flex items-center gap-5 rounded-[16px] bg-white p-5">
            <span aria-hidden className="text-label grid size-11 shrink-0 place-items-center rounded-full bg-accent">
              {i + 1}
            </span>
            <span className="text-lead leading-[1.1] text-pretty md:max-w-[36ch]">{point}</span>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
