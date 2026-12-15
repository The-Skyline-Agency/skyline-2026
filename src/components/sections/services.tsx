import Image from "next/image";
import { ArrowChip } from "@/components/ui/arrow-chip";
import { Reveal } from "@/components/ui/reveal";
import { Tag } from "@/components/ui/tag";

type Card = { id: string; label: string; title: string; href: string; picture: { src: string; alt: string } };
type Props = { id: string; tag: string; title: string; cards: Card[] };

/** Two tall picture cards. The picture gives way to flat lime on hover and on keyboard focus. */
export function Services({ id, tag, title, cards }: Props) {
  return (
    <section id={id} data-nav="dark" className="bg-white px-page py-24 md:py-32">
      <Reveal className="flex flex-col items-start gap-6">
        <Tag>{tag}</Tag>
        <h2 className="text-section max-w-[14ch]">{title}</h2>
      </Reveal>
      <div className="mt-10 grid gap-3 md:mt-14 md:grid-cols-2">
        {cards.map((card, i) => (
          // The id sits outside the panel, which is shrunk and shifted until it shows.
          <div key={card.id} id={card.id}>
            <Reveal kind="panel" delay={i * 0.1}>
              <a
                href={card.href}
                className="group relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-[16px] bg-lime p-5 text-white transition-colors duration-300 hover:text-forest focus-visible:text-forest md:aspect-[710/717] md:p-7"
              >
                <Image
                  src={card.picture.src}
                  alt={card.picture.alt}
                  fill
                  sizes="(min-width: 1000px) 50vw, 100vw"
                  className="object-cover transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(15_31_16/0.55),transparent_30%,transparent_45%,rgb(15_31_16/0.8))] transition-opacity duration-300 group-hover:opacity-0 group-focus-visible:opacity-0"
                />
                <div className="relative flex items-start justify-between">
                  <p className="text-label">[ {card.label} ]</p>
                  <ArrowChip className="size-14 rounded-full! bg-lime text-forest transition-colors duration-300 group-hover:bg-forest group-hover:text-lime group-focus-visible:bg-forest group-focus-visible:text-lime md:size-16" />
                </div>
                <h3 className="text-card relative max-w-[14ch]">{card.title}</h3>
              </a>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}
