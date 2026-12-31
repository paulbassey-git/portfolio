import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { PageTop } from "@/components/page-top";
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
      <PageTop />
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
      </div>
      <div className="flex flex-col text-sm leading-5">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-3">
          <h2 className="text-pretty font-medium">
            {p.title} <span className="font-mono text-xs leading-5 font-normal text-dim uppercase max-sm:block max-sm:text-[11px]">
              ({p.kind})
            </span>
          </h2>
          <span className="shrink-0 text-dim">{p.year}</span>
        </div>
        {/* Skipped where it would only repeat the brackets above. */}
        {p.summary !== p.kind && (
          <p className="mt-1 text-pretty text-dim">{p.summary}</p>
        )}
      </div>
    </article>
  );
}
