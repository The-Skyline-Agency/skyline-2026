"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/ui/wordmark";
import type { Action, NavItem } from "@/content/types";
import { useMedia } from "@/lib/use-media";

const lock = (on: boolean) => {
  document.documentElement.style.overflow = on ? "hidden" : "";
};

/** Full-screen menu under 1000px. The native dialog keeps focus inside and gives it back on close. */
export function MobileMenu({ items, talk }: { items: NavItem[]; talk: Action }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const wide = useMedia("(min-width: 1000px)");

  // Rotating a tablet hides this menu. Left open, it would keep the page locked with no way to close it.
  useEffect(() => {
    if (!wide) return;
    dialog.current!.close();
    lock(false);
  }, [wide]);

  const open = () => {
    dialog.current!.showModal();
    lock(true);
  };
  const close = () => {
    dialog.current!.close();
    lock(false);
  };

  return (
    <div className="md:hidden">
      <button type="button" onClick={open} className="enter text-action h-10 rounded-[8px] bg-accent px-4 text-night [--enter:350ms] active:scale-[0.97]">
        Menu
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        data-lenis-prevent
        onClose={() => lock(false)}
        className="m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-y-auto bg-night px-page pb-6 text-white transition-[opacity,translate] duration-300 ease-out open:flex motion-reduce:transition-none starting:open:-translate-y-4 starting:open:opacity-0"
      >
        <div className="flex h-[70px] shrink-0 items-center justify-between">
          <Wordmark className="h-5 w-auto" />
          <button type="button" onClick={close} className="text-action h-10 rounded-[8px] bg-accent px-4 text-night active:scale-[0.97]">
            Close
          </button>
        </div>
        <nav aria-label="Menu" className="grow py-8">
          <ul className="space-y-8">
            {items.map((item) => (
              <li key={item.label}>
                {item.children && <p className="text-label mb-2 text-accent">{item.label}</p>}
                <ul>
                  {(item.children ?? [item]).map((link) => (
                    <li key={link.label}>
                      <a href={link.href} onClick={close} className="text-card block py-2">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>
        <Button action={talk} className="shrink-0 self-start" />
      </dialog>
    </div>
  );
}
