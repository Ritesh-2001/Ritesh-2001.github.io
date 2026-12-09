/** Scroll-triggered reveals: adds `.in` to .rw (words) / .rblock (blocks) / heading icons when they enter view. */
export function initReveal() {
  const targets = document.querySelectorAll<HTMLElement>(".rw, .rblock, .icon-wave, .icon-bop")
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("in")
          io.unobserve(e.target)
        }
      }
    },
    { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
  )
  targets.forEach((t) => io.observe(t))
}
