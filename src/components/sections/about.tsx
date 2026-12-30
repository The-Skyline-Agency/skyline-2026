import { GrowLine } from "@/components/ui/grow-line";
import { Reveal } from "@/components/ui/reveal";

/** A line grows down into the statement, with numbered claims below it. */
export function About({ id, title, points }: { id: string; title: string; points: string[] }) {
  return (
    <section id={id} className="bg-paper px-page pb-24 md:pb-32">
      {/* On wide screens the collage above draws the line, from under its text down through this space. */}
      <div className="h-40 md:h-56">
        <GrowLine className="mx-auto flex h-full md:hidden" />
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
