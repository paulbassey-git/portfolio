import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { archive, selectedWork } from "@/lib/projects";

export const metadata: Metadata = { title: "More work — Paul Bassey" };

type Card = {
  title: string;
  summary: string;
  kind: string;
  year: string;
  cover?: { src: string; alt: string };
};

export default function Archive() {
  return (
    <main className="mx-auto flex w-full max-w-[688px] flex-col gap-10 px-4 sm:px-6 py-18 max-sm:gap-6 max-sm:pt-10 text-[15px] leading-6">
      <Link href="/" className="text-sm text-dim hover:text-ink">
        ← Paul Bassey
      </Link>
      <h1 className="font-serif text-3xl font-medium tracking-[-0.5px]">More work</h1>
      {/* Every project, two on a row: the case studies first (linked), then the rest. */}
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
        {selectedWork.map((p, i) => (
          <li key={p.slug}>
            <Link
              href={`/work/${p.slug}`}
              className="block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
            >
              <ProjectCard project={p} eager={i < 4} />
            </Link>
          </li>
        ))}
        {archive.map((p) => (
          <li key={p.title}>
            <ProjectCard project={p} />
          </li>
        ))}
      </ul>
    </main>
  );
}

function ProjectCard({ project: p, eager }: { project: Card; eager?: boolean }) {
  return (
    <article className="group flex flex-col gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-chip">
        {p.cover && (
          <Image
            src={p.cover.src}
            alt={p.cover.alt}
            fill
            sizes="(max-width: 688px) 50vw, 308px"
            loading={eager ? "eager" : "lazy"}
            // Framer's own image server already sizes and compresses these.
            unoptimized={p.cover.src.startsWith("https://framerusercontent.com")}
            className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.06] motion-reduce:transition-none"
          />
        )}
        {/* What it is and when: on hover, or when its link has keyboard focus. */}
        <p className="pointer-events-none absolute bottom-3 left-3 flex translate-y-1.5 gap-2 rounded-full bg-paper px-2.5 py-1 font-mono text-xs leading-4 whitespace-nowrap uppercase opacity-0 ring-1 ring-ink/8 transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100 in-focus-visible:translate-y-0 in-focus-visible:opacity-100 max-sm:hidden motion-reduce:translate-y-0 motion-reduce:transition-none">
          {p.kind}
          <span aria-hidden="true" className="text-dim">
            {p.year}
          </span>
        </p>
      </div>
      <div className="flex flex-col text-sm leading-5">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-3">
          <h2 className="font-medium">{p.title}</h2>
          <span className="shrink-0 text-dim">{p.year}</span>
        </div>
        <p className="mt-1 text-pretty text-dim">{p.summary}</p>
      </div>
    </article>
  );
}
