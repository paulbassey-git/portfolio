// The peeking kid beside "scroll down" (from Paul's sketch): a head with an afro
// that pops up over a ledge now and then, glances left and right and ducks
// again. While the slider moves, ProjectSlider sets data-watching and --look
// on the root, so the head stays up and the eyes follow the projects.
// Motion lives in globals.css (.peek…).

const LEDGE = 42;

// Afro: a big rounded cloud of hair around and above the face. Its outline
// is a ring of small bumps (each a short outward arc), built once.
const AFRO_C = [60, 34] as const;
const AFRO_R = [17.5, 14.5] as const;
const AFRO = (() => {
  const n = 22;
  const pt = (a: number, k = 1) =>
    [
      AFRO_C[0] + AFRO_R[0] * k * Math.cos(a),
      AFRO_C[1] + AFRO_R[1] * k * Math.sin(a),
    ].map((v) => v.toFixed(2));
  let d = `M${pt(0).join(" ")}`;
  for (let i = 0; i < n; i++) {
    const a0 = (2 * Math.PI * i) / n;
    const a1 = (2 * Math.PI * (i + 1)) / n;
    const [cx, cy] = pt((a0 + a1) / 2, 1.13);
    const [x, y] = pt(a1);
    d += `Q${cx} ${cy} ${x} ${y}`;
  }
  return d + "Z";
})();
// Hair texture: small light specks scattered through the afro in staggered rows,
// kept inside its outline (the face covers the ones behind it).
const AFRO_DOTS: [number, number][] = [];
for (
  let y = AFRO_C[1] - AFRO_R[1] + 4;
  y < AFRO_C[1] + AFRO_R[1] - 2;
  y += 3.6
) {
  const row = Math.round((y - AFRO_C[1]) / 3.6);
  for (
    let x = AFRO_C[0] - AFRO_R[0] + 3 + (row % 2 ? 1.9 : 0);
    x < AFRO_C[0] + AFRO_R[0] - 2;
    x += 3.8
  ) {
    const dx = (x - AFRO_C[0]) / (AFRO_R[0] - 3);
    const dy = (y - AFRO_C[1]) / (AFRO_R[1] - 3);
    if (dx * dx + dy * dy < 1) AFRO_DOTS.push([x, y]);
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
        y={LEDGE - 4.5}
        width={3.4}
        height={5.5}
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
          {/* afro, behind the face */}
          <path d={AFRO} {...LINE} fill="currentColor" />
          <g fill={PAPER} opacity={0.55}>
            {AFRO_DOTS.map(([cx, cy], i) => (
              <circle key={i} cx={cx.toFixed(2)} cy={cy.toFixed(2)} r={0.7} />
            ))}
          </g>
          {/* ears */}
          <path d="M47.5 42c-4 0-5-7-.6-7.5" {...LINE} fill={PAPER} />
          <path d="M72.5 42c4 0 5-7 .6-7.5" {...LINE} fill={PAPER} />
          {/* face */}
          <ellipse cx="60" cy="45" rx="13" ry="13" {...LINE} fill={PAPER} />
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
