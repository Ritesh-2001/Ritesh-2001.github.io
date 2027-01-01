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
      "When an LLM fact-checks answers, which step is worth repeating? Re-splitting claims left 10% less noise than re-checking at equal token cost, but 76% of the error in comparing systems was consistent, so repeats can't fix it.",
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
