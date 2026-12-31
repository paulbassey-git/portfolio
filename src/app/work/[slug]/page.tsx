import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Lounger } from "@/components/lounger";
import { MotionVideo } from "@/components/motion-video";
import { PageTop } from "@/components/page-top";
import {
  RainbowLink,
  rainbowSecondaryClasses,
} from "@/components/ui/rainbow-button";
import { email, selectedWork } from "@/lib/projects";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return selectedWork.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/work/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = selectedWork.find((p) => p.slug === slug);
  return { title: project ? `${project.title} — Paul Bassey` : "Paul Bassey" };
}

// Case-study template, following the approved outline:
// summary → details → the written story → CTA → next project.
export default function CaseStudy(props: PageProps<"/work/[slug]">) {
  return (
    // Clipped at the screen edge: the drawing turns and flies past the column.
    <main className="w-full overflow-x-clip">
      <div className="mx-auto flex w-full max-w-[688px] flex-col gap-14 px-4 sm:px-6 py-18 max-sm:gap-10 max-sm:pt-10 text-[15px] leading-6">
        <PageTop className="max-sm:-mb-4" />
        {/* The project is read from the URL inside Suspense so navigations stay instant. */}
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <CaseStudyBody params={props.params} />
        </Suspense>
      </div>
    </main>
  );
}

async function CaseStudyBody({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = selectedWork.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = selectedWork[index];
  const next = selectedWork[(index + 1) % selectedWork.length];

  return (
    <>
      {/* On phones the title, cover and details sit closer, as one group. */}
      <div className="flex flex-col gap-6 sm:gap-14">
        <header className="flex flex-col gap-2">
          <h1 className="font-serif text-4xl leading-tight font-medium tracking-[-0.6px]">
            {project.title}
          </h1>
          <p className="font-mono text-[14px] leading-5 text-balance text-dim uppercase">
            {project.summary}
          </p>
        </header>

        {project.cover ? (
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-chip">
            <Image
              src={project.cover.src}
              alt={project.cover.alt}
              fill
              sizes="(max-width: 688px) 100vw, 640px"
              className="object-cover"
              priority
            />
          </div>
        ) : (
          <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-chip text-sm text-dim">
            Cover coming soon
          </div>
        )}

        <dl className="grid grid-cols-[auto_auto_auto] justify-between gap-x-3 text-sm sm:grid-cols-4 sm:justify-normal sm:gap-x-6">
          {[
            ["Role", project.role],
            ["Client", project.client],
            ["Year", project.year],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col">
              <dt className="text-dim">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Projects without a written story yet show just the header, cover and details. */}
      {project.story && (
        <>
          <p className="font-serif text-xl leading-8">{project.story.intro}</p>
          {project.story.chapters.map((c) => (
            <article key={c.title} className="flex flex-col gap-8">
              {c.image && (
                <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-chip">
                  <Image
                    src={c.image.src}
                    alt={c.image.alt}
                    fill
                    sizes="(max-width: 688px) 100vw, 640px"
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex flex-col gap-3">
                <header className="flex flex-col gap-2">
                  {c.kicker && <p className="text-sm text-dim">{c.kicker}</p>}
                  <h2 className="font-serif text-2xl leading-8 font-medium tracking-[-0.3px]">
                    {c.title}
                  </h2>
                </header>
                <Paragraphs items={c.paragraphs} />
              </div>
              {c.videos?.map((v) => <MotionVideo key={v.src} {...v} />)}
              {c.sections.map((s) => (
                <section key={s.heading} className="flex flex-col gap-8">
                  <div className="flex flex-col gap-3">
                    <h3 className="font-serif text-2xl leading-8 font-medium tracking-[-0.3px]">
                      {s.heading}
                    </h3>
                    <Paragraphs items={s.paragraphs} />
                  </div>
                  {s.video && <MotionVideo {...s.video} />}
                </section>
              ))}
            </article>
          ))}
          {project.story.closing && (
            <p className="font-serif text-xl leading-8">
              {project.story.closing}
            </p>
          )}
        </>
      )}

      {/* Paul's drawing (the homepage's lounging reader) sits on the top line. */}
      <section className="relative mt-16 flex flex-col gap-6 border-t border-ink pt-10">
        <Lounger ending />
        <div className="flex flex-col gap-2">
          {/* Geist Serif comes in one weight, so a hairline stroke makes it bold. */}
          <h2 className="font-serif text-2xl leading-8 font-medium [-webkit-text-stroke:0.6px_currentColor] tracking-[-0.3px] sm:text-[28px] sm:leading-9 sm:tracking-[-0.4px]">
            Got a wild idea? I’m all ears.
          </h2>
          <p className="max-w-[460px] text-dim">
            Bring the messy version: a rough sketch, a voice note,{" "}
            <br className="max-sm:hidden" />
            half a thought. We’ll figure out the rest together.
          </p>
        </div>
        <div className="flex flex-wrap gap-4">
          <RainbowLink
            href={`mailto:${email}`}
            className="glow-f rounded-full px-[18px]"
          >
            Book a call
          </RainbowLink>
          <Link
            href="/archive"
            className={cn(
              rainbowSecondaryClasses,
              "glow-b rounded-full px-[18px]",
            )}
          >
            <span className="relative z-10">See all works</span>
          </Link>
        </div>
      </section>

      <Link
        href={`/work/${next.slug}`}
        className="group flex items-start justify-between gap-6 border-t border-line pt-6"
      >
        {/* Lifted so the letters, not the line box, meet the top of the image. */}
        <span className="-mt-[5px] flex flex-col gap-1">
          <span className="text-sm text-dim">Next project</span>
          <span className="font-serif text-2xl leading-8 font-medium tracking-[-0.3px]">
            {next.title}{" "}
            {/* The back link's chevron, turned round and sized to the title. */}
            <svg
              width="22"
              height="22"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="-ml-1 inline-block align-[-4px] transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            >
              <path d="m6 3 5 5-5 5" />
            </svg>
          </span>
        </span>
        {next.cover && (
          <span className="relative block aspect-[3/2] w-32 shrink-0 overflow-hidden rounded-lg bg-chip sm:w-44">
            <Image
              src={next.cover.src}
              alt=""
              fill
              sizes="(max-width: 639px) 128px, 176px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          </span>
        )}
      </Link>
    </>
  );
}

function Paragraphs({ items }: { items: string[] }) {
  return (
    <div className="flex flex-col gap-4 text-ink/80">
      {items.map((p) => (
        <p key={p.slice(0, 40)}>{p}</p>
      ))}
    </div>
  );
}
