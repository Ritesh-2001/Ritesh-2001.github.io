import { Game } from "./exactly-once"

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const canvas = $<HTMLCanvasElement>("board")
const ctx = canvas.getContext("2d")!
const panel = $("panel")
const button = $<HTMLButtonElement>("start")
const pauseButton = $<HTMLButtonElement>("pause")
const KEY = "exactly-once-best"
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches

let game: Game
let state: "ready" | "playing" | "paused" | "over" = "ready"
let last = 0
let best = 0
const held = new Set<string>()
// storage can be blocked, in which case the best score just lasts for this visit
try { best = Number(localStorage.getItem(KEY)) || 0 } catch {}

function show() {
  $("score").textContent = String(game.score)
  $("combo").textContent = `x${game.combo}`
  $("lives").textContent = String(game.lives)
  $("ledger").textContent = game.ledger.join(" ") || "empty"
  if (game.score > best) {
    best = game.score
    try { localStorage.setItem(KEY, String(best)) } catch {}
  }
  $("best").textContent = String(best)
  if (game.over) {
    const n = (count: number, text: string) => `${count} ${text}`
    message(`Game over. ${n(game.taken, game.taken === 1 ? "payment" : "payments")} processed once, ${n(game.doubled, "charged twice")}, ${n(game.lost, "lost")}.`, "play again")
    $("lesson").hidden = false
    state = "over"
  }
}

function message(text: string, action: string) {
  $("rules").hidden = true
  $("lesson").hidden = true
  $("result").hidden = false
  $("result").textContent = text
  button.textContent = action
  panel.hidden = false
  pauseButton.disabled = true
  held.clear()
  game.dir = 0
  // a short delay, so a key still held from play does not press the button
  setTimeout(() => button.focus({ preventScroll: true }), 400)
}

/** The world keeps its size during a round; a resize only rescales the canvas. */
function setup() {
  const box = canvas.parentElement!.getBoundingClientRect()
  const w = Math.max(300, Math.round(box.width))
  const h = Math.max(320, Math.round(box.height))
  game = new Game(w, h, calm, show)
  const dpr = Math.min(3, devicePixelRatio || 1)
  canvas.width = w * dpr
  canvas.height = h * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  game.draw(ctx)
}

function play() {
  if (state !== "paused") {
    setup()
    show()
  }
  state = "playing"
  panel.hidden = true
  pauseButton.disabled = false
  canvas.focus({ preventScroll: true })
  last = performance.now()
  requestAnimationFrame(frame)
}

function pause() {
  if (state !== "playing") return
  state = "paused"
  message("Paused.", "resume")
}

function frame(now: number) {
  if (state === "paused") return
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  game.step(dt)
  game.draw(ctx)
  if (state === "playing" || game.lively) requestAnimationFrame(frame)
}

function follow(e: PointerEvent) {
  if (state !== "playing" || !e.isPrimary) return
  const r = canvas.getBoundingClientRect()
  const k = Math.min(r.width / game.W, r.height / game.H)
  game.moveTo((e.clientX - r.left - (r.width - game.W * k) / 2) / k)
}
canvas.addEventListener("pointerdown", follow)
addEventListener("pointermove", follow)

const DIRS: Record<string, number> = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }
function steer() {
  game.dir = Math.sign([...held].reduce((sum, k) => sum + DIRS[k], 0))
}
addEventListener("keydown", (e) => {
  if (e.key === "Escape" || e.key === "p") return pause()
  if (state !== "playing" || !(e.key in DIRS) || e.metaKey || e.ctrlKey || e.altKey) return
  e.preventDefault()
  held.add(e.key)
  steer()
})
addEventListener("keyup", (e) => {
  if (held.delete(e.key)) steer()
})
addEventListener("blur", pause)
document.addEventListener("visibilitychange", () => document.hidden && pause())
addEventListener("resize", () => state === "ready" && setup())
button.addEventListener("click", play)
pauseButton.addEventListener("click", pause)

$("best").textContent = String(best)
setup()
document.fonts.ready.then(() => state === "ready" && game.draw(ctx))
// for automated checks with `pnpm dev`; removed from the production build
if (import.meta.env.DEV) Object.assign(window, { game: () => game })
