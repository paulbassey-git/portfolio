"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

export type MotionClip = {
  src: string;
  poster: string;
  /** Describes the clip for screen readers. */
  label: string;
  caption: string;
};

const reducedMotion = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(reducedMotion);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * A silent, looping prototype clip that stays out of the page's way: nothing
 * downloads until it is close to the screen, and it only plays while visible.
 * Visitors who asked for less motion get a still with a play/pause button instead.
 */
export function MotionVideo({ src, poster, label, caption }: MotionClip) {
  const ref = useRef<HTMLVideoElement>(null);
  const visible = useRef(false);
  const [near, setNear] = useState(false);
  const [playing, setPlaying] = useState(false);
  const still = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(reducedMotion).matches,
    () => false,
  );

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        loader.disconnect();
      },
      { rootMargin: "300px 0px" },
    );
    const player = new IntersectionObserver(
      ([entry]) => {
        visible.current = entry.isIntersecting;
        if (!entry.isIntersecting) video.pause();
        else if (!window.matchMedia(reducedMotion).matches) {
          video.play().catch(() => {});
        }
      },
      { threshold: 0.35 },
    );
    loader.observe(video);
    player.observe(video);
    return () => {
      loader.disconnect();
      player.disconnect();
    };
  }, []);

  // Attaching the file resets the video, so start it again if it's already on screen.
  useEffect(() => {
    if (still) ref.current?.pause();
    else if (near && visible.current) ref.current?.play().catch(() => {});
  }, [near, still]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  return (
    <figure className="flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-white">
        <video
          ref={ref}
          src={near ? src : undefined}
          poster={near ? poster : undefined}
          width={1440}
          height={1440}
          preload="none"
          aria-label={label}
          muted
          loop
          playsInline
          disablePictureInPicture
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          className="size-full object-cover"
        />
        {still && (
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause video" : "Play video"}
            className="absolute right-3 bottom-3 flex size-11 items-center justify-center rounded-full bg-[#111]/80 text-[#fafaf8] transition-colors hover:bg-[#111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]"
          >
            {playing ? (
              <Pause aria-hidden className="size-4 fill-current" strokeWidth={0} />
            ) : (
              <Play aria-hidden className="size-4 fill-current" strokeWidth={0} />
            )}
          </button>
        )}
      </div>
      <figcaption className="text-sm text-dim">{caption}</figcaption>
    </figure>
  );
}
