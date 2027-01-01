# portfolio

Personal portfolio for Ritesh Ramkumar, styled as a clean Linux terminal: one column, `$ command` headings, one blue accent.

## Status
- Stage: building (structure, themes, sections done; dates and email are placeholder)
- Next: fill TODOs in `src/data/*` (email, dates), add `public/resume.pdf` and set `resume` in `src/data/site.ts` (links are hidden while it is empty), set `site` in `astro.config.mjs`, add OG image.

## Stack
- Astro 7, TypeScript 6 (astro check does not support TS 7), Tailwind v4 (`@tailwindcss/vite`), pnpm (installed under fnm's Node).
- Hosting: GitHub Pages via `.github/workflows/deploy.yml`.

## Commands
- Setup: `eval "$(fnm env --shell zsh)" && fnm use lts-latest && pnpm install`
- Dev: `pnpm dev` / Build: `pnpm build` / Preview: `pnpm preview`

## Layout
- `src/data/`: all content (site, experience, projects)
- `src/animations/`: typed commands on scroll (`reveal.ts`), nav highlight (`interactions.ts`), working prompt (`shell.ts`)
- `src/game/`, `src/pages/play.astro`: the `/play` game. `partition.ts` is rules and drawing (matter-js), `main.ts` is input and score
- `src/components/`, `src/layouts/`, `src/pages/index.astro`

## Gotchas
- Do not put a background on `body`: it hides the negative-z background layers. Only `html` has one.
