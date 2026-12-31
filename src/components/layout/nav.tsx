"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/wordmark";
import type { Action, NavItem } from "@/content/types";
import { MobileMenu } from "./mobile-menu";

type Props = { items: NavItem[]; talk: Action; /** Where the logo goes: the top of the homepage, from wherever this is. */ home?: string };

const layer = "fixed top-0 z-50 flex h-[70px] items-center px-page transition-[translate] duration-300 ease-out group-focus-within/bar:translate-y-0 motion-reduce:translate-y-0";

/**
 * Fixed bar with no ground of its own. The logo and links blend with whatever is under them, white over dark and dark over light.
 * The lime buttons sit in a second layer, because blending would turn them purple. Both slide away while the page scrolls down and back on the way up.
 */
export function Nav({ items, talk, home = "#main" }: Props) {
  const [away, setAway] = useState(false);

  useEffect(() => {
    let last = scrollY;
    const read = () => {
      setAway(scrollY > last && scrollY > 10);
      last = scrollY;
    };
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);

  const slide = away ? "-translate-y-[74px]" : "";

  return (
    <div className="group/bar">
      <a href="#main" className="text-label sr-only z-[51] rounded-[4px] bg-accent text-night focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:px-3 focus:py-2">
        Skip to content
      </a>
      <header className={`${layer} inset-x-0 text-white mix-blend-difference ${slide}`}>
        <a href={home} aria-label={home === "#main" ? "Skyline, back to top" : "Skyline, home"} className="enter py-3 [--enter:150ms]">
          <Wordmark className="h-5 w-auto" />
        </a>
        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 md:block">
          <ul className="enter flex [--enter:250ms]">
            {items.map((item) => (item.children ? <Dropdown key={item.label} item={item} away={away} /> : <TopLink key={item.label} item={item} />))}
          </ul>
        </nav>
      </header>
      <div className={`${layer} right-0 ${slide}`}>
        <div className="enter hidden [--enter:350ms] md:block">
          <Button action={talk} />
        </div>
        <MobileMenu items={items} talk={talk} />
      </div>
    </div>
  );
}

function TopLink({ item }: { item: NavItem }) {
  return (
    <li>
      <a href={item.href} className="text-action block px-4 py-4 transition-opacity hover:opacity-60">
        {item.label}
      </a>
    </li>
  );
}

/** The panel is a popover: the top layer keeps it out of the bar's blending, so its lime and its blur stay true. */
function Dropdown({ item, away }: { item: NavItem; away: boolean }) {
  const [open, setOpen] = useState(false);
  const hovering = useRef(false);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  if (away && open) setOpen(false);

  useLayoutEffect(() => {
    if (!open) return;
    const panel = list.current!;
    panel.style.left = `${button.current!.getBoundingClientRect().left}px`;
    panel.showPopover();
    return () => panel.hidePopover();
  }, [open]);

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
        className="text-action flex items-center gap-2 px-4 py-4 transition-opacity hover:opacity-60"
      >
        {item.label}
        <svg aria-hidden viewBox="0 0 10 6" className={`w-2 fill-none stroke-current stroke-[1.5] transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <path d="m1 1 4 4 4-4" />
        </svg>
      </button>
      <ul ref={list} id={id} popover="manual" className="inset-auto top-[60px] w-[220px] space-y-1 overflow-visible bg-transparent text-white">
        {item.children!.map((child, i) => (
          <li
            key={child.label}
            style={{ transitionDelay: `${i * 60}ms` }}
            className="transition-[opacity,translate] duration-300 ease-out starting:-translate-y-2 starting:opacity-0 motion-reduce:transition-none"
          >
            <a
              href={child.href}
              onClick={() => setOpen(false)}
              className="text-action block rounded-[8px] bg-[#2c2e38]/85 px-4 py-4 backdrop-blur-[12px] transition-colors hover:bg-accent hover:text-night"
            >
              {child.label}
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}
