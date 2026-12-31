"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import type { Project } from "@/lib/projects";

import { hapticTap } from "@/lib/haptic";
import { cn } from "@/lib/utils";

import { Lounger } from "./lounger";
import { rainbowSecondaryClasses } from "./ui/rainbow-button";
import { FRAME_W, SliderGL, VISIBLE_H, unitPx } from "./slider-gl";

/**
 * Project slider: a port of the Framer "Scroll3DSlider" component as set on
 * the Framer site (horizontal, aspect 1.5, heights 1–1.5 from Framer's own
 * hash, gap 0.05, distortion 2.5, smoothing 10%, momentum 80%, wheel and drag
 * speed 20%, no snap, no autoplay, link indicator, reduced motion respected).
 * The motion code below follows Framer's frame loop and input handlers.
 *
 * WebGL draws the slides (slider-gl.ts). Invisible links sit on top of each
 * slide so keyboard focus and screen readers still work.
 */
const ASPECT = 1.5;
const MIN_H = 1;
const MAX_H = 1.5;
const GAP = 0.05;
const DISTORTION = 2.5;
const SMOOTHING = (10 / 100) * 0.5;
const FRICTION = 0.8 + (80 / 100) * 0.19;
const WHEEL_SPEED = (20 / 100) * 0.05;
const DRAG_SPEED = (20 / 100) * 0.05;

// Framer's height hash: golden-ratio sequence per slide index.
const hash = (i: number) => ((i * 0x9e3779b1) >>> 0) / 4294967296;
const mod = (a: number, b: number) => ((a % b) + b) % b;
// Intro: the strip starts this far (world units) to the side and glides in.
const INTRO_DISTANCE = 0.9;
// Earliest the glide may start (ms after mount), so it overlaps the fade-in.
const INTRO_DELAY = 250;
// Left alone, the strip drifts slowly left to right: one project about every
// IDLE_SECONDS_PER_PROJECT seconds, starting IDLE_AFTER_MS after the last
// touch, scroll, drag or key, and pausing while the pointer is over it.
const IDLE_AFTER_MS = 2500;
const IDLE_SECONDS_PER_PROJECT = 7;
// Haptics: a project taps when it comes this close (world units) to the middle,
// and can tap again once it has moved this far away.
const TAP_WITHIN = 0.06;
const TAP_REARM = 0.4;
// Tags (kind of work and year). With a mouse, the project under it shows its
// tag. On touch screens the one in the middle does: it appears this close to
// the middle (world units) and goes again once it has moved this far away.
const TAG_WITHIN = 0.3;
const TAG_AWAY = 0.45;
// How far a tag sits from its cover's corner, and from the screen's edge.
const TAG_INSET = 12;
// World units → CSS: px per unit is this many cqw of the stage width.
const UNIT_CQW = 24.353;
// Framer fades the slider's outer 117px of 1028px into the page.
const EDGE_FADE = `${((117 / FRAME_W) * 100).toFixed(1)}%`;
// A second, twice-as-wide fade layered on top, so the edges dissolve further.
const EDGE_FADE_2 = `${((234 / FRAME_W) * 100).toFixed(1)}%`;
const edgeMask = (w: string) =>
  `linear-gradient(90deg, transparent, #000 ${w}, #000 calc(100% - ${w}), transparent)`;

// Push the arrows this many px past the heading's longest line.
const ARROWS_NUDGE = 2;

const coverSrc = (p: Project) =>
  p.cover?.src ?? `/images/placeholders/${p.slug}.png`;

