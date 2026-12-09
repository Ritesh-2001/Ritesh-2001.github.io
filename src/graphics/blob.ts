import type { DomScene } from "./engine"
import { mousePosition } from "./engine"

/** Two blurred gradient blobs that lazily chase the pointer. Runs a rAF loop only while visible. */
export function createBlob(root: HTMLElement): DomScene {
  const blobs = [...root.querySelectorAll<HTMLElement>(".blob")]
  const pos = blobs.map(() => ({ x: innerWidth / 2, y: innerHeight / 2 }))
  const ease = [0.02, 0.012]
  let raf = 0

  const frame = () => {
    const tx = mousePosition.x < 0 ? innerWidth / 2 : mousePosition.x
    const ty = mousePosition.y < 0 ? innerHeight / 2 : mousePosition.y
    blobs.forEach((b, i) => {
      const p = pos[i]
      p.x += (tx - p.x) * ease[i]
      p.y += (ty - p.y) * ease[i]
      b.style.translate = `${p.x - b.offsetWidth / 2}px ${p.y - b.offsetHeight / 2}px`
    })
    raf = requestAnimationFrame(frame)
  }
  return {
    show() {
      root.style.visibility = "visible"
      if (!raf) raf = requestAnimationFrame(frame)
      blobs.forEach((b) => (b.style.animationPlayState = "running"))
    },
    hide() {
      cancelAnimationFrame(raf)
      raf = 0
      blobs.forEach((b) => (b.style.animationPlayState = "paused"))
    },
    destroy() {
      this.hide()
    },
  }
}
