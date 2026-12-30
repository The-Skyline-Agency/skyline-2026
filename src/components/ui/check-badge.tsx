/** Accent seal with a tick: marks a card or a line as checked. */
export function CheckBadge({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden data-check className={`size-6 shrink-0 ${className}`}>
      <path
        d="M12 1.5l2.4 1.8 3-.2 1 2.8 2.6 1.5-.6 2.9 1.1 2.7-2.1 2.1-.2 3-2.9.6L14.6 21.6 12 20.3l-2.6 1.3-1.7-2.5-2.9-.6-.2-3L2.5 13.4l1.1-2.7-.6-2.9 2.6-1.5 1-2.8 3 .2z"
        className="fill-accent"
      />
      <path d="M7.8 12.3l2.8 2.8 5.6-5.6" className="fill-none stroke-night stroke-[2.2]" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
