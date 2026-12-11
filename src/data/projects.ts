// TODO: replace these placeholders with your real projects.
// `image` is optional (file in public/projects); a glyph tile is shown otherwise.
export interface Project {
  title: string
  description: string
  link: string
  image?: string
  tech?: string[]
}

export const projects: Project[] = [
  {
    title: "Distributed Key-Value Store",
    description: "Placeholder: a replicated key-value store with leader election. Replace with a real project.",
    link: "https://github.com/Ritesh-2001/project-one",
    tech: ["Go", "Raft"],
  },
  {
    title: "Streaming Pipeline",
    description: "Placeholder: a data pipeline processing event streams. Replace with a real project.",
    link: "https://github.com/Ritesh-2001/project-two",
    tech: ["Kafka", "Spark"],
  },
  {
    title: "LLM Experiment",
    description: "Placeholder: an experiment in applying language models. Replace with a real project.",
    link: "https://github.com/Ritesh-2001/project-three",
    tech: ["Python", "PyTorch"],
  },
  {
    title: "This Website",
    description: "The site you are looking at, built with Astro, Tailwind and Motion.",
    link: "https://github.com/Ritesh-2001/portfolio",
    tech: ["Astro", "Tailwind", "Motion"],
  },
]
