// The peeking kid beside "scroll down" (from Paul's sketch): a curly head
// that pops up over a ledge now and then, glances left and right and ducks
// again. While the slider moves, ProjectSlider sets data-watching and --look
// on the root, so the head stays up and the eyes follow the projects.
// Motion lives in globals.css (.peek…).

const LEDGE = 42;

// Curls: rings of small circles making a dome above the face, built once.
const CURLS: [number, number][] = [];
for (const [r, count] of [
  [16, 13],
  [12, 10],
  [8, 7],
  [4, 3],
] as const) {
  for (let k = 0; k < count; k++) {
    const a = Math.PI + 0.12 + ((Math.PI - 0.24) * k) / (count - 1);
    CURLS.push([60 + r * Math.cos(a), 29 + r * 0.9 * Math.sin(a)]);
  }
}

const LINE = {
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const PAPER = "var(--color-paper)";

function Hand({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g
      {...LINE}
      fill={PAPER}
      transform={flip ? `translate(${2 * x} 0) scale(-1 1)` : undefined}
    >
      {/* thumb up against the ledge */}
      <rect
        x={x - 6.2}
        y={LEDGE - 4.5} width={3.4} height={5.5}
        rx={1.7}
        transform={`rotate(-12 ${x - 4.5} ${LEDGE})`}
      />
      {/* fingers curled over it */}
      {[0, 1, 2, 3].map((f) => (
        <rect
          key={f}
          x={x - 3 + f * 2.8}
          y={LEDGE - 3}
          width={3}
          height={7.5 - Math.abs(f - 1.5) * 1.1}
          rx={1.5}
        />
      ))}
    </g>
  );
}

export function Peeker({ ref }: { ref?: React.Ref<SVGSVGElement> }) {
  return (
    <svg
      ref={ref}
      viewBox="0 0 120 50"
      width="110"
      height="46"
      aria-hidden="true"
      className="peek translate-y-[1.5px] overflow-visible"
    >
      <defs>
        <clipPath id="peek-ledge">
          <rect x="-10" y="-30" width="140" height={30 + LEDGE} />
        </clipPath>
      </defs>
      <g clipPath="url(#peek-ledge)">
        <g className="peek-head">
          {/* ears */}
          <path d="M47.5 42c-4 0-5-7-.6-7.5" {...LINE} fill={PAPER} />
          <path d="M72.5 42c4 0 5-7 .6-7.5" {...LINE} fill={PAPER} />
          {/* face */}
          <ellipse cx="60" cy="45" rx="13" ry="13" {...LINE} fill={PAPER} />
          {/* curls */}
          {CURLS.map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={2.4}
              {...LINE}
              strokeWidth={1.15}
              fill={PAPER}
            />
          ))}
          {/* brows */}
          <path
            d="M52 35.2q2.8-1.4 5.6 0M62.4 35.2q2.8-1.4 5.6 0"
            {...LINE}
            strokeWidth={1.15}
            fill="none"
          />
          {/* eyes */}
          <path
            d="M51.8 38.6q3-2.9 6 0q-3 1.9-6 0zM62.2 38.6q3-2.9 6 0q-3 1.9-6 0z"
            {...LINE}
            strokeWidth={1.15}
            fill={PAPER}
          />
          <g className="peek-eyes" fill="currentColor">
            <circle cx="54.8" cy="38.3" r="1.3" />
            <circle cx="65.2" cy="38.3" r="1.3" />
          </g>
        </g>
      </g>
      {/* the ledge */}
      <path d={`M0 ${LEDGE + 0.5}H120`} {...LINE} fill="none" />
      <Hand x={40} />
      <Hand x={80} flip />
    </svg>
  );
}
