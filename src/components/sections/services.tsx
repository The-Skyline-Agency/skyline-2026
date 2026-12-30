import Image from "next/image";
import { ArrowChip } from "@/components/ui/arrow-chip";
import { Parallax } from "@/components/ui/parallax";
import { PixelEdge } from "@/components/ui/pixel-edge";
import { Reveal } from "@/components/ui/reveal";
import { Tag } from "@/components/ui/tag";

type Card = { id: string; label: string; title: string; href: string; picture: { src: string; alt: string } };
type Props = { id: string; tag: string; title: string; cards: Card[] };

/** Two tall picture cards; side by side, the second rises past the first. On hover and on keyboard focus an accent circle grows out from the arrow until it fills the card. */
export function Services({ id, tag, title, cards }: Props) {
  return (
    // Under the film it slides up over the last frame, which holds still (the film section keeps one spare viewport for it).
    <section id={id} className="relative z-10 bg-white px-page pt-16 pb-24 film:-mt-[100svh] md:pt-20 md:pb-32">
      <PixelEdge className="text-white" />
      <Reveal className="flex flex-col items-start gap-6">
        <Tag>{tag}</Tag>
        <h2 className="text-section max-w-[14ch]">{title}</h2>
      </Reveal>
      <div className="mt-10 grid gap-3 md:mt-14 md:grid-cols-2">
        {cards.map((card, i) => (
          // The id sits outside the panel, which is shrunk and shifted until it shows.
          <div key={card.id} id={card.id}>
            <Parallax from={i * 22} through wide>
              <Reveal kind="panel" delay={i * 0.1}>
                <a
                  href={card.href}
                  className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[16px] bg-night p-5 text-white transition-colors duration-500 hover:text-night focus-visible:text-night md:aspect-[710/717] md:p-7"
                >
                  <Image
                    src={card.picture.src}
                    alt={card.picture.alt}
                    fill
                    sizes="(min-width: 1000px) 50vw, 100vw"
                    className="object-cover"
                  />
                  <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(13_14_19/0.55),transparent_30%,transparent_45%,rgb(13_14_19/0.8))]" />
                  {/* Centred on the arrow chip: padding plus half the chip. */}
                  <span
                    aria-hidden
                    data-fill
                    className="absolute inset-0 bg-accent [clip-path:circle(var(--r)_at_var(--at))] transition-[clip-path] duration-500 ease-fill [--at:calc(100%_-_38px)_38px] [--r:0px] group-hover:[--r:150%] group-focus-visible:[--r:150%] md:[--at:calc(100%_-_46px)_46px]"
                  />
                  <div className="relative flex items-start justify-between">
                    <p className="text-label">[ {card.label} ]</p>
                    <ArrowChip className="size-9 rounded-full! bg-accent text-night transition-colors duration-300 group-hover:bg-night group-hover:text-accent group-focus-visible:bg-night group-focus-visible:text-accent" />
                  </div>
                  <h3 className="text-card relative max-w-[14ch]">{card.title}</h3>
                </a>
              </Reveal>
            </Parallax>
          </div>
        ))}
      </div>
    </section>
  );
}
