"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

import { pageColor, themeKey } from "@/lib/theme";
import { cn } from "@/lib/utils";

const isDark = () => document.documentElement.classList.contains("dark");

const saved = () => {
  try {
    return localStorage.getItem(themeKey);
  } catch {
    return null; // private browsing can refuse storage
  }
};

const apply = (dark: boolean) =>
  document.documentElement.classList.toggle("dark", dark);

/** Follows the class on <html>, and the device until a visitor picks a mode. */
function subscribe(onChange: () => void) {
  const watch = new MutationObserver(onChange);
  watch.observe(document.documentElement, { attributeFilter: ["class"] });
  const device = window.matchMedia("(prefers-color-scheme: dark)");
  const follow = () => {
    if (!saved()) apply(device.matches);
  };
  device.addEventListener("change", follow);
  return () => {
    watch.disconnect();
    device.removeEventListener("change", follow);
  };
}

export function ThemeToggle({ className }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  useEffect(() => {
    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((m) => (m.content = dark ? pageColor.dark : pageColor.light));
  }, [dark]);

  const toggle = () => {
    const next = !isDark();
    try {
      localStorage.setItem(themeKey, next ? "dark" : "light");
    } catch {}
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // One soft cross-fade of the whole page, where the browser can do it.
    if (document.startViewTransition && !still)
      document.startViewTransition(() => {
        apply(next);
      });
    else apply(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={cn(
        "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink hover:text-dim focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ink",
        className,
      )}
    >
      {/* Both are in the page; the mode decides which one shows. */}
      <Moon aria-hidden="true" className="size-5 dark:hidden" strokeWidth={1.5} />
      <Sun aria-hidden="true" className="hidden size-5 dark:block" strokeWidth={1.5} />
    </button>
  );
}
