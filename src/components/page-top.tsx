import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

/** The top row of every inner page: back to the homepage, and light or dark. */
export function PageTop({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <Link
        data-tap
        href="/"
        className="inline-flex items-center gap-1 text-sm text-dim hover:text-ink"
      >
        {/* The slider's chevron, a touch heavier beside text. The negative
            margin lines its tip up with the page's left edge. */}
        <svg
          width="18"
          height="18"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="-ml-[5px] shrink-0"
        >
          <path d="m10 3-5 5 5 5" />
        </svg>
        Paul Bassey
      </Link>
      {/* Pulled out so its icon, not its tap area, lines up with the page. */}
      <ThemeToggle className="-my-3 -mr-3" />
    </div>
  );
}
