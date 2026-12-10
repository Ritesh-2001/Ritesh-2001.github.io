# portfolio

Personal portfolio for Ritesh Ramkumar, modelled on vivCoding.github.io (design/animation reference only; the logo is original).

## Status
- Stage: building (structure, themes, sections done; content is placeholder)
- Next: fill TODOs in `src/data/*` (handles, email, dates, projects), add `public/resume.pdf`, set `site` in `astro.config.mjs`, add OG image.

## Stack
- Astro 7, TypeScript 6 (astro check does not support TS 7), Tailwind v4 (`@tailwindcss/vite`), PixiJS v8, Motion, @lucide/astro, pnpm (installed under fnm's Node).
- Hosting: GitHub Pages via `.github/workflows/deploy.yml`.

## Commands
- Setup: `eval "$(fnm env --shell zsh)" && fnm use lts-latest && pnpm install`
- Dev: `pnpm dev` / Build: `pnpm build` / Preview: `pnpm preview`

## Layout
- `src/data/`: all content (site, experience, projects)
- `src/graphics/`: engine.ts (lazy Pixi app + theme controller), waves.ts, stars.ts (ported from reference)
- `src/animations/`: hero intro + scroll reveal
- `src/components/`, `src/layouts/`, `src/pages/index.astro`

## Gotchas
- Do not put a background on `body`: it hides the negative-z background layers. Only `html` has one.
- Pixi app is destroyed (and canvas replaced) when leaving waves/stars; theme saved in localStorage `bg-theme`. Themes: waves, stars, none.
