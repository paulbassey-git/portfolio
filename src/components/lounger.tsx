"use client";

import { useEffect, useRef } from "react";

// Beside the handwritten "scroll down": a figure (Paul's drawing) sits on the
// line with his back against the "s", scrolling his phone. Every few seconds a
// butterfly (Paul's doodle) flutters in from the left and lands on his knee.
// He looks up at it. It takes off over his head, out to the right and down
// towards the Experience section, fading out, and his head follows it the
// whole way before going back to the phone.
//
// The drawings are masks filled with currentColor, so they follow the link's
// colour on hover: public/lounger-body.png and lounger-head.png (both the
// full 324×211 drawing, the head on its own so it can turn at the neck) and
// public/butterfly.png. The motion is worked out frame by frame below.

type Pt = [number, number];

const W = 110; // the line's length, as before
const H = 46;
const LINE_Y = H - 4; // top of the line, from the top of the box
const IMG_W = 324;
const IMG_H = 211;
const SEAT_Y = 196.5; // lowest point of his seat, in the drawing's pixels
const FIGURE_H = 32;
const S = FIGURE_H / IMG_H;
const FIGURE_W = IMG_W * S;
const FIGURE_X = W - FIGURE_W;
// He sits right on the line; his shoes come a little in front of it.
const FIGURE_Y = LINE_Y - SEAT_Y * S;
// A point on the drawing (in its own pixels), placed in the box.
const at = (x: number, y: number): Pt => [FIGURE_X + x * S, FIGURE_Y + y * S];
const KNEE = at(112, 27);
const EYE = at(245, 52);
const HEAD_TOP = at(262, 0);

// The butterfly: positions are where its feet are (low, a little right of
// centre in the doodle).
const BW = 12;
const BH = Math.round((BW * 165) / 139);
const FEET: Pt = [BW * 0.6, BH * 0.95];

// In from the left in loose, uneven swoops, to a hover just over the knee.
const IN: Pt[] = [
  [-60, 2],
  [-40, -10],
  [-22, 6],
  [-2, -8],
  [20, 4],
  [38, -10],
  [54, -2],
  [KNEE[0] - 4, KNEE[1] - 12],
  [KNEE[0], KNEE[1] - 6],
];
// Off the knee: up over his head, out to the right past the "s", then down
// towards the Experience section.
const OUT: Pt[] = [
  KNEE,
  [KNEE[0] + 2, KNEE[1] - 12],
  [HEAD_TOP[0] - 14, HEAD_TOP[1] - 16],
  [HEAD_TOP[0] + 2, HEAD_TOP[1] - 22],
  [W + 10, HEAD_TOP[1] - 12],
  [W + 22, LINE_Y + 6],
  [W + 14, LINE_Y + 46],
  [W + 26, LINE_Y + 90],
  [W + 16, LINE_Y + 130],
];

// At the end of a case study he is drawn bigger and sits near the page's right
// edge, so the butterfly leaves closer in and doesn't fly as far down.
const OUT_ENDING: Pt[] = [
  ...OUT.slice(0, 3),
  [HEAD_TOP[0], HEAD_TOP[1] - 17],
  [W + 2, HEAD_TOP[1] - 8],
  [W + 5, LINE_Y - 8],
  [W + 1, LINE_Y + 14],
  [W + 5, LINE_Y + 36],
  [W + 1, LINE_Y + 56],
];

// Catmull-Rom through the points, t in 0…1.
function along(pts: Pt[], t: number): Pt {
  const n = pts.length - 1;
  const f = Math.min(n - 1e-6, Math.max(0, t * n));
  const i = Math.floor(f);
  const u = f - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(n, i + 2)];
  const c = (a: number, b: number, c2: number, d: number) =>
    0.5 *
    (2 * b +
      (-a + c2) * u +
      (2 * a - 5 * b + 4 * c2 - d) * u * u +
      (-a + 3 * b - 3 * c2 + d) * u * u * u);
  return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])];
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const x = clamp((v - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
};

// Where his head points to look at a point (degrees; + turns it clockwise).
// At rest he faces left, looking down at his phone. When the butterfly
// passes over him to the right he turns his head round (it flips about the
// neck) to keep watching it. The eyes do a little of the work, so the head
// turns a bit less than the full angle, and only so far back or down.
const NECK: Pt = at(272, 80);
const PHONE_LEFT = Math.atan2(13, -40);
const PHONE_RIGHT = Math.atan2(13, 40);
function gaze([x, y]: Pt, facing: -1 | 1) {
  const eyeX = facing < 0 ? EYE[0] : 2 * NECK[0] - EYE[0];
  let a =
    Math.atan2(y - EYE[1], x - eyeX) - (facing < 0 ? PHONE_LEFT : PHONE_RIGHT);
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a <= -Math.PI) a += 2 * Math.PI;
  const deg = ((a * 180) / Math.PI) * 0.8;
  // Facing left, chin up is clockwise; facing right, it is the other way.
  return facing < 0 ? clamp(deg, -30, 50) : clamp(deg, -50, 45);
}

