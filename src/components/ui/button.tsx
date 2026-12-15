import type { Action } from "@/content/types";
import { ArrowChip } from "./arrow-chip";

const variants = {
  lime: "bg-lime text-forest",
  /** On dark grounds. */
  outline: "border border-white/25 text-white",
};

type Props = { action: Action; variant?: keyof typeof variants; className?: string };

export function Button({ action, variant = "lime", className = "" }: Props) {
  return (
    <a
      href={action.href}
      className={`group text-label inline-flex h-11 items-center gap-4 rounded-[8px] pr-2.5 pl-4 transition-transform duration-150 ease-out active:scale-[0.97] ${variants[variant]} ${className}`}
    >
      {action.label}
      <ArrowChip className={variant === "lime" ? "size-6 bg-forest text-lime" : "size-6 bg-lime text-forest"} />
    </a>
  );
}
