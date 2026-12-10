// Reverse-chronological.
// `summary` is one line or one short paragraph; the resume carries the rest.
// TODO: fill in real dates, descriptions and details. Dates below are placeholders.
export interface Experience {
  company: string
  role: string
  period: string
  summary: string
  url?: string
}

export const experience: Experience[] = [
  {
    company: "Visa",
    role: "Software Engineer",
    period: "20XX – Present",
    summary: "Building software for payments infrastructure.",
    url: "https://www.visa.com",
  },
  {
    company: "Standard Chartered",
    role: "Software Engineer",
    period: "20XX – 20XX",
    summary: "Software engineering on banking technology systems.",
    url: "https://www.sc.com",
  },
  {
    company: "Ericsson GAIA",
    role: "Data Science Research Intern",
    period: "20XX – 20XX",
    summary: "Data science and machine learning research with Ericsson's Global AI Accelerator.",
    url: "https://www.ericsson.com",
  },
  {
    company: "Standard Chartered",
    role: "Summer Intern",
    period: "Summer 20XX",
    summary: "Summer internship in software engineering.",
    url: "https://www.sc.com",
  },
]
