/** Types each section's command, then shows its output, when the command scrolls into view. */
export function initReveal() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.closest(".sec")?.classList.add("in")
        io.unobserve(e.target)
      }
    },
    // The huge top margin also reveals sections that were jumped past.
    { rootMargin: "1000000px 0px -10% 0px" },
  )
  document.querySelectorAll(".cmd").forEach((el) => io.observe(el))
}
