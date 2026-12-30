"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/ui/project-card";
import { Reveal } from "@/components/ui/reveal";
import { Tag } from "@/components/ui/tag";
import type { Action, Project } from "@/content/types";
import { prefersReduced } from "@/lib/motion";

type Props = { id: string; tag: string; title: string; all: Action; projects: Project[] };

/** A row of wide cards that scrolls natively, so touch, trackpad and arrow keys work by themselves. */
export function CaseStudies({ id, tag, title, all, projects }: Props) {
  const row = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current!;
    const read = () => setEnds({ start: el.scrollLeft < 8, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 8 });
    read();
    el.addEventListener("scroll", read, { passive: true });
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => {
      el.removeEventListener("scroll", read);
      observer.disconnect();
    };
  }, []);

  const move = (cards: number) => {
    const el = row.current!;
    const [first, second] = el.children as unknown as HTMLElement[];
    const width = second.offsetLeft - first.offsetLeft;
    el.scrollTo({ left: (Math.round(el.scrollLeft / width) + cards) * width, behavior: prefersReduced() ? "instant" : "smooth" });
  };

  return (
    <section id={id} className="bg-paper py-24 md:py-32">
      <div className="flex flex-col gap-8 px-page md:flex-row md:items-end md:justify-between">
        <Reveal className="flex flex-col items-start gap-6">
          <Tag>{tag}</Tag>
          <h2 className="text-section max-w-[19ch]">{title}</h2>
          <Button action={all} className="mt-2" />
        </Reveal>
        <div className="flex gap-2">
          <RoundButton label="Previous project" disabled={ends.start} onClick={() => move(-1)} className="rotate-180" />
          <RoundButton label="Next project" disabled={ends.end} onClick={() => move(1)} />
        </div>
      </div>
      <ul
        ref={row}
        data-testid="slider"
        tabIndex={0}
        aria-label={tag}
        className="mt-10 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-page [scrollbar-width:none] focus-visible:-outline-offset-2 md:mt-14 md:scroll-px-7"
      >
        {projects.map((project) => (
          <li key={project.slug} className="w-[86vw] shrink-0 snap-start md:w-[min(1310px,calc(100vw-130px))] *:h-full">
            <ProjectCard project={project} layout="wide" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RoundButton({ label, className = "", ...rest }: { label: string; disabled: boolean; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      {...rest}
      className="grid size-14 place-items-center rounded-full bg-night text-accent transition-[opacity,scale] duration-150 active:scale-95 disabled:cursor-default disabled:opacity-25"
    >
      <svg aria-hidden viewBox="0 0 16 12" className={`w-4 fill-none stroke-current stroke-[1.6] ${className}`}>
        <path d="M0 6h15M10 1l5 5-5 5" />
      </svg>
    </button>
  );
}
