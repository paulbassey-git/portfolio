import { SocialIcon } from "@/components/social-icon";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import {
  RainbowLink,
  RainbowSecondaryLink,
} from "@/components/ui/rainbow-button";
import { email, experience, links } from "@/lib/projects";

export const metadata: Metadata = { title: "About — Paul Bassey" };

const x = links.find((l) => l.label === "X")?.href ?? "#";
const instagram = links.find((l) => l.label === "Instagram")?.href ?? "#";

export default function About() {
  return (
    <main className="mx-auto flex w-full max-w-[688px] flex-col gap-10 px-4 sm:px-6 py-18 text-[15px] leading-6 tracking-[-0.1px]">
      <Link data-tap href="/" className="text-sm text-dim hover:text-ink">
        ← Paul Bassey
      </Link>

      <header className="flex flex-col gap-6">
        <Image
          src="/images/avatar.jpg"
          alt="Paul Bassey"
          width={88}
          height={88}
          priority
          className="rounded-full"
        />
        <h1 className="sr-only">About Paul Bassey</h1>
      </header>

      {/* Paul's bio, in his words. */}
      <section className="flex flex-col gap-5 text-dim">
        <p className="text-ink">Hi, I’m Paul! 👋🏾</p>
        <p>
          I was born and live in Lagos, Nigeria. Early on, I joined Bloom as a
          mid-level product designer, creating UX solutions for a Web3 app that
          lets people collectively own NFTs, among other features, from 2023 to
          2024.
        </p>
        <p>
          My leadership role started in June 2025, when I joined OneStudios
          (Canada) as a senior designer, and I was promoted to lead the design
          team that August. 🚀
        </p>
        <p>
          Today I co-run OneStudios with my partner, and I’m also a senior
          designer at MadeKnowhere, an agency where we ship cool stuff. 😎
        </p>
        <p>
          My latest project is the FILOS mobile app, a pet-affinity neobank that
          blends everyday banking, rewards and custom cards with emotionally
          driven features, like per-pet sub-accounts and a first-person AI
          assistant that speaks as your pet.
        </p>
        <p>
          I consider myself a designer at heart, and I enjoy building highly
          polished products. You can find me on{" "}
          <a
            href={x}
            {...(x.startsWith("http") && {
              target: "_blank",
              rel: "noopener noreferrer",
            })}
            className="text-ink underline underline-offset-4 hover:text-dim"
          >
            X
          </a>{" "}
          and{" "}
          <a
            href={instagram}
            {...(instagram.startsWith("http") && {
              target: "_blank",
              rel: "noopener noreferrer",
            })}
            className="text-ink underline underline-offset-4 hover:text-dim"
          >
            Instagram
          </a>
          , or reach me by{" "}
          <a
            href={`mailto:${email}`}
            className="text-ink underline underline-offset-4 hover:text-dim"
          >
            email
          </a>
          .
        </p>
      </section>

      <section
        aria-labelledby="about-experience"
        className="flex flex-col gap-1 text-sm"
      >
        <h2
          id="about-experience"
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

      <div className="flex flex-wrap items-center gap-4">
        <RainbowLink
          href={`mailto:${email}?subject=Let%E2%80%99s%20talk`}
          className="glow-d rounded-full px-[18px]"
        >
          Book a call
        </RainbowLink>
        <RainbowSecondaryLink
          href="/paul-bassey-resume.pdf"
          download
          className="glow-e rounded-full px-[18px]"
        >
          Download résumé
        </RainbowSecondaryLink>
      </div>

      <footer className="flex flex-wrap justify-between gap-4 border-t border-line pt-6 text-sm">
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
    </main>
  );
}
