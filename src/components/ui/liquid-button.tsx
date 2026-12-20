"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

import { Liquid } from "./button-1";

// The demo's palette with its blues swapped for the rainbow the other
// buttons glow with (--color-1…5 in globals.css: red, purple, blue, cyan,
// green, all hsl(h 100% 63%)), plus lighter tints of them. Whites stay.
const COLORS = {
  color1: "#FFFFFF",
  color2: "#FF4242", // red
  color3: "#C58CFF", // light purple
  color4: "#FCFCFE",
  color5: "#F9F9FD",
  color6: "#9FE5FF", // light cyan
  color7: "#A142FF", // purple
  color8: "#42A1FF", // blue
  color9: "#A1FF42", // green
  color10: "#42D0FF", // cyan
  color11: "#42A1FF", // blue
  color12: "#FF9A9A", // light red
  color13: "#A1FF42", // green
  color14: "#D0FFA1", // light green
  color15: "#D9B3FF", // light purple
  color16: "#FF4242", // red
  color17: "#42D0FF", // cyan
};

/**
 * The demo's layered liquid button, as a link sized to its text: a blurred
 * glow underneath, a dark well, the moving gradient, soft inner borders and a
 * deep blue core. Hovering slows the liquid down, as in the demo.
 */
export function LiquidLink({ children, className, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const [hovered, setHovered] = useState(false);
  return (
    <a
      {...props}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "group relative isolate inline-flex h-11 items-center rounded-full px-[18px] font-medium text-white",
        className,
      )}
    >
      <span aria-hidden="true" className="absolute top-[8.57%] left-1/2 h-[128.57%] w-[112.81%] -translate-x-1/2 opacity-70 blur-[19px]">
        <span className="absolute inset-0 rounded-full bg-[#d9d9d9] blur-[6.5px]" />
        <span className="relative block h-full w-full overflow-hidden rounded-full">
          <Liquid isHovered={hovered} colors={COLORS} />
        </span>
      </span>
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 h-[112.85%] w-[92.23%] -translate-x-1/2 -translate-y-[40%] rounded-full bg-[#121213] blur-[7.3px]"
      />
      <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full">
        <span className="absolute inset-0 rounded-full bg-black" />
        <Liquid isHovered={hovered} colors={COLORS} />
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={cn(
              "absolute inset-0 rounded-full border-[3px] border-white/60 mix-blend-overlay",
              i <= 2 ? "blur-[3px]" : i === 3 ? "blur-[5px]" : "blur-[4px]",
            )}
          />
        ))}
        <span className="absolute top-1/2 left-1/2 h-[42.85%] w-[70.8%] -translate-x-1/2 -translate-y-[40%] rounded-full bg-[#121213] blur-[15px]" />
      </span>
      <span className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap">{children}</span>
    </a>
  );
}
