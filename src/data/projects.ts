export interface Project {
  title: string
  description: string
  link: string
  tech?: string[]
}

/** "TraceFault" -> "tracefault.md" */
export const fileName = (p: Project) => p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".md"

export const projects: Project[] = [
  {
    title: "TraceFault",
    description:
      "When can you trust a local LLM to find the step that broke an AI agent run? A benchmark of Qwen3.5 models on 73 human-annotated failures, run offline on one Mac. The best model found the exact step in 30% of them.",
    link: "https://github.com/Ritesh-2001/tracefault",
    tech: ["Python", "MLX"],
  },
  {
    title: "ClaimVariance",
    description:
      "When two LLM systems score close together, should an evaluator re-split the claims, re-check them, or test more questions? The study design is frozen and the main run is next.",
    link: "https://github.com/Ritesh-2001/claimvariance",
    tech: ["Python", "MLX"],
  },
  {
    title: "Portfolio",
    description: "This website, a work in progress. Built with Astro, Tailwind and TypeScript.",
    link: "https://github.com/Ritesh-2001/Ritesh-2001.github.io",
    tech: ["Astro", "Tailwind", "TypeScript"],
  },
]
