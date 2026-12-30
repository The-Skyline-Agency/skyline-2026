import Image from "next/image";
import type { Project } from "@/content/types";
import { ArrowChip } from "./arrow-chip";

const layouts = {
  wide: {
    card: "md:grid md:h-[550px] md:grid-cols-[1.15fr_1fr]",
    picture: "aspect-[4/3] md:aspect-auto md:h-full",
    body: "gap-10 p-5 md:p-7",
    sizes: "(min-width: 1000px) 700px, 90vw",
  },
  stacked: { card: "flex h-full flex-col", picture: "aspect-[4/3]", body: "gap-16 p-5", sizes: "(min-width: 1000px) 33vw, 100vw" },
};

type Props = { project: Project; layout: keyof typeof layouts };

/** A project. Links to the client's live site when it has one. */
export function ProjectCard({ project, layout }: Props) {
  const { name, title, line, year, picture, href } = project;
  const style = layouts[layout];
  const className = `group relative overflow-hidden rounded-[16px] bg-white text-night ${style.card}`;
  const content = (
    <>
      <div className={`relative overflow-hidden ${style.picture}`}>
        <Image
          src={picture.src}
          alt={picture.alt}
          fill
          sizes={style.sizes}
          className="object-cover transition-transform duration-700 ease-panel group-hover:scale-[1.04]"
        />
      </div>
      <div className={`flex grow flex-col justify-between ${style.body}`}>
        <div className="flex items-start justify-between gap-4">
          <p className="text-label rounded-[4px] bg-accent px-2 py-1.5">{name}</p>
          {href && <ArrowChip className="size-9 bg-night text-accent" />}
        </div>
        <div>
          <h3 className="text-card">{title}</h3>
          <p className="text-label mt-5 flex justify-between gap-6 border-t border-night/15 pt-4">
            <span>{line}</span>
            <span>{year}</span>
          </p>
        </div>
      </div>
    </>
  );
  if (!href) return <div className={className}>{content}</div>;
  return (
    <a href={href} target="_blank" rel="noopener" className={className}>
      {content}
      <span className="sr-only">Opens in a new tab</span>
    </a>
  );
}
