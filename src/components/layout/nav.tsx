"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowChip } from "@/components/ui/arrow-chip";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { Wordmark } from "@/components/ui/wordmark";
import type { Action, NavItem } from "@/content/types";
import { MobileMenu } from "./mobile-menu";

type Props = { items: NavItem[]; talk: Action };

const falloff = "pointer-events-none fixed inset-x-0 top-0 z-40 h-28 bg-linear-to-b via-55% to-transparent transition-opacity duration-300";

/** Fixed bar. Its text is light or dark to suit what is under it (`data-nav`), with a falloff behind it. */
export function Nav({ items, talk }: Props) {
  const bar = useRef<HTMLElement>(null);
  const [tone, setTone] = useState<"light" | "dark">("light");

  useEffect(() => {
    const read = () => {
      const middle = bar.current!.offsetHeight / 2;
      const under = [...document.querySelectorAll<HTMLElement>("[data-nav]")].find((section) => {
        const { top, bottom } = section.getBoundingClientRect();
        return top <= middle && bottom > middle;
      });
      if (under) setTone(under.dataset.nav as "light" | "dark");
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => {
      removeEventListener("scroll", read);
      removeEventListener("resize", read);
    };
  }, []);

  return (
    <>
      {/* Keeps the bar readable when a picture or headline passes under it, and cannot be seen over plain grounds: it only ever darkens, or only ever lightens. */}
      <div aria-hidden className={`${falloff} from-forest/75 via-forest/70 mix-blend-darken ${tone === "light" ? "" : "opacity-0"}`} />
      <div aria-hidden className={`${falloff} from-paper/80 via-paper/75 mix-blend-lighten ${tone === "dark" ? "" : "opacity-0"}`} />
      <header
        ref={bar}
        className={`fixed inset-x-0 top-0 z-50 flex h-[70px] items-center justify-between px-page transition-colors duration-300 ${tone === "light" ? "text-white" : "text-forest"}`}
      >
        <a href="#main" className="text-label sr-only rounded-[4px] bg-lime px-3 py-2 text-forest focus:not-sr-only focus:absolute focus:top-4 focus:px-3 focus:py-2">
          Skip to content
        </a>
        <a href="#main" aria-label="Skyline, back to top" className="py-3">
          <Wordmark className="h-5 w-auto" />
        </a>
        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <ul className="flex">
            {items.map((item) => (item.children ? <Dropdown key={item.label} item={item} tone={tone} /> : <TopLink key={item.label} item={item} />))}
          </ul>
        </nav>
        <MotionToggle className="mr-1 ml-auto md:mr-3" />
        <a href={talk.href} className="group text-label hidden items-center gap-3 py-3 md:flex">
          {talk.label}
          <ArrowChip className="size-6 bg-lime text-forest" />
        </a>
        <MobileMenu items={items} talk={talk} />
      </header>
    </>
  );
}

function TopLink({ item }: { item: NavItem }) {
  return (
    <li>
      <a href={item.href} className="text-label block px-4 py-4 transition-opacity hover:opacity-60">
        {item.label}
      </a>
    </li>
  );
}

function Dropdown({ item, tone }: { item: NavItem; tone: "light" | "dark" }) {
  const [open, setOpen] = useState(false);
  const hovering = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const id = `menu-${item.label.toLowerCase()}`;

  const onHover = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    hovering.current = event.type === "pointerenter";
    setOpen(hovering.current);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape" && open) {
      setOpen(false);
      button.current!.focus();
    }
    if (event.key === "ArrowDown" && event.target === button.current) {
      event.preventDefault();
      flushSync(() => setOpen(true));
      list.current!.querySelector("a")!.focus();
    }
  };

  return (
    <li
      className="relative"
      onPointerEnter={onHover}
      onPointerLeave={onHover}
      onKeyDown={onKeyDown}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && !hovering.current && setOpen(false)}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(hovering.current || !open)}
        className="text-label flex items-center gap-2 px-4 py-4 transition-opacity hover:opacity-60"
      >
        {item.label}
        <svg aria-hidden viewBox="0 0 10 6" className={`w-2 fill-none stroke-current stroke-[1.5] transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <path d="m1 1 4 4 4-4" />
        </svg>
      </button>
      <ul ref={list} id={id} hidden={!open} className="absolute top-full left-0 w-[220px] space-y-1">
        {item.children!.map((child, i) => (
          <li
            key={child.label}
            style={{ transitionDelay: `${i * 60}ms` }}
            className="transition-[opacity,translate] duration-300 ease-out starting:-translate-y-2 starting:opacity-0 motion-reduce:transition-none"
          >
            <a
              href={child.href}
              onClick={() => setOpen(false)}
              className={`text-label block rounded-[8px] px-4 py-4 backdrop-blur-[12px] transition-colors hover:bg-lime hover:text-forest ${tone === "light" ? "bg-white/16" : "bg-forest/10"}`}
            >
              {child.label}
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}
