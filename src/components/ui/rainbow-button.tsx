import React from "react";

import { cn } from "@/lib/utils";

// From the RainbowButton component you supplied. Tailwind v4 note: the
// `rainbow` animation and the --color-1..5 variables live in globals.css
// instead of tailwind.config.js. The glow's colour order (--rb-1..5) and
// direction can differ per button: see .rb and .glow-b…f in globals.css.
export const rainbowButtonClasses = cn(
  "rb group relative inline-flex h-11 animate-rainbow cursor-pointer items-center justify-center rounded-xl border-0 bg-[length:200%] px-8 py-2 font-medium text-primary-foreground transition-colors [background-clip:padding-box,border-box,border-box] [background-origin:border-box] [border:calc(0.08*1rem)_solid_transparent] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",

  // before styles
  "before:absolute before:bottom-[-20%] before:left-1/2 before:z-0 before:h-1/5 before:w-3/5 before:-translate-x-1/2 before:animate-rainbow before:bg-[linear-gradient(90deg,var(--rb-1),var(--rb-2),var(--rb-3),var(--rb-4),var(--rb-5))] before:bg-[length:200%] before:[filter:blur(calc(0.8*1rem))]",

  // light mode colors
  "bg-[linear-gradient(#121213,#121213),linear-gradient(#121213_50%,rgba(18,18,19,0.6)_80%,rgba(18,18,19,0)),linear-gradient(90deg,var(--rb-1),var(--rb-2),var(--rb-3),var(--rb-4),var(--rb-5))]",

  // dark mode colors
  "dark:bg-[linear-gradient(#fff,#fff),linear-gradient(#fff_50%,rgba(255,255,255,0.6)_80%,rgba(0,0,0,0)),linear-gradient(90deg,var(--rb-1),var(--rb-2),var(--rb-3),var(--rb-4),var(--rb-5))]",
);

type RainbowButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export function RainbowButton({
  children,
  className,
  ...props
}: RainbowButtonProps) {
  return (
    <button className={cn(rainbowButtonClasses, className)} {...props}>
      {children}
    </button>
  );
}

// Same look as a link, for actions that go somewhere (e.g. "Book a call").
export function RainbowLink({
  children,
  className,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={cn(rainbowButtonClasses, className)} {...props}>
      <span className="relative z-10">{children}</span>
    </a>
  );
}

// Secondary version: white (near black in dark mode) with the same rainbow glow and edge.
export const rainbowSecondaryClasses = cn(
  rainbowButtonClasses,
  "border border-ink/10 border-b-transparent text-ink",
  "bg-[linear-gradient(#fff,#fff),linear-gradient(#fff_50%,rgba(255,255,255,0.6)_80%,rgba(0,0,0,0)),linear-gradient(90deg,var(--rb-1),var(--rb-2),var(--rb-3),var(--rb-4),var(--rb-5))]",  // In dark mode the main button turns white, so this one goes dark.
  "dark:bg-[linear-gradient(#272727,#272727),linear-gradient(#272727_50%,rgba(39,39,39,0.6)_80%,rgba(39,39,39,0)),linear-gradient(90deg,var(--rb-1),var(--rb-2),var(--rb-3),var(--rb-4),var(--rb-5))]",
);

export function RainbowSecondaryLink({
  children,
  className,
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={cn(rainbowSecondaryClasses, className)} {...props}>
      <span className="relative z-10 inline-flex items-center gap-[inherit]">
        {children}
      </span>
    </a>
  );
}
