"use client";

import { PixelLabel } from "@/components/ui/pixel-label";
import { useEffect, useState } from "react";
import { OPEN_COOKIE_SETTINGS, saveChoice, useConsent, type Choice } from "@/lib/consent";

type Props = { title: string; text: string; list: { label: string; items: { name: string; text: string }[] }; accept: string; decline: string };

/** Asks once about analytics cookies, in the corner, without blocking the page. Comes back from the footer's "Cookie settings". */
export function CookieNotice({ title, text, list, accept, decline }: Props) {
  const choice = useConsent();
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener(OPEN_COOKIE_SETTINGS, reopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS, reopen);
  }, []);

  if (choice !== null && !reopened) return null;

  const answer = (value: Choice) => {
    saveChoice(value);
    setReopened(false);
  };
  const button = "text-action h-11 grow rounded-[8px] px-4 transition-transform duration-150 ease-out active:scale-[0.97]";

  return (
    // Under the preloader (z-60), over the nav. `enter` waits for the preloader to lift.
    <section
      aria-labelledby="cookies-title"
      className={`${reopened ? "" : "enter [--enter:1400ms]"} fixed right-4 bottom-4 left-4 z-[55] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[16px] border border-white/15 bg-night/90 p-5 text-white shadow-2xl backdrop-blur-md sm:left-auto sm:w-[24rem]`}
    >
      <h2 id="cookies-title" className="text-label text-accent">
        {title}
      </h2>
      <p className="mt-3 text-[0.9375rem] leading-snug text-white/80">{text}</p>
      <details className="mt-3 text-[0.875rem] leading-snug text-white/80">
        <summary className="w-fit cursor-pointer py-1 underline underline-offset-4">{list.label}</summary>
        <ul className="mt-2 space-y-2">
          {list.items.map((item) => (
            <li key={item.name}>
              <span className="font-medium text-white">{item.name}:</span> {item.text}
            </li>
          ))}
        </ul>
      </details>
      {/* Same size and weight: saying no is as easy as saying yes. */}
      <div className="mt-4 flex gap-2">
        <button type="button" onClick={() => answer("granted")} className={`${button} bg-accent text-night`}>
          {accept}
        </button>
        <button type="button" onClick={() => answer("denied")} className={`${button} bg-white text-night`}>
          {decline}
        </button>
      </div>
    </section>
  );
}

export function CookieSettings({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS))} className="group/link py-2 uppercase">
      <PixelLabel>{label}</PixelLabel>
    </button>
  );
}
