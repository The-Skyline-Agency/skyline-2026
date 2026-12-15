const tones = { lime: "bg-lime text-forest", outline: "border border-current" };

export function Tag({ children, tone = "lime", className = "" }: { children: React.ReactNode; tone?: keyof typeof tones; className?: string }) {
  return <p className={`text-label inline-flex items-center rounded-[4px] px-2 py-1.5 ${tones[tone]} ${className}`}>{children}</p>;
}
