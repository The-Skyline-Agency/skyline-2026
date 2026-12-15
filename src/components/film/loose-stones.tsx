/** Three small pieces in front of the main one. They hover; the film sends each `data-stone` out past the edge it is near, growing and turning. */
const stones = [
  { src: "/media/stone-1.webp", place: "top-[27%] left-[84%] w-[12vw] md:top-[13%] md:left-[84%] md:w-[7vw]", out: [45, -55], grow: 3.4, spin: -40, idle: { "--turn": "-12deg", "--size": 0.92, "--rise": "-2.4vh", animationDuration: "7s" } },
  { src: "/media/stone-2.webp", place: "top-[70%] left-[78%] w-[22vw] md:left-[86%] md:w-[11vw]", out: [55, 60], grow: 3.8, spin: 30, idle: { "--turn": "9deg", "--size": 1.07, "--rise": "-1.8vh", animationDuration: "9s", animationDelay: "-3s" } },
  { src: "/media/stone-3.webp", place: "top-[78%] left-[8%] w-[13vw] md:top-[82%] md:left-[38%] md:w-[5vw]", out: [-35, 70], grow: 3, spin: 55, idle: { "--turn": "14deg", "--size": 0.95, "--rise": "-2.8vh", animationDuration: "6s", animationDelay: "-1.5s" } },
];

export function LooseStones({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      {stones.map(({ src, place, out, grow, spin, idle }) => (
        <div key={src} data-stone data-x={out[0]} data-y={out[1]} data-grow={grow} data-spin={spin} className={`absolute ${place}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script */}
          <img src={src} alt="" style={idle as React.CSSProperties} className="w-full [animation-iteration-count:infinite] [animation-name:idle] [animation-timing-function:ease-in-out]" />
        </div>
      ))}
    </div>
  );
}
