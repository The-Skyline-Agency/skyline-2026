export const SPIN_FRAMES = 10;

/**
 * Review only: the flower stills, centred over the forest ground. Frame 1 is the flower seen at an
 * angle; frame 2 is the same flower from straight above, which arrives leaned back (--turn) and
 * swings flat to face the screen. The rest shatter and burn. The film crossfades them, spins them
 * (--spin) and grows them (--grow) as the page scrolls. Black in the stills drops out through
 * screen blending.
 */
export function SpinSequence({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden data-spin className={`pointer-events-none mix-blend-screen ${className}`}>
      {Array.from({ length: SPIN_FRAMES }, (_, i) => (
        <div key={i} data-spin-frame className={`absolute inset-0 ${i ? "opacity-0" : ""}`}>
          <img
            src={`/film/shatter/shatter-${i + 1}.jpg`}
            alt=""
            className={`absolute top-1/2 left-1/2 aspect-square w-[min(80svh,92vw)] max-w-none -translate-x-1/2 -translate-y-[48%] rotate-(--spin) scale-(--grow) ${i === 1 ? "[transform:perspective(1400px)_rotateX(var(--turn,0deg))]" : ""}`}
          />
        </div>
      ))}
    </div>
  );
}
