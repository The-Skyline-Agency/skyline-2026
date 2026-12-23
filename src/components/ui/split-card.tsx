type Props = {
  title: string;
  label: string;
  figure: string;
  /** Shares in percent, in order; each bar is as wide as its share, never narrower than its name. */
  parts: { name: string; share: number }[];
  className?: string;
};

/** Glass card: a headline figure, then one bar split to scale, the biggest share lit. */
export function SplitCard({ title, label, figure, parts, className = "" }: Props) {
  const top = Math.max(...parts.map(({ share }) => share));
  return (
    <figure className={`glass rounded-[20px] p-5 text-white md:p-6 ${className}`}>
      <figcaption>
        <span className="block text-[1.125rem] leading-none font-medium tracking-[-0.03em] md:text-[1.375rem]">{title}</span>
        <span className="text-label mt-2 block text-white/60">{label}</span>
      </figcaption>
      <p className="mt-5 text-[3rem] leading-[0.8] font-medium tracking-[-0.05em]">{figure}</p>
      <ol className="mt-8 flex gap-1.5">
        {parts.map(({ name, share }) => (
          <li key={name} style={{ flexGrow: share }} className="basis-0">
            <span aria-hidden className={`block h-2 rounded-[2px] ${share === top ? "bg-accent shadow-[0_0_12px_#c3f26b]" : "bg-accent/35"}`} />
            <span className="text-label mt-2 block text-[0.6875rem] text-white/60">{name}</span>
            <span className="text-label block text-[0.6875rem]">{share}%</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}
