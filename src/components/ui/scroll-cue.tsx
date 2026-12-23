import type { Action } from "@/content/types";

/** A mouse whose wheel keeps rolling down: says "scroll", and a click flies to the action's anchor in `flight` seconds. The action's label is only read aloud. */
export function ScrollCue({ action, flight, className = "" }: { action: Action; flight: number; className?: string }) {
  return (
    <a href={action.href} data-flight={flight} aria-label={action.label} className={`group -mx-[13px] grid size-11 place-items-center transition-transform duration-150 ease-out active:scale-[0.97] ${className}`}>
      <span aria-hidden className="flex h-7 w-[18px] justify-center rounded-full border-[1.5px] border-white/60 bg-night/40 pt-1 transition-colors duration-200 ease-out [@media(hover:hover)]:group-hover:border-white">
        <span className="scroll-wheel h-1.5 w-0.5 rounded-full bg-accent" />
      </span>
    </a>
  );
}
