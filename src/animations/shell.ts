/** The small working prompt at the bottom of the page. */
const SECTIONS = ["about", "experience", "projects", "contact"]
const HELP = `go to a section:
  about, experience, projects, contact
open a link:
  github, linkedin, email, resume
clear this output:
  clear`

export function initShell() {
  const shell = document.getElementById("shell")
  const out = document.getElementById("shellOut")
  const form = document.getElementById("shellForm")
  const input = document.getElementById("shellIn") as HTMLInputElement | null
  if (!shell || !out || !form || !input) return

  const history: string[] = []
  let at = 0

  const run = (line: string): string => {
    const words = line.toLowerCase().split(/\s+/)
    const verb = words[0]
    const nav = ["cd", "cat", "ls", "open"].includes(verb)
    // "cd projects/", "cat about.md" and plain "projects" all mean the same thing
    const args = words.slice(1).filter((w) => !w.startsWith("-"))
    const target = (nav ? (args[0] ?? "") : verb).replace(/\/$|\.(md|txt|pdf)$/g, "")

    if (verb === "help") return HELP
    if (verb === "whoami") return "ritesh"
    if (verb === "sudo") return "nice try"
    if (verb === "ls" && !target) return SECTIONS.map((s) => s + "/").join("  ")
    if ((verb === "cd" && !target) || target === "~") {
      scrollTo({ top: 0 })
      return ""
    }
    if (SECTIONS.includes(target)) {
      document.getElementById(target)?.scrollIntoView()
      return ""
    }
    if (target === "email") {
      location.href = `mailto:${shell.dataset.email}`
      return ""
    }
    if (target === "resume" && !shell.dataset.resume) return "resume: not uploaded yet"
    if (target === "github" || target === "linkedin" || target === "resume") {
      open(shell.dataset[target], "_blank", "noopener")
      return `opening ${target}`
    }
    return nav ? `${verb}: ${args[0] ?? ""}: no such file or directory` : `${verb}: command not found (try help)`
  }

  const print = (text: string, dim = false) => {
    const row = document.createElement("div")
    row.textContent = text
    if (dim) row.className = "text-dim"
    out.append(row)
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault()
    const line = input.value.trim()
    input.value = ""
    if (!line) return
    history.push(line)
    at = history.length
    if (line === "clear") return out.replaceChildren()
    print(`$ ${line}`)
    const result = run(line)
    if (result) print(result, true)
  })

  input.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return
    e.preventDefault()
    at = Math.min(history.length, Math.max(0, at + (e.key === "ArrowUp" ? -1 : 1)))
    input.value = history[at] ?? ""
  })
}
