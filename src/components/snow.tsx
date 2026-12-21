"use client";

import { useEffect, useRef } from "react";

/**
 * Seasonal snowfall over the whole screen. One canvas, fixed and click-through,
 * so it never blocks the page. Flakes come in three depths: far ones are
 * small, faint, soft and slow; near ones are larger, crisper and faster.
 * Each one drifts on its own sway and wind gusts push them all now and then.
 * The page is near-white, so each flake is a lit ball with a cool shaded
 * side, which reads as snow instead of vanishing. Off for people who ask for reduced motion.
 */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0,
      h = 0,
      dpr = 1;
    type Flake = {
      x: number;
      y: number;
      r: number;
      depth: number; // 0 far … 1 near
      vy: number;
      phase: number;
      sway: number;
      swaySpeed: number;
      alpha: number;
    };
    let flakes: Flake[] = [];
    // A pre-drawn soft flake, scaled per flake: cheaper than gradients each frame.
    const sprite = document.createElement("canvas");
    const S = 64;
    sprite.width = sprite.height = S;
    const sc = sprite.getContext("2d")!;
    // Body: a soft, cool-white ball that fades at the edge (snow is never a
    // hard dot), lit from the top left, with a faint shade on the far side.
    const body = sc.createRadialGradient(
      S * 0.42,
      S * 0.4,
      0,
      S / 2,
      S / 2,
      S / 2,
    );
    body.addColorStop(0, "rgba(222,229,239,1)");
    body.addColorStop(0.5, "rgba(205,214,227,1)");
    body.addColorStop(0.72, "rgba(190,200,216,0.85)");
    body.addColorStop(0.88, "rgba(190,200,216,0.3)");
    body.addColorStop(1, "rgba(190,200,216,0)");
    sc.fillStyle = body;
    sc.fillRect(0, 0, S, S);
    // A small bright highlight on the lit side makes it read as round.
    const hi = sc.createRadialGradient(
      S * 0.38,
      S * 0.36,
      0,
      S * 0.38,
      S * 0.36,
      S * 0.2,
    );
    hi.addColorStop(0, "rgba(255,255,255,0.95)");
    hi.addColorStop(1, "rgba(255,255,255,0)");
    sc.fillStyle = hi;
    sc.fillRect(0, 0, S, S);

    const make = (anywhere: boolean): Flake => {
      const depth = Math.random() ** 1.6; // mostly far, a few near
      const r = 1.1 + depth * 3.2 + Math.random() * 0.6;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -10 - Math.random() * 40,
        r,
        depth,
        vy: 18 + depth * 52 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        sway: 6 + depth * 18,
        swaySpeed: 0.4 + Math.random() * 0.9,
        alpha: 0.55 + depth * 0.45,
      };
    };

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Lighter on phones; about one flake per 9,000 px² elsewhere.
      const target = Math.round(
        Math.min(220, (w * h) / (w < 640 ? 11000 : 9000)),
      );
      while (flakes.length < target) flakes.push(make(true));
      flakes = flakes.slice(0, target);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0,
      last = performance.now(),
      t = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      // Slow gusts: a gentle base drift plus a swell every ~20 s.
      const wind = 6 + Math.sin(t * 0.31) * 10 + Math.sin(t * 0.083) * 14;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x +=
          (wind * (0.4 + f.depth * 0.8) +
            Math.cos(t * f.swaySpeed + f.phase) * f.sway) *
          dt;
        if (f.y - f.r > h) Object.assign(f, make(false));
        if (f.x > w + 10) f.x = -10;
        else if (f.x < -10) f.x = w + 10;
        const d = f.r * 2.6;
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(sprite, f.x - d / 2, f.y - d / 2, d, d);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 h-full w-full"
    />
  );
}
