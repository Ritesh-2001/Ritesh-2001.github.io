/** Highlights the nav link for the section currently in view. */
export function initScrollSpy() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>("#navbar .nav-link")]
  const byId = new Map(links.map((a) => [(a.getAttribute("href") ?? "").replace("#", ""), a]))
  const sections = [...byId.keys()]
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null)
  if (!sections.length) return

  let current = ""
  const activate = (id: string) => {
    if (id === current) return
    current = id
    links.forEach((a) => {
      const on = byId.get(id) === a
      a.classList.toggle("is-active", on)
      if (on) a.setAttribute("aria-current", "location")
      else a.removeAttribute("aria-current")
    })
  }

  // Active = the last section whose top has passed the 45% line of the viewport.
  // Near the bottom of the page the last section is forced, since short sections can never reach the line.
  let ticking = false
  const update = () => {
    ticking = false
    const line = scrollY + innerHeight * 0.45
    let id = sections[0].id
    for (const s of sections) if (s.offsetTop <= line) id = s.id
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) id = sections[sections.length - 1].id
    activate(id)
  }
  const onScroll = () => {
    if (!ticking) {
      ticking = true
      requestAnimationFrame(update)
    }
  }
  addEventListener("scroll", onScroll, { passive: true })
  addEventListener("resize", onScroll)
  update()
}

/** Pointer-following glow for project cards. Sets --mx / --my in px relative to the card. */
export function initSpotlight() {
  if (matchMedia("(hover: none)").matches) return
  document.querySelectorAll<HTMLElement>(".spot").forEach((el) => {
    el.addEventListener(
      "pointermove",
      (e) => {
        const r = el.getBoundingClientRect()
        el.style.setProperty("--mx", `${e.clientX - r.left}px`)
        el.style.setProperty("--my", `${e.clientY - r.top}px`)
      },
      { passive: true },
    )
  })
}
