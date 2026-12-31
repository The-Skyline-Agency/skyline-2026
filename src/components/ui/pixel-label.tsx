/**
 * A text link's label: pointed at, it steps aside for a pixel of the accent. The link itself needs `group/link` and stays put,
 * so its edge never slips from under the pointer. In quickly, out quicker. Reduced motion only gets the colours.
 */
export function PixelLabel({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative block transition-[translate,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/link:text-accent group-hover/link:duration-250 motion-safe:group-hover/link:translate-x-3.5">
      <span
        aria-hidden
        className="absolute top-[calc(0.5lh-0.21875rem)] -left-3.5 size-[7px] scale-50 bg-accent opacity-0 transition-[scale,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/link:scale-100 group-hover/link:opacity-100 group-hover/link:duration-250"
      />
      {children}
    </span>
  );
}
