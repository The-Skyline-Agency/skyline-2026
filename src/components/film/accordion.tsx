"use client";

import { useState } from "react";

type Props = { items: { title: string; text: string }[]; id: string; className?: string };

/** Numbered glass rows, one open at a time, all closed at first. The open row turns accent. */
export function Accordion({ items, id, className = "" }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div data-testid={`${id}-list`} className={`space-y-1.5 ${className}`}>
      {items.map(({ title, text }, i) => {
        const isOpen = open === i;
        return (
          <div key={title} data-row className={`rounded-[8px] backdrop-blur-[12px] transition-colors duration-300 ${isOpen ? "bg-accent text-night" : "bg-white/10 text-white ring-1 ring-white/15 ring-inset hover:bg-white/16"}`}>
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="text-label flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left md:py-4 md:text-[1rem]"
              >
                <span>
                  <span className="mr-2 opacity-50 tabular-nums">{String(i + 1).padStart(2, "0")}.</span>
                  {title}
                </span>
                <svg aria-hidden viewBox="0 0 12 12" className={`size-3 shrink-0 fill-none stroke-current stroke-[1.5] transition-transform duration-300 ease-panel ${isOpen ? "rotate-45" : ""}`}>
                  <path d="M6 0v12M0 6h12" />
                </svg>
              </button>
            </h3>
            <div
              id={`${id}-${i}`}
              data-panel
              className={`grid transition-[grid-template-rows,visibility] duration-300 ease-panel motion-reduce:transition-none ${isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}
            >
              <p className="overflow-hidden px-4 leading-snug">
                <span className="block pb-4 md:pb-5">{text}</span>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
