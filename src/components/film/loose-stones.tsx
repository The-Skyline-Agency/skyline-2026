/** Three small stones in front of the main one. The film sends each `data-stone` out past the edge it is near. */
const stones = [
  { src: "/media/stone-1.webp", place: "top-[27%] left-[84%] w-[12vw] md:top-[13%] md:left-[84%] md:w-[7vw]", out: [45, -55], grow: 2.6, idle: { "--turn": "-11deg", "--size": 0.9, animationDuration: "8s" } },
  { src: "/media/stone-2.webp", place: "top-[70%] left-[78%] w-[22vw] md:left-[86%] md:w-[11vw]", out: [55, 60], grow: 3, idle: { "--turn": "7deg", "--size": 1.08, animationDuration: "10s" } },
  { src: "/media/stone-3.webp", place: "top-[78%] left-[8%] w-[13vw] md:top-[82%] md:left-[38%] md:w-[5vw]", out: [-35, 70], grow: 2.2, idle: { "--turn": "9deg", "--size": 0.94, animationDuration: "9s" } },
];

export function LooseStones({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden className={className}>
      {stones.map(({ src, place, out, grow, idle }) => (
        <div key={src} data-stone data-x={out[0]} data-y={out[1]} data-grow={grow} className={`absolute ${place}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed by our own script */}
          <img src={src} alt="" style={idle as React.CSSProperties} className="w-full [animation-direction:alternate] [animation-iteration-count:infinite] [animation-name:idle] [animation-timing-function:ease-in-out]" />
        </div>
      ))}
    </div>
  );
}
