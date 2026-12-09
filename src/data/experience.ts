// Reverse-chronological. `logo` is optional (file in public/logos); a monogram is shown otherwise.
// TODO: fill in real dates, descriptions and details. Dates below are placeholders.
export interface Experience {
  company: string
  role: string
  period: string
  summary: string
  details?: string[]
  logo?: string
  url?: string
}

export const experience: Experience[] = [
  {
    company: "Visa",
    role: "Software Engineer",
    period: "20XX – Present",
    summary: "Building software for payments infrastructure.",
    details: ["TODO: add 2–3 specifics of what you built, the scale it ran at, and the stack."],
    url: "https://www.visa.com",
  },
  {
    company: "Ericsson GAIA",
    role: "Data Science Research Intern",
    period: "20XX – 20XX",
    summary: "Data science and machine learning research with Ericsson's Global AI Accelerator.",
    details: ["TODO: add the problem you worked on, the approach and the outcome."],
    url: "https://www.ericsson.com",
  },
  {
    company: "Standard Chartered",
    role: "Software Engineer",
    period: "20XX – 20XX",
    summary: "Software engineering on banking technology systems.",
    details: ["TODO: add specifics."],
    url: "https://www.sc.com",
  },
  {
    company: "Standard Chartered",
    role: "Summer Intern",
    period: "Summer 20XX",
    summary: "Summer internship in software engineering.",
    details: ["TODO: add specifics."],
    url: "https://www.sc.com",
  },
]
