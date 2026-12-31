"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowChip } from "@/components/ui/arrow-chip";
import { LoopVideo } from "@/components/ui/loop-video";
import { Tag } from "@/components/ui/tag";

export type LeadLook = {
  tag: string;
  title: string;
  text: string;
  picture: string;
  /** Loops over the picture, which is then its first frame. */
  video?: string;
  /** Choices for "what do you need". Leave out for a shorter form. */
  services?: string[];
  message: string;
  submit: string;
};
type Props = {
  /** `talk` opens from every link marked `data-lead`, `exit` when the mouse leaves for the browser's bar. */
  looks: { talk: LeadLook; exit: LeadLook };
  marketing: string;
  sent: { title: string; text: string; close: string };
};

const SEEN = "skyline-lead-seen";
const field = "mt-1.5 block w-full rounded-[8px] border border-night/25 bg-white px-3.5 py-2.5 text-[1rem] leading-snug text-night placeholder:text-night/55";
const label = "block text-[0.9375rem] leading-tight font-medium";

/** The contact form in a popup. One component, worded by its look. Without JavaScript the links stay plain email links. */
export function LeadPopup({ looks, marketing, sent }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const seen = useRef(false);
  const [name, setName] = useState<keyof typeof looks>("talk");
  const [isSent, setIsSent] = useState(false);
  const look = looks[name];

  useEffect(() => {
    const open = (next: keyof typeof looks) => {
      seen.current = true;
      try {
        sessionStorage.setItem(SEEN, "1");
      } catch {}
      document.querySelectorAll("dialog").forEach((other) => other.close()); // the phone menu
      flushSync(() => setName(next));
      dialog.current!.showModal();
      if (matchMedia("(pointer: fine)").matches) dialog.current!.querySelector("input")?.focus(); // on touch it would bring the keyboard up over the form
    };
    const onClick = (event: MouseEvent) => {
      if (!(event.target as Element).closest("a[data-lead]") || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      open("talk");
    };
    // Once a visit, and only to someone who has read past the first screen and has not opened the form.
    const onLeave = (event: MouseEvent) => {
      if (event.relatedTarget || event.clientY > 0 || scrollY < innerHeight || seen.current || document.querySelector("dialog[open]")) return;
      try {
        if (sessionStorage.getItem(SEEN)) return;
      } catch {}
      open("exit");
    };
    document.addEventListener("click", onClick);
    document.addEventListener("mouseout", onLeave);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("mouseout", onLeave);
    };
  }, []);

  const close = () => dialog.current!.close();

  return (
    <dialog
      ref={dialog}
      aria-labelledby="lead-title"
      data-lenis-prevent
      onClick={(event) => event.target === event.currentTarget && close()} // the backdrop
      onClose={() => setIsSent(false)}
      className="m-auto max-h-dvh w-full max-w-[62rem] overflow-y-auto overscroll-contain bg-paper text-night transition-[opacity,translate] duration-300 ease-out backdrop:bg-night/75 backdrop:backdrop-blur-sm max-md:h-dvh max-md:max-w-none md:max-h-[calc(100dvh-3rem)] md:rounded-[20px] motion-reduce:transition-none starting:open:translate-y-6 starting:open:opacity-0"
    >
      <div className="relative grid md:grid-cols-[0.85fr_1fr]">
        <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden bg-night p-5 pr-20 text-white md:gap-16 md:p-8">
          {look.video ? (
            <LoopVideo src={look.video} poster={look.picture} className="absolute inset-0 hidden md:block" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script
            <img src={look.picture} alt="" loading="lazy" className="absolute inset-0 hidden size-full object-cover md:block" />
          )}
          <div aria-hidden className="absolute inset-0 hidden bg-[linear-gradient(to_bottom,rgb(13_14_19/0.5),transparent_35%,rgb(13_14_19/0.92)_75%)] md:block" />
          <Tag className="relative">{look.tag}</Tag>
          <div className="relative">
            <h2 id="lead-title" className="text-card">
              {look.title}
            </h2>
            <p className="mt-4 max-w-[36ch] leading-snug text-white/85">{look.text}</p>
          </div>
        </div>

        {isSent ? (
          <div className="flex min-h-[24rem] flex-col items-start justify-center p-5 md:min-h-[34rem] md:p-8">
            <h3 ref={done} tabIndex={-1} className="text-card outline-none">
              {sent.title}
            </h3>
            <p className="mt-4 max-w-[36ch] leading-snug">{sent.text}</p>
            <button type="button" onClick={close} className="text-action mt-8 h-11 rounded-[8px] bg-night px-4 text-white active:scale-[0.97]">
              {sent.close}
            </button>
          </div>
        ) : (
          <form
            key={name}
            // shortcut: nothing is sent or stored yet, connect Klaviyo and reCAPTCHA here before launch
            onSubmit={(event) => {
              event.preventDefault();
              flushSync(() => setIsSent(true));
              done.current!.focus();
            }}
            className="space-y-5 p-5 pb-8 md:p-8"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={label}>
                Name
                <input name="name" required autoComplete="name" className={field} />
              </label>
              <label className={label}>
                Email
                <input name="email" type="email" required autoComplete="email" className={field} />
              </label>
            </div>
            {look.services && (
              <>
                <label className={label}>
                  Company or website <span className="font-normal text-night/65">(optional)</span>
                  <input name="company" autoComplete="organization" className={field} />
                </label>
                <fieldset>
                  <legend className={label}>What do you need?</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {look.services.map((service) => (
                      <label
                        key={service}
                        className="flex h-10 cursor-pointer items-center rounded-[8px] border border-night/25 bg-white px-3.5 text-[0.9375rem] transition-colors has-checked:border-night has-checked:bg-night has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-3"
                      >
                        <input type="checkbox" name="services" value={service} className="sr-only" />
                        {service}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            )}
            <label className={label}>
              {look.message}
              <textarea name="message" required rows={4} className={`${field} resize-y`} />
            </label>
            <label className="flex cursor-pointer items-start gap-3 text-[0.875rem] leading-snug">
              <input type="checkbox" name="marketing" className="mt-px size-5 shrink-0 accent-night" />
              {marketing}
            </label>
            <button type="submit" className="group text-action inline-flex h-11 items-center gap-4 rounded-[8px] bg-accent pr-2.5 pl-4 transition-transform duration-150 ease-out active:scale-[0.97]">
              {look.submit}
              <ArrowChip />
            </button>
          </form>
        )}
        {/* Last in the page order, so the form comes first. Sits on the dark panel on phones and over the form on wide screens. */}
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute top-3 right-3 grid size-11 place-items-center rounded-full text-white transition-colors hover:bg-white/15 md:text-night md:hover:bg-night/10"
        >
          <svg aria-hidden viewBox="0 0 12 12" className="size-3.5 fill-none stroke-current stroke-[1.5]">
            <path d="m1 1 10 10M11 1 1 11" />
          </svg>
        </button>
      </div>
    </dialog>
  );
}
