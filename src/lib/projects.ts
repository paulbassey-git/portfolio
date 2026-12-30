import type { MotionClip } from "@/components/motion-video";

import { bloom } from "./case-studies/bloom";

/** A written case study: an intro, then chapters with an image, lead paragraphs, optional clips and sub-sections. */
export type Story = {
  intro: string;
  /** One last paragraph after every chapter, styled like the intro. */
  closing?: string;
  chapters: {
    kicker?: string;
    title: string;
    image?: { src: string; alt: string };
    paragraphs: string[];
    videos?: MotionClip[];
    sections: { heading: string; paragraphs: string[]; video?: MotionClip }[];
  }[];
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  /** The kind of work, shown in the slider's tag and beside the title on More work. */
  kind: string;
  year: string;
  role: string;
  client: string;
  cover?: { src: string; alt: string };
  /** The written case study; without one the page shows the outline placeholders. */
  story?: Story;
  /** Relative slide height in the 3D slider (1–1.5, as in the Framer settings). */
  size: number;
};

export const selectedWork: Project[] = [
  {
    slug: "filos",
    title: "FILOS",
    summary: "A neobank for pet people, with an AI that speaks as your pet",
    kind: "Mobile app design",
    year: "2025",
    role: "Senior Designer",
    client: "MadeKnowhere",
    cover: {
      src: "/images/filos.webp",
      alt: "A black dog peeking over an iPhone showing the pink FILOS virtual card",
    },
    size: 1.18,
  },
  {
    slug: "settle",
    title: "Settle",
    summary: "Brand and product for housing newcomers to Canada",
    kind: "Brand & product design",
    year: "2025",
    role: "Design Lead",
    client: "OneStudios",
    cover: {
      src: "/images/settle.jpg",
      alt: "Settle door hanger with the star mark",
    },
    size: 1,
  },
  {
    slug: "litnum",
    title: "Litnum",
    summary: "Identity and app for Canada ↔ Nigeria payments",
    kind: "Brand & product design",
    year: "2025",
    role: "Design Lead",
    client: "OneStudios",
    cover: {
      src: "/images/litnum.webp",
      alt: "Litnum billboard: Connecting the world, one payment at a time",
    },
    size: 1.5,
  },
  {
    slug: "ferify",
    title: "Ferify",
    summary: "Fare estimates so commuters stop guessing",
    kind: "Mobile app design",
    year: "2025",
    role: "Product Designer",
    client: "Ferify",
    cover: {
      src: "/images/ferify.jpg",
      alt: "Ferify home screen on an iPhone",
    },
    size: 1.1,
  },
  {
    slug: "carbon",
    title: "Carbon Car Care",
    summary: "Campaigns across 20+ branches in 4 countries",
    kind: "Campaign design",
    year: "2025 – 2026",
    role: "Solo Designer",
    client: "Carbon Car Care",
    cover: {
      src: "/images/carbon-drive.webp",
      alt: "Carbon campaign: a silver and blue sports car with the line …power your drive!",
    },
    size: 1.32,
  },
  {
    slug: "bloom",
    title: "Bloom",
    summary: "Web3 product design",
    kind: "Product design",
    year: "2023 – 2024",
    role: "Product Designer",
    client: "Bloom",
    cover: {
      src: "/images/bloom.webp",
      alt: "Bloom app on an iPhone: a Buy USDT order awaiting payment",
    },
    story: bloom,
    size: 1.2,
  },
];

/** Covers Paul set on his Framer site, served from there at the width we need. */
const framer = (file: string) =>
  `https://framerusercontent.com/images/${file}?scale-down-to=1024`;

export const archive = [
  {
    title: "CapStack",
    summary: "Brand and website for business valuation",
    kind: "Brand & website design",
    year: "2026",
    cover: {
      src: framer("0b0vxJ8gEVeXk0NWsUvtetLCias.jpg"),
      alt: "Lime and black Capstack business cards on folded green card",
    },
  },
  {
    title: "Nayma",
    summary: "Fragrance and skincare identity",
    kind: "Brand identity",
    year: "2026",
    cover: {
      src: framer("hnUO4LVwdBhw31aOtH5p266q84.jpg"),
      alt: "Three Nayma hydration cream bottles in purple, pink and pearl",
    },
  },
  {
    title: "Zenyoga",
    summary: "Website design",
    kind: "Website design",
    year: "2024",
    cover: {
      src: framer("oR3roG4YXzgXDUqky3CcV4x3Q.jpg"),
      alt: "Zenyoga homepage on a laptop resting on a tan leather sofa",
    },
  },
  {
    title: "Loanspot",
    summary: "App design",
    kind: "App design",
    year: "2024",
    cover: {
      src: framer("US2OFrPhS8gebUb1k0NakG99igQ.jpg"),
      alt: "Loanspot dashboard on a laptop, with loan totals and charts",
    },
  },
];

export const experience = [
  { company: "MadeKnowhere", role: "Senior Designer", years: "2025 – Now" },
  { company: "OneStudios", role: "Design Lead", years: "2025 – 2026" },
  { company: "Carbon Car Care", role: "Solo Designer", years: "2025 – 2026" },
  { company: "Bloom", role: "Product Designer", years: "2023 – 2024" },
];

export const links = [
  { label: "X", href: "https://x.com/boydesignrr" },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/paul-bassey-a596b6156/",
  },
  { label: "Dribbble", href: "https://dribbble.com/Paulbassey" },
  { label: "Behance", href: "https://www.behance.net/paulbassey" },
  { label: "Instagram", href: "https://www.instagram.com/billionaire.desgnr/" },
];

export const email = "paulbassey255@gmail.com";