export function ProjectSlider({
  projects,
  headingId,
  columnClass,
}: {
  projects: Project[];
  headingId: string;
  columnClass: string;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  // End the arrow row where the intro heading's longest line ends. Line breaks
  // change with the window and the font, so measure again on resize.
  useEffect(() => {
    const row = rowRef.current;
    const target = document.querySelector<HTMLElement>("[data-arrows-align]");
    if (!row || !target) return;
    const measure = () => {
      // Phones: the arrows sit on the column's 16px edge instead.
      if (window.matchMedia("(max-width: 639px)").matches) {
        row.style.maxWidth = "none";
        return;
      }
      const range = document.createRange();
      range.selectNodeContents(target);
      // Labels tacked onto the heading don't count as its text.
      const skip = target.querySelector("[data-arrows-skip]");
      if (skip) range.setEndBefore(skip);
      const right = Math.max(
        ...[...range.getClientRects()].map((r) => r.right),
      );
      const left = row.getBoundingClientRect().left;
      if (Number.isFinite(right) && right > left)
        row.style.maxWidth = `${Math.round(right - left) + ARROWS_NUDGE}px`;
    };
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    ro.observe(target);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, []);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const flatRefs = useRef<(HTMLImageElement | null)[]>([]);
  const tagsRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const api = useRef<{ go: (i: number) => void; active: number } | null>(null);
  // At the bottom of the page the handwritten "scroll down" turns into
  // "scroll up" and takes the reader back to the top.
  const [atBottom, setAtBottom] = useState(false);
  useEffect(() => {
    const check = () =>
      setAtBottom(
        window.scrollY > 40 &&
          window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 24,
      );
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);
  const [active, setActive] = useState(() =>
    Math.max(
      0,
      projects.findIndex((p) => p.cover),
    ),
  );

  const layout = useMemo(() => {
    const h = projects.map((_, i) => MIN_H + hash(i) * (MAX_H - MIN_H));
    const w = h.map((x) => x * ASPECT);
    const offset: number[] = [];
    let x = 0;
    w.forEach((wi, i) => {
      if (i === 0) {
        offset.push(0);
        x = wi / 2;
      } else {
        x += GAP + wi / 2;
        offset.push(x);
        x += wi / 2;
      }
    });
    const total = x + GAP + w[0] / 2;
    // Lay the strip out right to left in the math, so on screen each next
    // project sits to the right and the counter counts up when moving right.
    for (let i = 0; i < offset.length; i++) offset[i] = -offset[i];
    const half = total / 2;
    // Where each card sits when the page first paints: centred on the first
    // project with a cover, shifted by the intro distance.
    const first = Math.max(
      0,
      projects.findIndex((p) => p.cover),
    );
    const m0 = offset[first] - INTRO_DISTANCE;
    const start = offset.map(
      (o) => mod(-(o - mod(m0, total)) + half, total) - half,
    );
    return { h, w, offset, total, half, first, m0, start };
  }, [projects]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const { h, w, offset, total, half, first, m0 } = layout;
    const n = projects.length;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const glr = canvasRef.current
      ? SliderGL.create(
          canvasRef.current,
          projects.map((p, i) => ({ w: w[i], h: h[i], src: coverSrc(p) })),
        )
      : null;

    // Framer's state: M current, N target, P momentum, F "active input".
    let M = 0,
      N = 0,
      P = 0,
      F = false;
    let last = 0,
      te = 0,
      I = 0,
      L = 0,
      ne = 0,
      re = 0;
    const ring = [0, 0, 0, 0, 0];
    let timer: ReturnType<typeof setTimeout> | null = null;
    let raf = 0;
    let activeIndex = -1;
    // The project that last tapped, so each one taps once per pass.
    let tapped = -1;
    const settle = (ms: number) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => (F = false), ms);
    };
    // When the visitor last did something with the slider, and whether a
    // pointer is resting on it or holding it: the idle drift waits for both.
    let lastInput = 0,
      hovering = false,
      held = false;
    // Tags: where the mouse is, the link with keyboard focus, and the tag shown.
    // A real mouse settles it whatever the screen claims to be: from then on
    // tags only follow the mouse, until a finger touches the slider.
    let byTouch = !window.matchMedia("(hover: hover)").matches;
    let mouseX = 0,
      mouseY = 0,
      focused = -1,
      tagged = -1;
    const kick = (x: number) => {
      I = Math.min(1, I + x);
      lastInput = performance.now();
    };
    // Start where the flat cards were painted, then glide to the first
    // project with a cover once every 3D cover is ready (all at once).
    N = offset[first];
    M = reduce.matches ? N : m0;
    // On a full page load, wait for the loading screen to finish first.
    let earliest = performance.now() + INTRO_DELAY;
    const loader = document.querySelector<HTMLElement>("[data-loader]");
    let loaderDone =
      !loader ||
      document.documentElement.hasAttribute("data-loaded") ||
      getComputedStyle(loader).display === "none";
    const onLoaderEnd = (e: AnimationEvent) => {
      if (e.animationName !== "loader-done") return;
      loaderDone = true;
      earliest = performance.now() + INTRO_DELAY;
    };
    if (!loaderDone) loader?.addEventListener("animationend", onLoaderEnd);
    let started = false;

    const go = (i: number) => {
      let t = offset[i] - mod(N, total);
      if (t > half) t -= total;
      if (t < -half) t += total;
      kick(Math.min(1, Math.abs(t) * 0.4));
      N += t;
      F = true;
      settle(600);
    };
    const nudge = (e: number) => {
      kick(Math.abs(e) * 0.3);
      N += e;
      F = true;
      settle(300);
    };
    api.current = { go, active: 0 };

    // Tag sizes, kept here so the frame loop never has to stop and measure.
    const tagSize = projects.map(() => [0, 0]);
    const tagSizes = new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const el = target as HTMLSpanElement;
        const i = tagRefs.current.indexOf(el);
        if (i >= 0) tagSize[i] = [el.offsetWidth, el.offsetHeight];
      }
    });
    for (const tag of tagRefs.current) if (tag) tagSizes.observe(tag);

    const positions = new Array<number>(n).fill(0);
    let wasNearest = -1,
      wasAt = 0;
    let drawn = "";
    const frame = (time: number) => {
      raf = requestAnimationFrame(frame);
      const motion = !reduce.matches;
      const dt = Math.min(last ? (time - last) / 1000 : 0.016, 0.1);
      last = time;
      const c = M;
      if (motion && F) {
        N += P;
        P *= FRICTION;
        if (Math.abs(P) < 0.001) P = 0;
      }
      if (!started && loaderDone && (!glr || glr.ready) && time >= earliest) {
        started = true;
        // Swap the flat cards for the 3D ones; both sit in the same place.
        if (glr) stage.dataset.ready = "";
      }
      if (
        started &&
        motion &&
        !F &&
        !hovering &&
        !held &&
        time - Math.max(lastInput, earliest) > IDLE_AFTER_MS
      )
        N += (total / n / IDLE_SECONDS_PER_PROJECT) * dt;
      if (started) M += (N - M) * SMOOTHING;
      if (Math.abs(M) > total * 1000) {
        const k = Math.floor(M / total) * total;
        M -= k;
        N -= k;
      }
      const l = M - c;
      if (Math.abs(l) > 1e-5) re = l > 0 ? 1 : -1;
      ne += (re - ne) * 0.08;
      const u = Math.abs(l) / dt;
      ring.push(u);
      ring.shift();
      const p = ring.reduce((a, b) => a + b) / ring.length;
      if (p > L) L = p;
      const slowing = p / (L + 0.001) < 0.7 && L > 0.5;
      L *= 0.99;
      if (u > 0.05) I = Math.max(I, Math.min(1, u * 0.1));
      if (slowing || p < 0.2) I *= slowing ? 0.95 : 0.855;
      te += (I - te) * 0.1;
      const strength = motion ? DISTORTION * te * ne : 0;

      const width = stage.clientWidth;
      const unit = unitPx(width);
      let nearest = Infinity;
      let nearestIndex = 0;
      for (let i = 0; i < n; i++) {
        let a = -(offset[i] - mod(M, total));
        a = mod(a + half, total) - half;
        positions[i] = a;
        if (Math.abs(a) < nearest) {
          nearest = Math.abs(a);
          nearestIndex = i;
        }
        const node = linkRefs.current[i];
        if (node) {
          node.style.transform = `translate(-50%,-50%) translateX(${(a * unit).toFixed(1)}px)`;
          node.style.width = `${w[i] * unit}px`;
          node.style.height = `${h[i] * unit}px`;
          node.tabIndex = Math.abs(a * unit) < width / 2 ? 0 : -1;
        }
        // Without WebGL the flat cards stay and follow the motion.
        const flat = flatRefs.current[i];
        if (!glr && flat)
          flat.style.left = `calc(50% + ${(a * unit).toFixed(1)}px)`;
      }
      if (nearestIndex !== activeIndex) {
        activeIndex = nearestIndex;
        api.current!.active = nearestIndex;
        setActive(nearestIndex);
      }
      // One tap as each project reaches (or shoots past) the middle, only while
      // the visitor is moving the strip, never for the intro or the idle drift.
      const at = positions[nearestIndex];
      const crossed = wasNearest === nearestIndex && wasAt * at < 0;
      if (nearestIndex !== tapped && (crossed || nearest < TAP_WITHIN)) {
        tapped = nearestIndex;
        if (motion && lastInput && time - lastInput < IDLE_AFTER_MS)
          hapticTap();
      } else if (tapped >= 0 && Math.abs(positions[tapped]) > TAP_REARM) {
        tapped = -1;
      }
      wasNearest = nearestIndex;
      wasAt = at;

      let show = -1;
      if (started) {
        if (hovering) show = indexAt(mouseX, mouseY) ?? -1;
        else if (focused >= 0) show = focused;
        else if (
          byTouch &&
          nearest < (tagged === nearestIndex ? TAG_AWAY : TAG_WITHIN)
        )
          show = nearestIndex;
      }
      if (show !== tagged) {
        tagRefs.current[tagged]?.removeAttribute("data-show");
        tagRefs.current[show]?.setAttribute("data-show", "");
        tagged = show;
      }
      if (tagsRef.current)
        tagsRef.current.style.top = `${Math.round(stage.offsetTop + stage.clientHeight / 2)}px`;
      // Bottom left of its cover, or as far left as is still on screen.
      const edge = Math.min(width, window.innerWidth) / 2 - TAG_INSET;
      // Whole screen pixels only, or the small type goes soft.
      const dpr = window.devicePixelRatio || 1;
      const crisp = (v: number) => Math.round(v * dpr) / dpr;
      for (let i = 0; i < n; i++) {
        const tag = tagRefs.current[i];
        if (!tag) continue;
        const side = (w[i] * unit) / 2 - TAG_INSET;
        const mid = positions[i] * unit;
        const x = Math.min(
          Math.max(mid - side, -edge),
          mid + side - tagSize[i][0],
        );
        const y = (h[i] * unit) / 2 - tagSize[i][1];
        tag.style.transform = `translate(${crisp(x)}px,${crisp(y)}px)`;
      }
      // Only draw when something moved: a strip at rest leaves the graphics chip
      // free for the tag's animation.
      const view = `${width},${stage.clientHeight},${window.devicePixelRatio},${(strength * 1000).toFixed(0)},${positions.map((v) => (v * unit * 8).toFixed(0))}`;
      if (started && view !== drawn) {
        drawn = view;
        glr?.render(
          width,
          stage.clientHeight,
          positions,
          strength,
          dt,
          half + MAX_H * ASPECT,
        );
      }
    };

    // Wheel.
    // Any wheel or trackpad scroll over the slider moves the strip.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const v = Math.sign(d) * Math.min(Math.abs(d), 150);
      kick(Math.abs(v) * 0.001);
      N += v * WHEEL_SPEED;
      F = true;
      settle(150);
    };

    // Mouse drag (Framer listens for move and up on the window).
    let dragging = false,
      lastX = 0,
      startX = 0,
      lastDx = 0,
      travelled = 0,
      touch = false;
    const indexAt = (clientX: number, clientY: number) => {
      const r = stage.getBoundingClientRect();
      const unit = unitPx(r.width);
      const x = (clientX - r.left - r.width / 2) / unit;
      const y = (clientY - r.top - r.height / 2) / unit;
      for (let i = 0; i < n; i++) {
        if (Math.abs(x - positions[i]) <= w[i] / 2 && Math.abs(y) <= h[i] / 2)
          return i;
      }
      return null;
    };
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      hovering = true;
      byTouch = false;
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    const onFocus = (e: FocusEvent) => {
      const link = (e.target as HTMLElement).closest<HTMLElement>("a[data-index]");
      focused = link?.matches(":focus-visible") ? Number(link.dataset.index) : -1;
    };
    const onBlur = () => {
      focused = -1;
    };
    const onLeave = () => {
      hovering = false;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      held = true;
      lastInput = performance.now();
      touch = e.pointerType === "touch";
      byTouch = touch;
      if (touch) hovering = false;
      dragging = true;
      startX = lastX = e.clientX;
      lastDx = 0;
      travelled = 0;
      P = 0;
      if (!touch) stage.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (e.pointerType === "mouse") {
        byTouch = false;
        focused = -1;
        // Checked on every move, in case the browser skipped a "leave" event.
        hovering = stage.contains(e.target as Node);
      }
      if (!dragging) {
        if (e.pointerType === "touch") return;
        const over = indexAt(e.clientX, e.clientY);
        stage.style.cursor =
          over !== null && over === activeIndex ? "pointer" : "grab";
        return;
      }
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      lastDx = dx;
      travelled += Math.abs(dx);
      kick(Math.abs(dx) * 0.02);
      N -= dx * (touch ? 0.01 : DRAG_SPEED);
      F = true;
    };
    // A vertical swipe on a phone: the browser scrolls the page instead and
    // cancels the pointer, so drop the drag and let the strip settle.
    const onCancel = () => {
      held = false;
      hovering = false;
      lastInput = performance.now();
      if (!dragging) return;
      dragging = false;
      settle(150);
    };
    const onUp = (e: PointerEvent) => {
      if (held) lastInput = performance.now();
      held = false;
      if (!dragging) return;
      dragging = false;
      stage.style.cursor = "grab";
      if (touch) {
        const swipe = (lastX - startX) * 0.005;
        if (Math.abs(swipe) > 0.5) {
          P = -swipe * 0.1;
          kick(Math.abs(swipe) * 0.45);
          F = true;
          settle(800);
        } else settle(150);
      } else if (travelled >= 10 && Math.abs(lastDx) > 2) {
        P = -lastDx * 0.01;
        kick(Math.abs(lastDx) * 0.005);
        F = true;
        settle(800);
      }
      if (travelled < 10) {
        // A click: open the centred project, or bring another one to the centre.
        const i = indexAt(e.clientX, e.clientY);
        if (i !== null && i !== activeIndex) go(i);
      }
    };
    // Links: only the centred one opens; a click on another one centres it.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement).closest("a[data-index]");
      if (!link) return;
      const i = Number((link as HTMLElement).dataset.index);
      if (travelled >= 10 || i !== activeIndex) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        nudge(-0.5);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        nudge(0.5);
      }
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointerenter", onEnter);
    stage.addEventListener("pointerleave", onLeave);
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    stage.addEventListener("click", onClick, true);
    stage.addEventListener("keydown", onKey);
    stage.addEventListener("focusin", onFocus);
    stage.addEventListener("focusout", onBlur);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      if (timer) clearTimeout(timer);
      tagSizes.disconnect();
      glr?.dispose();
      delete stage.dataset.ready;
      loader?.removeEventListener("animationend", onLoaderEnd);
      api.current = null;
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointerenter", onEnter);
      stage.removeEventListener("pointerleave", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      stage.removeEventListener("click", onClick, true);
      stage.removeEventListener("keydown", onKey);
      stage.removeEventListener("focusin", onFocus);
      stage.removeEventListener("focusout", onBlur);
    };
  }, [layout, projects]);

  const step = (dir: 1 | -1) => {
    const a = api.current;
    if (a) a.go(mod(a.active + dir, projects.length));
  };

  return (
    <>
      {/* The arrows end where the intro heading's longest line ends (measured above). */}
      <div className={columnClass}>
        <div
          ref={rowRef}
          className="relative z-20 flex max-w-[560px] items-center justify-between gap-4"
        >
          <h2
            id={headingId}
            className="font-sans text-[18px] leading-6 font-semibold tracking-[-0.3px] max-sm:text-[15px] max-sm:tracking-[-0.1px]"
          >
            Selected work{" "}
            <span className="font-mono text-[14px] font-normal tracking-normal text-dim uppercase">
              <span className="sm:hidden">(swipe)</span>
              <span className="max-sm:hidden">(drag or scroll)</span>
            </span>
          </h2>
          <div className="flex gap-2">
            <ArrowButton
              label="Previous project"
              onClick={() => step(-1)}
              flip
            />
            <ArrowButton label="Next project" onClick={() => step(1)} />
          </div>
        </div>
      </div>

      {/* The slider, with the Scroll down button floating over its lower edge.
          The stage is lifted 22px so the tallest card has equal space above (to the
          arrows) and below (to the buttons). */}
      <div className="relative">
        <div
          ref={stageRef}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Selected work. Drag, scroll or use the arrow keys."
          className="relative mx-auto w-full max-w-[1028px] cursor-grab touch-pan-y sm:-mt-[22px] sm:mb-[22px] max-sm:left-1/2 max-sm:mt-[-47px] max-sm:mb-[-55px] max-sm:w-[180vw] max-sm:max-w-none max-sm:-translate-x-1/2 select-none overflow-hidden outline-none [container-type:inline-size] focus-visible:shadow-[inset_0_0_0_2px_var(--ink)]"
          style={{
            aspectRatio: `${FRAME_W} / ${VISIBLE_H}`,
            // Both fades apply together (intersect multiplies them).
            maskImage: `${edgeMask(EDGE_FADE)}, ${edgeMask(EDGE_FADE_2)}`,
            maskComposite: "intersect",
          }}
        >
          {/* Flat cards, in the HTML so the slider shows before any script runs.
            The 3D version replaces them, in the same place, once it's ready. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 in-data-ready:invisible"
          >
            {projects.map((p, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- same file as the preload and the 3D texture
              <img
                key={p.slug}
                ref={(el) => {
                  flatRefs.current[i] = el;
                }}
                src={coverSrc(p)}
                alt=""
                draggable={false}
                fetchPriority="high"
                className="absolute top-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 object-cover"
                style={{
                  left: `calc(50% + ${(layout.start[i] * UNIT_CQW).toFixed(3)}cqw)`,
                  width: `${(layout.w[i] * UNIT_CQW).toFixed(3)}cqw`,
                  height: `${(layout.h[i] * UNIT_CQW).toFixed(3)}cqw`,
                }}
              />
            ))}
          </div>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full"
          />
          {projects.map((p, i) => (
            <Link
              key={p.slug}
              ref={(el) => {
                linkRefs.current[i] = el;
              }}
              data-index={i}
              href={`/work/${p.slug}`}
              draggable={false}
              aria-label={`${p.title}, ${p.kind}, ${p.year}, case study`}
              className="absolute top-1/2 left-1/2 block size-0 outline-offset-2"
            />
          ))}
          <p aria-live="polite" aria-atomic="true" className="sr-only">
            Slide {active + 1} of {projects.length}
          </p>
        </div>

        {/* What each project is and when. Outside the stage too, so a tag on a
          faded side project still reads; the frame loop places and shows them. */}
        <div
          ref={tagsRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 z-10 size-0"
        >
          {projects.map((p, i) => (
            <span
              key={p.slug}
              ref={(el) => {
                tagRefs.current[i] = el;
              }}
              // Reaches down to the cover's bottom edge and hides what is below
              // it, so the tag rises out of that edge and sinks back into it.
              style={{ paddingBottom: TAG_INSET }}
              // (Not clip-path: that would stop the tag's blur seeing the cover.)
              className="absolute top-0 left-0 -mx-0.5 overflow-clip px-0.5 pt-0.5"
            >
              <span className="slider-tag flex gap-2 overflow-hidden rounded-[6px] bg-paper/70 px-2 py-1 backdrop-blur-[6px] font-mono text-xs leading-4 whitespace-nowrap text-ink uppercase ring-1 ring-ink/8">
                <span>{p.kind}</span>
                <span className="text-ink/80">{p.year}</span>
              </span>
            </span>
          ))}
        </div>

        {/* Outside the stage so the edge fade doesn't touch it; sits in the empty
          band under the cards. The pair spans the text column, so the right
          button ends where the footer text ends. */}
        <div
          className={`${columnClass} pointer-events-none relative z-20 mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:absolute sm:inset-x-0 sm:-bottom-3 sm:mt-0 sm:flex-nowrap sm:items-stretch`}
        >
          {/* The secondary rainbow button, as on "Download résumé". */}
          <Link
            href="/archive"
            className={cn(
              rainbowSecondaryClasses,
              "glow-c pointer-events-auto shrink-0 rounded-full px-[18px] whitespace-nowrap",
            )}
          >
            <span className="relative z-10 inline-flex items-center">
              See all works
            </span>
          </Link>
          {/* Hidden on phones. The lounging reader and the handwritten "scroll down" (static),
              lifted so its baseline matches the button text opposite. */}
          <a
            href="#after-work"
            aria-label={atBottom ? "Scroll up" : "Scroll down"}
            onClick={(e) => {
              e.preventDefault();
              if (atBottom) window.scrollTo({ top: 0, behavior: "smooth" });
              else
                document
                  .getElementById("after-work")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="pointer-events-auto -mb-1 ml-auto inline-flex max-sm:hidden h-11 shrink-0 items-end gap-1 px-1 pb-1 whitespace-nowrap text-ink hover:text-dim sm:-translate-y-[12.5px]"
          >
            <Lounger />
            {/* Keyed so the words write themselves afresh when they change. */}
            <span
              key={atBottom ? "up" : "down"}
              aria-hidden="true"
              className="handwrite font-script text-[24px] leading-none"
            >
              {atBottom ? "scroll up" : "scroll down"}
            </span>
          </a>
        </div>
      </div>
    </>
  );
}

function ArrowButton({
  label,
  onClick,
  flip,
}: {
  label: string;
  onClick: () => void;
  flip?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="inline-flex size-11 items-center justify-center rounded-full border border-[#e2e1dc] bg-white text-ink hover:bg-[#f1f0ec] dark:border-[#313131] dark:bg-[#272727] dark:hover:bg-[#313131]"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={flip ? "rotate-180" : undefined}
      >
        <path d="m6 3 5 5-5 5" />
      </svg>
    </button>
  );
}
