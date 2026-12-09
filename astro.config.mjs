import { defineConfig } from "astro/config"
import tailwindcss from "@tailwindcss/vite"

// TODO: set `site` to https://<your-github-username>.github.io
// For a user site (<username>.github.io repo) no `base` is needed.
// For a project site, also set base: "/<repo-name>".
export default defineConfig({
  site: "https://ritesh-2001.github.io",
  vite: { plugins: [tailwindcss()] },
})
