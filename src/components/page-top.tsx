import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

/** The top row of every inner page: back to the homepage, and light or dark. */
export function PageTop({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-between", className)}>
      <Link data-tap href="/" className="text-sm text-dim hover:text-ink">
        ← Paul Bassey
      </Link>
      {/* Pulled out so its icon, not its tap area, lines up with the page. */}
      <ThemeToggle className="-my-3 -mr-3" />
    </div>
  );
}
