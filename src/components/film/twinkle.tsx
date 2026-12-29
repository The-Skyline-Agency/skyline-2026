import type { FrameSet } from "@/lib/film";

/** Where a few of the still's own stars are, in its pixels. Redo these if the still changes. */
const STILLS: Record<FrameSet, { size: [number, number]; stars: [number, number][] }> = {
  desktop: {
    size: [2705, 1517],
    // prettier-ignore
    stars: [[1623, 11], [2583, 299], [2398, 335], [340, 907], [1895, 294], [342, 353], [424, 769], [87, 609], [1074, 378], [142, 835], [867, 392], [1264, 58], [503, 159], [1613, 148], [461, 1032], [2146, 298], [2283, 251], [611, 1237], [1750, 334], [456, 1165], [815, 74], [222, 387], [580, 935], [775, 506], [1054, 1106], [2678, 553], [63, 1228], [37, 156], [1570, 453], [475, 656], [320, 1172], [1051, 256], [1554, 309], [1327, 187], [2525, 420], [775, 958], [579, 406], [769, 295], [1431, 14], [294, 670], [1745, 134], [740, 648], [882, 184], [2666, 429]],
  },
  phone: {
    size: [857, 1517],
    // prettier-ignore
    stars: [[765, 35], [340, 58], [507, 14], [826, 334], [140, 81], [165, 390], [59, 1021], [260, 369], [130, 1106], [323, 735], [134, 986], [670, 159], [821, 134], [779, 261], [646, 453], [161, 183]],
  },
};

/** An even scatter from 0 to 1 that is the same on every visit. */
const scatter = (i: number, step: number) => (i * step) % 1;

/** Lights a few of the still's stars, faintly and one by one: each keeps its own pace, strength and moment, and rests most of the time. */
export function Twinkle({ set }: { set: FrameSet }) {
  const { size, stars } = STILLS[set];
  return (
    <svg aria-hidden viewBox={`0 0 ${size.join(" ")}`} preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 size-full">
      <radialGradient id="star-glow">
        <stop stopColor="#fff" />
        <stop offset=".3" stopColor="#e6ecff" stopOpacity=".7" />
        <stop offset="1" stopColor="#cfdcff" stopOpacity="0" />
      </radialGradient>
      {stars.map(([x, y], i) => {
        const seconds = 9 + scatter(i, 0.4142) * 14;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={4 + scatter(i, 0.7321) * 3}
            fill="url(#star-glow)"
            className="twinkle"
            style={{ "--peak": 0.3 + scatter(i, 0.2361) * 0.4, animationDuration: `${seconds}s`, animationDelay: `${-seconds * scatter(i, 0.618)}s` } as React.CSSProperties}
          />
        );
      })}
    </svg>
  );
}
