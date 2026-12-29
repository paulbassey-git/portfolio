import type { Metadata } from "next";
import Link from "next/link";

import { archive, selectedWork } from "@/lib/projects";

export const metadata: Metadata = { title: "More work — Paul Bassey" };

export default function Archive() {
  return (
    <main className="mx-auto flex w-full max-w-[688px] flex-col gap-10 px-4 sm:px-6 py-18 max-sm:gap-6 max-sm:pt-10 text-[15px] leading-6">
      <Link href="/" className="text-sm text-dim hover:text-ink">
        ← Paul Bassey
      </Link>
      <h1 className="font-serif text-3xl font-medium tracking-[-0.5px]">More work</h1>
      <ul className="flex flex-col">
        {/* Every project: the case studies first (linked), then the rest. */}
        {selectedWork.map((p) => (
          <li key={p.slug} className="border-t border-line">
            <Link href={`/work/${p.slug}`} className="group flex justify-between gap-4 py-3">
              <span>
                <span className="group-hover:underline">{p.title}</span> <span className="text-dim">— {p.summary}</span>
              </span>
              <span className="shrink-0 text-dim">{p.year} ↗</span>
            </Link>
          </li>
        ))}
        {archive.map((p) => (
          <li key={p.title} className="flex justify-between gap-4 border-t border-line py-3">
            <span>
              {p.title} <span className="text-dim">— {p.summary}</span>
            </span>
            <span className="shrink-0 text-dim">{p.year}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
