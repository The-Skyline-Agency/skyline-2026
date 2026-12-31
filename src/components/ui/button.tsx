import type { Action } from "@/content/types";
import { ArrowChip } from "./arrow-chip";

const variants = {
  solid: "bg-accent text-night",
  /** On light grounds. */
  dark: "bg-night text-white",
  /** On dark grounds. */
  outline: "border border-white/25 bg-night/40 text-white",
};

type Props = { action: Action; variant?: keyof typeof variants; className?: string; /** Seconds the page takes to fly to the action's anchor (smooth-scroll.tsx). */ flight?: number };

export function Button({ action, variant = "solid", className = "", flight }: Props) {
  return (
    <a
      href={action.href}
      data-flight={flight}
      {...(action.lead && { "data-lead": "", "aria-haspopup": "dialog" })}
      {...(action.href.startsWith("http") && { target: "_blank", rel: "noopener" })}
      className={`group text-action inline-flex h-11 items-center gap-4 rounded-[8px] pr-2.5 pl-4 transition-transform duration-150 ease-out active:scale-[0.97] ${variants[variant]} ${className}`}
    >
      {action.label}
      <ArrowChip className={variant === "solid" ? "size-6 bg-night text-accent" : "size-6 bg-accent text-night"} />
    </a>
  );
}
