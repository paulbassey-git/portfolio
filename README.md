# Paul Bassey — portfolio

Next.js 16 (App Router, TypeScript) + Tailwind CSS v4 + shadcn/ui, run with Bun.

```bash
bun install      # first time only
bun dev          # http://localhost:3000
bun run build    # production build
bun run lint
```

## Where things live

- `src/app/page.tsx` — homepage (direction B from the design canvas)
- `src/components/project-slider.tsx` — 3D project slider (settings from the Framer Scroll3DSlider)
- `src/components/ui/rainbow-button.tsx` — "Book a call" button
- `src/lib/projects.ts` — projects, experience, links: edit content here
- `src/app/work/[slug]/page.tsx` — case-study template
- `src/app/archive/page.tsx` — more work
- `public/images/` — avatar and covers; `src/app/fonts/` — Geist Serif

To add a cover, put the image in `public/images/` and add `cover: { src, alt }` to that project in `src/lib/projects.ts`.
