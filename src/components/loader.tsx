"use client";

import { useEffect, useRef } from "react";

/**
 * Loading screen shown on a full page load. The motion is all CSS (see
 * .loader in globals.css), so it plays from the first paint; this component
 * only marks the page as loaded afterwards, so later client-side navigations
 * don't wait for it again.
 */
export function Loader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const done = () => document.documentElement.setAttribute("data-loaded", "");
    if (!el || getComputedStyle(el).display === "none" || getComputedStyle(el).visibility === "hidden") return done();
    // Mark it only once the page's own fade-in has played: changing the delay
    // mid-animation would make the page jump to its end state.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onEnd = (e: AnimationEvent) => {
      if (e.animationName === "loader-done") timer = setTimeout(done, 2000);
    };
    el.addEventListener("animationend", onEnd);
    return () => {
      el.removeEventListener("animationend", onEnd);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-loader
      aria-hidden="true"
      className="loader pointer-events-auto fixed inset-0 z-50 overflow-hidden bg-paper text-ink"
    >
      <div className="loader-track absolute inset-x-0 top-1/2">
        <div className="loader-line absolute left-0 h-px bg-ink/25" />
        <div className="loader-num absolute bottom-[-0.14em] font-sans text-[clamp(28px,4.4vw,72px)] leading-none tracking-[-0.03em] tabular-nums" />
      </div>
    </div>
  );
}
