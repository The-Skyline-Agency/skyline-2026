/** Diagonal arrow in a small square. On hover of the parent `group` it leaves and comes back in. */
export function ArrowChip({ className = "size-6 bg-night text-accent" }: { className?: string }) {
  return (
    <span aria-hidden className={`relative grid shrink-0 place-items-center overflow-hidden rounded-[4px] ${className}`}>
      {["group-hover:translate-x-[260%] group-hover:-translate-y-[260%]", "-translate-x-[260%] translate-y-[260%] group-hover:translate-0"].map((move) => (
        <svg
          key={move}
          viewBox="0 0 10 10"
          className={`col-start-1 row-start-1 size-[42%] fill-none stroke-current stroke-[1.4] transition-transform duration-300 ease-panel ${move}`}
        >
          <path d="M1 9 9 1M2.5 1H9v6.5" />
        </svg>
      ))}
    </span>
  );
}
