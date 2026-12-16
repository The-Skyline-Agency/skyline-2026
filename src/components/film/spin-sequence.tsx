export const SPIN_FRAMES = 5;

/**
 * Review only: the shatter stills, centred over the forest ground. The film crossfades them and
 * turns them face-on (--spin) as the page scrolls. Black in the stills drops out through screen blending. The small number names
 * the frame on screen, so a bad one can be called out by number.
 */
export function SpinSequence({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden data-spin className={`pointer-events-none mix-blend-screen ${className}`}>
      {Array.from({ length: SPIN_FRAMES }, (_, i) => (
        <div
          key={i}
          data-spin-frame
          className={`absolute inset-0 ${i ? "opacity-0" : ""}`}
        >
          <img
            src={`/film/shatter/shatter-${i + 1}.jpg`}
            alt=""
            className="absolute top-1/2 left-1/2 aspect-square w-[min(80svh,92vw)] max-w-none -translate-x-1/2 -translate-y-[48%] rotate-(--spin)"
          />
          <span className="text-label absolute top-[4.5rem] left-1/2 -translate-x-1/2 text-white/70">
            {i + 1} / {SPIN_FRAMES}
          </span>
        </div>
      ))}
    </div>
  );
}