const TURN_MS = 820;
const IN_MS = 3800;
const PERCH_MS = 3800;
const OUT_MS = 4600;
const OUT_ENDING_MS = 3800;
// At the end of a case study: this many times the homepage's size.
const ENDING_SCALE = 2;

function mask(src: string): React.CSSProperties {
  const m = `url(${src}) center / 100% 100% no-repeat`;
  return { mask: m, WebkitMask: m };
}

/**
 * `ending`: the version that sits on the line above "Got a wild idea?". It is
 * bigger, uses that section's top border as its line, also plays on phones and
 * only plays while it is on screen.
 */
export function Lounger({ ending = false }: { ending?: boolean }) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const flyRef = useRef<HTMLSpanElement>(null);
  const wingRef = useRef<HTMLSpanElement>(null);
  const headRef = useRef<HTMLSpanElement>(null);
  const backRef = useRef<HTMLSpanElement>(null);
  const turnedRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const fly = flyRef.current;
    const wing = wingRef.current;
    const head = headRef.current;
    const back = backRef.current;
    const turned = turnedRef.current;
    if (!fly || !wing || !head || !back || !turned) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rand = Math.random;
    const seed = [rand() * 6, rand() * 6, rand() * 6];
    // The scene's own clock, so a hidden tab doesn't make it jump.
    let clock = 0;
    let last = 0;
    let raf = 0;
    let phase: "wait" | "in" | "perch" | "out" | "rest" = "wait";
    let phaseAt = 0;
    let waitFor = 3500;
    // His head: where he is looking (null: at his phone), the angle for
    // each way his face can point (eased, so he follows a beat behind), and
    // how far through turning round he is (0 facing left, 1 facing right).
    let look: Pt | null = null;
    let headFacing: -1 | 1 = -1;
    let pitch = 0; // how far his chin is up (degrees), whichever way he faces
    let turnP = 0;
    let turnFrom = 0;
    let turnAt = -1e9;
    let wingPhase = 0;
    let facing = 1; // 1 right, -1 left
    let turn = 1; // eased facing, for the flip when it turns round
    let prev: Pt = IN[0];
    // Glides: short spells with the wings held open, now and then.
    let glideUntil = 0;
    let nextGlide = 900;

    const go = (p: typeof phase, ms = 0) => {
      phase = p;
      phaseAt = clock;
      waitFor = ms;
    };

    const draw = (pos: Pt, open: number, opacity: number, dt: number) => {
      const vx = (pos[0] - prev[0]) / dt;
      const vy = (pos[1] - prev[1]) / dt;
      prev = pos;
      if (Math.abs(vx) > 0.004) facing = vx > 0 ? 1 : -1;
      turn += (facing - turn) * (1 - Math.exp(-dt / 90));
      const tilt = clamp(vy * 900, -20, 20) * facing;
      fly.style.opacity = opacity.toFixed(3);
      fly.style.transform = `translate(${(pos[0] - FEET[0]).toFixed(2)}px, ${(pos[1] - FEET[1]).toFixed(2)}px) rotate(${tilt.toFixed(1)}deg) scaleX(${turn.toFixed(3)})`;
      // Side-on, an open (down-stroked) wing reads shorter and wider.
      wing.style.transform = `scale(${(1 - 0.22 * open).toFixed(3)}, ${(1 - 0.55 * open).toFixed(3)}) skewX(${(-10 * open).toFixed(1)}deg)`;
    };

    // Wing beat and the bob it gives: each down-stroke lifts the body a
    // little, so it rises and falls in small steps. Now and then it skips a
    // few beats and glides, sinking a touch.
    const flap = (dt: number, hz: number) => {
      if (clock > nextGlide && clock > glideUntil) {
        glideUntil = clock + 180 + rand() * 220;
        nextGlide = glideUntil + 700 + rand() * 1100;
      }
      if (clock < glideUntil) return { open: 0.85, bob: 0.8 };
      wingPhase += (dt / 1000) * hz;
      const s = Math.sin(wingPhase * 2 * Math.PI);
      return { open: 0.5 + 0.5 * s, bob: -1.3 * s };
    };
    // A loose wander on top of the path.
    const wander = (t: number): Pt => [
      Math.sin(t / 310 + seed[0]) * 2.2 + Math.sin(t / 130 + seed[1]) * 1.1,
      Math.sin(t / 240 + seed[2]) * 2.4,
    ];

    const out = ending ? OUT_ENDING : OUT;
    const outMs = ending ? OUT_ENDING_MS : OUT_MS;
    // Phones don't show the homepage scene (it's hidden with "scroll down"),
    // and the ending waits until it is scrolled to: the clock stands still.
    const phone = window.matchMedia("(max-width: 639px)");
    let onScreen = !ending;
    const io = ending
      ? new IntersectionObserver(([e]) => (onScreen = e.isIntersecting))
      : null;
    if (rootRef.current) io?.observe(rootRef.current);
    const frame = (now: number) => {
      if (ending ? !onScreen : phone.matches) {
        last = 0;
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = last ? clamp(now - last, 1, 50) : 16;
      last = now;
      clock += dt;
      const t = clock - phaseAt;

      if (phase === "wait") {
        fly.style.opacity = "0";
        if (t > waitFor) {
          prev = IN[0];
          facing = turn = 1;
          go("in");
        }
      } else if (phase === "in") {
        const k = clamp(t / IN_MS, 0, 1);
        // Slows as it comes in to land, beating faster to hover.
        const u = 1 - Math.pow(1 - k, 1.8);
        const settle = smooth(0.8, 1, k);
        const { open, bob } = flap(dt, 9 + 3 * settle);
        const w = wander(clock);
        const p = along(IN, u);
        let pos: Pt = [
          p[0] + w[0] * (1 - settle),
          p[1] + (w[1] + bob) * (1 - settle * 0.6),
        ];
        // The last bit: down from the hover onto the knee.
        const drop = smooth(0.9, 1, k);
        pos = [
          pos[0] + (KNEE[0] - pos[0]) * drop,
          pos[1] + (KNEE[1] - pos[1]) * drop,
        ];
        draw(pos, open, smooth(0, 0.08, k), dt);
        if (k >= 1) go("perch");
      } else if (phase === "perch") {
        // Wings settle closed, then open and close slowly a couple of times.
        const slow = 0.5 - 0.5 * Math.cos((t / 1500) * 2 * Math.PI);
        const open = t < 300 ? 0.6 * (1 - t / 300) : slow * 0.7;
        facing = 1;
        draw(KNEE, open, 1, dt);
        look = KNEE;
        if (t > PERCH_MS) {
          nextGlide = clock + 700;
          go("out");
        }
      } else if (phase === "out") {
        const k = clamp(t / outMs, 0, 1);
        // A quick hop off, then an easy drift.
        const u = k < 0.1 ? 1.5 * k : 0.15 + (0.85 * (k - 0.1)) / 0.9;
        const lift = smooth(0, 0.08, k);
        const { open, bob } = flap(dt, 10);
        const w = wander(clock);
        const p = along(out, u);
        const pos: Pt = [p[0] + w[0] * lift, p[1] + (w[1] + bob) * lift];
        draw(pos, open, 1 - smooth(0.72, 1, k), dt);
        // Once it is clearly past his head he turns round to keep it in
        // view, once: he doesn't turn back until it has gone.
        if (headFacing < 0 && pos[0] - NECK[0] > 8) headFacing = 1;
        look = pos;
        if (k >= 1) go("rest", 900);
      } else {
        // A moment still, looking where it went, then back to the phone.
        fly.style.opacity = "0";
        if (t > waitFor) go("wait", 3000 + rand() * 2000);
      }

      if (phase === "wait" || phase === "in") {
        look = null; // back to the phone
        headFacing = -1;
      }
      // The head follows a beat behind.
      const ease = 1 - Math.exp(-dt / 200);
      // One chin-up angle for whichever way he faces, so it carries on
      // smoothly through the turn (facing right, the rotation is mirrored).
      const want = !look ? 0 : headFacing < 0 ? gaze(look, -1) : -gaze(look, 1);
      pitch += (want - pitch) * ease;
      // Turning round takes most of a second, easing in and out. The
      // face sweeps away from us: profile, then the back of his head (from
      // the drawing's style), then the profile the other way, with the head
      // keeping its size the whole time.
      const goal = headFacing > 0 ? 1 : 0;
      if (goal !== turnFrom && clock - turnAt > TURN_MS) {
        turnFrom = turnP;
        turnAt = clock;
      }
      const tk = clamp((clock - turnAt) / TURN_MS, 0, 1);
      const te = 0.5 - 0.5 * Math.cos(tk * Math.PI);
      turnP = turnFrom + (goal - turnFrom) * te;
      if (tk >= 1) turnFrom = goal;
      const p = turnP;
      // The three views swap like frames of a hand-drawn animation, never
      // fading across each other (which reads as a ghostly double head):
      // profile → back of the head → profile the other way. All tilt by the
      // same chin-up angle; the back view shortens a little as he looks up.
      const view = p < 0.34 ? 0 : p < 0.66 ? 1 : 2;
      const up = Math.max(0, pitch);
      head.style.opacity = view === 0 ? "1" : "0";
      head.style.transform = `rotate(${pitch.toFixed(2)}deg)`;
      back.style.opacity = view === 1 ? "1" : "0";
      back.style.transform = `scaleY(${(1 - (up / 50) * 0.12).toFixed(3)})`;
      turned.style.opacity = view === 2 ? "1" : "0";
      turned.style.transform = `rotate(${(-pitch).toFixed(2)}deg) scaleX(-1)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, [ending]);

  return (
    <span
      ref={rootRef}
      aria-hidden="true"
      className={
        ending
          ? "pointer-events-none absolute top-0 right-4 block origin-top-right sm:right-6"
          : "relative inline-block shrink-0"
      }
      style={{
        width: W,
        height: H,
        // Puts his line on the section's top border.
        ...(ending && {
          transform: `translateY(${-LINE_Y * ENDING_SCALE}px) scale(${ENDING_SCALE})`,
        }),
      }}
    >
      {/* the line he sits on */}
      {!ending && (
        <span
          className="absolute inset-x-0 h-[1.3px] rounded-full bg-current"
          style={{ top: LINE_Y }}
        />
      )}
      <span
        className="absolute"
        style={{
          left: FIGURE_X,
          top: FIGURE_Y,
          width: FIGURE_W,
          height: FIGURE_H,
        }}
      >
        {/* paper behind his shoes, so they stand in front of the line */}
        <span
          className="absolute bg-paper"
          style={{
            left: 6 * S,
            width: (112 - 6) * S,
            top: 182 * S,
            height: (IMG_H - 182) * S,
          }}
        />
        <span
          className="absolute inset-0 bg-current"
          style={mask("/lounger-body.png")}
        />
        {/* his head three ways: facing left (as drawn), the back of his
            head (mid-turn) and facing right (the drawing flipped) */}
        {(
          [
            [headRef, "/lounger-head.png", 1],
            [backRef, "/lounger-head-back.png", 0],
            [turnedRef, "/lounger-head.png", 0],
          ] as const
        ).map(([ref, src, opacity], i) => (
          <span
            key={i}
            ref={ref}
            className="absolute inset-0 bg-current"
            style={{
              ...mask(src),
              opacity,
              transformOrigin: `${(272 / IMG_W) * 100}% ${(80 / IMG_H) * 100}%`,
            }}
          />
        ))}
      </span>
      {/* the butterfly, out of sight until it flies in */}
      <span
        ref={flyRef}
        className="pointer-events-none absolute top-0 left-0 opacity-0"
        style={{ transformOrigin: `${FEET[0]}px ${FEET[1]}px` }}
      >
        <span
          ref={wingRef}
          className="block bg-current"
          style={{
            width: BW,
            height: BH,
            transformOrigin: "62% 88%",
            ...mask("/butterfly.png"),
          }}
        />
      </span>
    </span>
  );
}
