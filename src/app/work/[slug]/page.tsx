import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { MotionVideo } from "@/components/motion-video";
import { RainbowLink } from "@/components/ui/rainbow-button";
import { email, selectedWork } from "@/lib/projects";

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
// summary → details → problem → key decisions → results → CTA → next project.
export default function CaseStudy(props: PageProps<"/work/[slug]">) {
  return (
    <main className="mx-auto flex w-full max-w-[688px] flex-col gap-14 px-4 sm:px-6 py-18 text-[15px] leading-6">
      <Link href="/" className="text-sm text-dim hover:text-ink">
        ← Paul Bassey
      </Link>
      {/* The project is read from the URL inside Suspense so navigations stay instant. */}
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <CaseStudyBody params={props.params} />
      </Suspense>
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
      <header className="flex flex-col gap-4">
        <h1 className="font-serif text-4xl leading-tight font-medium tracking-[-0.6px]">
          {project.title}
        </h1>
        <p className="text-lg leading-7 text-dim">{project.summary}</p>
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

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 text-sm sm:grid-cols-4">
        {[
          ["Role", project.role],
          ["Client", project.client],
          ["Year", project.year],
          // Until there are numbers, written case studies skip this slot.
          ...(project.story ? [] : [["Results", "[2–3 numbers]"]]),
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col">
            <dt className="text-dim">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {project.story ? (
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
        </>
      ) : (
        <>
          <Section title="The problem">
            [What was broken, for whom, and why it mattered.]
          </Section>
          <Section title="[Decision 1, written as a story headline]">
            [What you chose, what you didn’t, and why.]
          </Section>
          <Section title="[Decision 2]">[…]</Section>
          <Section title="[Decision 3]">[…]</Section>
          <Section title="Results">
            [Launch status and numbers, plus a client quote.]
          </Section>
        </>
      )}

      <div className="flex flex-col items-start gap-4 border-t border-line pt-10">
        <p className="font-serif text-2xl leading-8">
          Building something like this? Let’s talk.
        </p>
        <RainbowLink
          href={`mailto:${email}`}
          className="glow-f rounded-full px-[18px]"
        >
          Book a call
        </RainbowLink>
      </div>

      <Link
        href={`/work/${next.slug}`}
        className="flex justify-between gap-4 border-t border-line pt-6 text-sm hover:text-dim"
      >
        <span className="text-dim">Next project</span>
        <span>{next.title} →</span>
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

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-serif text-xl leading-7 font-medium">{title}</h2>
      <p className="text-dim">{children}</p>
    </section>
  );
}
