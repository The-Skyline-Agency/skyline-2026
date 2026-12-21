/** Two asteroids in front of the station. They hover; the film sends each `data-stone` out past the edge it is near, growing and turning. */
const stones = [
  { src: "/media/asteroid-1.webp", place: "top-[27%] left-[84%] w-[12vw] md:top-[13%] md:left-[84%] md:w-[7vw]", out: [45, -55], grow: 3.4, spin: -40, enter: 250, idle: { "--turn": "-12deg", "--size": 0.92, "--rise": "-2.4vh", animationDuration: "7s" } },
  { src: "/media/asteroid-2.webp", place: "top-[78%] left-[8%] w-[13vw] md:top-[82%] md:left-[38%] md:w-[5vw]", out: [-35, 70], grow: 3, spin: 55, enter: 550, idle: { "--turn": "14deg", "--size": 0.95, "--rise": "-2.8vh", animationDuration: "6s", animationDelay: "-1.5s" } },
];

export function LooseStones({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      {stones.map(({ src, place, out, grow, spin, idle, enter }) => (
        <div key={src} data-stone data-x={out[0]} data-y={out[1]} data-grow={grow} data-spin={spin} className={`absolute ${place}`}>
          {/* Its entrance: from a third of the way out, turned back a little, after the station starts to show. */}
          <div className="drift-in" style={{ "--from-x": `${out[0] * 0.35}vw`, "--from-y": `${out[1] * 0.35}vh`, "--from-turn": `${-spin * 0.4}deg`, "--enter": `${enter}ms` } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script */}
            <img src={src} alt="" style={idle as React.CSSProperties} className="w-full [animation-iteration-count:infinite] [animation-name:idle] [animation-timing-function:ease-in-out]" />
          </div>
        </div>
      ))}
    </div>
  );
}
