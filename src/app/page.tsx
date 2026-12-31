import { SocialIcon } from "@/components/social-icon";
import Image from "next/image";
import Link from "next/link";

import { ProjectSlider } from "@/components/project-slider";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  RainbowLink,
  RainbowSecondaryLink,
} from "@/components/ui/rainbow-button";
import { email, experience, links, selectedWork } from "@/lib/projects";

const column = "mx-auto w-full max-w-[688px] px-4 sm:px-6";

export default function Home() {
  return (
    <main className="flex flex-col gap-14 overflow-x-clip py-18 max-sm:pt-10 text-[15px] leading-6 tracking-[-0.1px]">
      {/* Fetch the slider covers with the page so they're ready when it starts (React moves these into <head>). */}
      {selectedWork.map((p) => (
        <link
          key={p.slug}
          rel="preload"
          as="image"
          href={p.cover?.src ?? `/images/placeholders/${p.slug}.png`}
          fetchPriority="high"
        />
      ))}
      <header className={`${column} flex flex-col gap-6`}>
        <div className="appear [--i:0] flex items-center gap-3">
          <Image
            src="/images/avatar.jpg"
            alt="Paul Bassey"
            width={44}
            height={44}
            priority
            className="size-11 shrink-0 rounded-full object-cover"
          />
          <div className="flex flex-col">
            <span className="font-semibold">Paul Bassey</span>
            <span className="text-[13px] leading-[18px] text-dim">
              Product designer based in Lagos, NG
            </span>
          </div>
          <ThemeToggle className="-mr-3 ml-auto" />
        </div>

        <h1
          data-arrows-align
          className="appear [--i:1] max-w-[560px] font-serif text-2xl leading-8 font-medium tracking-[-0.4px]"
        >
          I consider myself a designer at heart, and I enjoy building highly
          polished, intuitive brands and products for intended users.
          {/* A wider space, not a margin: it vanishes when the link wraps. */}
          <span data-arrows-skip className="[word-spacing:6px]">
            {" "}
          </span>
          <Link
            href="/about"
            className="font-mono text-[14px] font-normal tracking-normal whitespace-nowrap text-dim uppercase underline decoration-1 underline-offset-2 hover:text-ink"
          >
            More about me
          </Link>
        </h1>

        <div className="appear [--i:2] flex flex-wrap items-center gap-4">
          <RainbowLink
            href={`mailto:${email}?subject=Let%E2%80%99s%20talk`}
            className="rounded-full px-[18px]"
          >
            Book a call
          </RainbowLink>
          <RainbowSecondaryLink
            href="/paul-bassey-resume.pdf"
            download
            className="glow-b rounded-full px-[18px]"
          >
            Download résumé
          </RainbowSecondaryLink>
        </div>
      </header>

      <section
        aria-labelledby="selected-work"
        className="appear [--i:3] flex flex-col gap-3"
      >
        <ProjectSlider
          projects={selectedWork}
          headingId="selected-work"
          columnClass={column}
        />
      </section>

      <div
        id="after-work"
        className={`${column} flex scroll-mt-10 flex-col gap-14`}
      >
        <section
          aria-labelledby="experience"
          className="appear [--i:5] flex flex-col gap-1 text-sm"
        >
          <h2
            id="experience"
            className="mb-2 font-sans text-[18px] leading-6 font-semibold tracking-[-0.3px] text-ink"
          >
            Experience
          </h2>
          {experience.map((job) => (
            <div key={job.company} className="flex justify-between gap-3">
              <span>
                {job.company} <span className="text-dim">({job.role})</span>
              </span>
              <span className="text-dim">{job.years}</span>
            </div>
          ))}
        </section>

        <footer className="appear [--i:6] flex flex-wrap justify-between gap-4 border-t border-line pt-6 text-sm">
          <a href={`mailto:${email}`} className="hover:text-dim">
            {email}
          </a>
          <span className="flex flex-wrap items-center gap-5">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                aria-label={l.label}
                {...(l.href.startsWith("http") && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
                title={l.label}
                className="inline-flex text-ink hover:text-dim"
              >
                <SocialIcon name={l.label} />
              </a>
            ))}
          </span>
        </footer>
      </div>
    </main>
  );
}
