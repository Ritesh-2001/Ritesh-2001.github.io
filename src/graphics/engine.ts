import type * as PIXI from "pixi.js"
import { animate } from "motion"
import { Vector2d } from "./utils"

export type ThemeName = "waves" | "stars" | "blob" | "none"
export const THEMES: ThemeName[] = ["waves", "stars", "blob", "none"]
const STORAGE_KEY = "bg-theme"
const FADE = 0.8

/** Last known pointer position (off-screen until the pointer moves). */
export const mousePosition = { x: -9999, y: -9999 }
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      mousePosition.x = e.clientX
      mousePosition.y = e.clientY
    },
    { passive: true },
  )
}

/** Base class for every PixiJS scene. The controller creates/destroys the app around it. */
export abstract class PixiScene {
  pixiApp!: PIXI.Application
  width = 0
  height = 0
  center = new Vector2d()
  rendered = false

  /** Called by the controller once the app exists. */
  attach(app: PIXI.Application) {
    this.pixiApp = app
    this.measure()
  }
  measure() {
    this.width = this.pixiApp.screen.width
    this.height = this.pixiApp.screen.height
    this.center.set(this.width / 2, this.height / 2)
  }
  /** Scenes with size-dependent fields can override. */
  prepare() {}
  abstract render(): void
  abstract clear(): void
  abstract resize(): void
  abstract onTick(delta: number): void
}

export interface DomScene {
  show(): void
  hide(): void
  destroy(): void
}

/**
 * Owns the canvas + PIXI application. The app is created lazily on first use,
 * and fully destroyed when switching to a non-Pixi theme so no GPU memory or
 * ticker is left behind.
 */
class BackgroundController {
  current: ThemeName | null = null
  private busy = false
  private pending: ThemeName | null = null
  private app: PIXI.Application | null = null
  private scene: PixiScene | null = null
  private tick?: (t: PIXI.Ticker) => void
  private blob?: DomScene
  private host = document.getElementById("pixiHost") as HTMLElement
  private blobEl = document.getElementById("blobBg") as HTMLElement
  private onResize = () => {
    if (!this.scene || !this.app) return
    const w = this.scene.width
    this.scene.measure()
    // ignore height-only changes (mobile URL bar) to avoid rebuilding constantly
    if (this.scene.width === w) return
    this.scene.clear()
    this.scene.prepare()
    this.scene.render()
  }
  private onVisibility = () => {
    if (!this.app) return
    if (document.hidden) this.app.ticker.stop()
    else this.app.ticker.start()
    if (this.blob) document.hidden ? this.blob.hide() : this.blob.show()
  }

  constructor() {
    window.addEventListener("resize", () => this.onResize())
    document.addEventListener("visibilitychange", this.onVisibility)
  }

  initial(): ThemeName {
    const saved = localStorage.getItem(STORAGE_KEY) as ThemeName | null
    if (saved && THEMES.includes(saved)) return saved
    // like the reference: random on first visit
    return (["waves", "stars", "blob"] as const)[Math.floor(Math.random() * 3)]
  }

  async set(name: ThemeName, persist = true) {
    if (persist) localStorage.setItem(STORAGE_KEY, name)
    document.dispatchEvent(new CustomEvent("themechange", { detail: name }))
    if (this.busy) {
      this.pending = name
      return
    }
    this.busy = true
    try {
      if (name !== this.current) {
        await this.leave()
        await this.enter(name)
        this.current = name
      }
    } finally {
      this.busy = false
    }
    if (this.pending && this.pending !== this.current) {
      const next = this.pending
      this.pending = null
      await this.set(next, false)
    }
    this.pending = null
  }

  private async leave() {
    if (this.current === "blob") {
      await animate(this.blobEl, { opacity: 0 }, { duration: FADE }).finished
      this.blob?.hide()
    } else if (this.current === "waves" || this.current === "stars") {
      const canvas = this.host.firstElementChild
      if (canvas) await animate(canvas, { opacity: 0 }, { duration: FADE }).finished
      this.destroyPixi()
    }
  }

  private async enter(name: ThemeName) {
    if (name === "blob") {
      if (!this.blob) this.blob = (await import("./blob")).createBlob(this.blobEl)
      this.blob.show()
      await animate(this.blobEl, { opacity: 1 }, { duration: FADE }).finished
    } else if (name === "waves" || name === "stars") {
      const ok = await this.startPixi(name)
      if (!ok) this.current = "none"
    }
  }

  private async startPixi(name: "waves" | "stars"): Promise<boolean> {
    try {
      const [PIXI, mod] = await Promise.all([
        import("pixi.js"),
        name === "waves" ? import("./waves") : import("./stars"),
      ])
      const canvas = document.createElement("canvas")
      canvas.className = "fixed left-0 top-0 -z-30 h-full w-full"
      canvas.style.opacity = "0"
      canvas.setAttribute("aria-hidden", "true")
      this.host.appendChild(canvas)
      const app = new PIXI.Application()
      await app.init({
        canvas,
        resizeTo: window,
        backgroundAlpha: 0,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        preference: "webgl",
      })
      this.app = app
      const scene: PixiScene = name === "waves" ? new (mod as typeof import("./waves")).WavesScene() : new (mod as typeof import("./stars")).StarsScene()
      scene.attach(app)
      scene.prepare()
      scene.render()
      scene.rendered = true
      this.scene = scene
      this.tick = (t) => scene.onTick(t.deltaTime)
      app.ticker.add(this.tick)
      if (document.hidden) app.ticker.stop()
      await animate(canvas, { opacity: 1 }, { duration: FADE }).finished
      return true
    } catch (err) {
      // No WebGL (or init failed): fall back to the static background.
      console.warn("Background disabled:", err)
      this.destroyPixi()
      return false
    }
  }

  private destroyPixi() {
    if (this.app) {
      if (this.tick) this.app.ticker.remove(this.tick)
      this.scene?.clear()
      this.app.destroy({ removeView: true }, { children: true, texture: true })
    }
    this.host.replaceChildren()
    this.app = null
    this.scene = null
  }
}

let controller: BackgroundController | null = null
export function getBackground() {
  return (controller ??= new BackgroundController())
}
