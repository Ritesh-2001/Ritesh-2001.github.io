import { animate } from "motion"

const $ = <T extends HTMLElement | SVGElement>(id: string) => document.getElementById(id) as unknown as T

/** Hero intro: logo draws in, splits into layers, slides left while the name + links unfold. */
export async function playHeroIntro() {
  const logo = $<SVGSVGElement>("logo")
  const top = $("logoTop")
  const mid = $("logoMiddle")
  const bottom = $("logoBottom")
  const stroke = $("logoStroke")
  const sep = $("heroSep")
  const text = $("heroText")
  const title = $("heroTitle")
  const desc = $("heroDesc")
  if (!logo || !top || !mid || !bottom || !stroke || !sep || !text || !title || !desc) return

  const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1]
  const fin = (...a: { finished: Promise<unknown> }[]) => Promise.all(a.map((x) => x.finished))

  // initial state
  logo.style.visibility = "visible"
  top.style.fillOpacity = mid.style.fillOpacity = bottom.style.fillOpacity = "0"
  stroke.style.strokeDasharray = "1"
  stroke.style.strokeDashoffset = "1"
  desc.parentElement!.style.overflowY = "clip"
  title.style.transform = `translateY(calc(${text.getBoundingClientRect().height / 2}px - 50%))`

  // 1: draw the outline, fade the top layer in
  await fin(
    animate(logo, { translate: ["-50% -10px", "-50% 0px"] }, { duration: 0.5, ease }),
    animate(stroke, { strokeDashoffset: [1, 0] }, { duration: 0.6, ease }),
    animate(top, { fillOpacity: [0, 0, 1] }, { duration: 0.6, ease }),
  )
  stroke.style.strokeDashoffset = "0"
  top.style.fillOpacity = "1"

  // 2: layers fan out
  const to = (el: Element, x: number, y: number, extra: Record<string, number> = {}) =>
    animate(el, { translate: `${x}px ${y}px`, ...extra }, { duration: 0.25, ease })
  await fin(
    animate(logo, { rotate: "-3deg" }, { duration: 0.25, ease }),
    to(top, 2, -3),
    to(stroke, 2, -3),
    to(mid, -2, 3, { fillOpacity: 1 }),
    to(bottom, -5, 5, { fillOpacity: 1 }),
  )

  // 3: logo moves left, text slides in
  await fin(
    animate(logo, { left: "0%", translate: "0% 0px" }, { duration: 0.25, ease }),
    animate(
      text,
      { opacity: [0, 0, 1], transform: ["translateX(-150%) scale(0.4)", "translateX(-75%) scale(0.7)", "translateX(0) scale(1)"] },
      { duration: 0.5, ease, delay: 0 },
    ),
  )

  // 4: separator grows, name moves up, description + links drop in
  await fin(
    animate(sep, { transform: ["scaleY(0)", "scaleY(1)"] }, { duration: 0.4, ease: [0.86, 0, 0.07, 1] }),
    animate(title, { transform: "translateY(0)" }, { duration: 0.3, ease, delay: 0.1 }),
    animate(desc, { opacity: [0, 1], transform: ["translateY(-50%)", "translateY(0)"] }, { duration: 0.3, ease, delay: 0.1 }),
  )
  desc.parentElement!.style.overflowY = ""
  // hand control back to CSS so :hover rules can take over (inline styles would win otherwise)
  document.documentElement.classList.add("hero-done")
  ;[top, mid, bottom, stroke].forEach((el) => (el.style.translate = ""))
  logo.style.rotate = ""
}

/** Dim the fixed background as the hero scrolls away, so content stays readable. */
export function initBackgroundDim() {
  const overlay = document.getElementById("bgOverlay")
  if (!overlay) return
  let ticking = false
  const update = () => {
    ticking = false
    const p = Math.min(1, scrollY / (innerHeight * 0.8))
    overlay.style.opacity = String(p * 0.8)
  }
  addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    },
    { passive: true },
  )
  update()
}
