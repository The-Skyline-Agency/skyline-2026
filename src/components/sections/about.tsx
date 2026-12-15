import { Reveal } from "@/components/ui/reveal";

/** A line grows down into the statement, with numbered claims below it. */
export function About({ id, title, points }: { id: string; title: string; points: string[] }) {
  return (
    <section id={id} data-nav="dark" className="bg-paper px-page pb-24 md:pb-32">
      <div aria-hidden className="mx-auto flex h-40 w-px flex-col items-center md:h-56">
        <div className="w-px grow origin-top bg-forest motion-safe:[animation:grow-down_linear_both] motion-safe:[animation-timeline:view()] motion-safe:[animation-range:entry_60%_cover_55%]" />
        <div className="size-2.5 shrink-0 rounded-full bg-forest" />
      </div>
      <Reveal as="h2" className="text-section mx-auto mt-8 max-w-[22ch] text-center md:max-w-[30ch]">
        {title}
      </Reveal>
      <ol className="mt-12 grid gap-3 md:mt-16 md:grid-cols-2">
        {points.map((point, i) => (
          <Reveal key={point} as="li" kind="panel" delay={(i % 2) * 0.1} className="flex min-h-48 flex-col justify-between gap-10 rounded-[16px] bg-white p-5 md:min-h-60 md:p-7">
            <span aria-hidden className="text-label grid size-11 place-items-center rounded-full bg-lime">
              {i + 1}
            </span>
            <span className="text-lead max-w-[36ch] leading-[1.1]">{point}</span>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
