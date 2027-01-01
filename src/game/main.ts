import { Game, type Stats } from "./partition"

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const canvas = $<HTMLCanvasElement>("board")
const ctx = canvas.getContext("2d")!
const panel = $("panel")
const button = $<HTMLButtonElement>("start")
const KEY = "partition-best"

let game: Game
let playing = false
let last = 0
let owed = 0
let best = 0
// storage can be blocked, in which case the best score just lasts for this visit
try { best = Number(localStorage.getItem(KEY)) || 0 } catch {}

function show(s: Stats) {
  $("score").textContent = String(s.score)
  $("streak").textContent = String(s.streak)
  $("status").textContent = s.down >= 0 && !s.over ? `p${s.down} is down: use any other partition` : ""
  if (s.score > best) {
    best = s.score
    try { localStorage.setItem(KEY, String(best)) } catch {}
  }
  $("best").textContent = String(best)
  if (s.over) end(s)
}

function end(s: Stats) {
  playing = false
  const full = s.lag.findIndex((n) => n === Math.max(...s.lag))
  $("rules").hidden = true
  $("result").hidden = false
  $("result").textContent = `p${full} overflowed. You routed ${s.score} ${s.score === 1 ? "record" : "records"}.`
  button.textContent = "play again"
  panel.hidden = false
  button.focus({ preventScroll: true })
}

/** The world keeps its size during a round; a resize only rescales the canvas. */
function setup() {
  const box = canvas.parentElement!.getBoundingClientRect()
  const w = Math.max(300, Math.round(box.width))
  const h = Math.max(360, Math.round(box.height))
  game = new Game(w, h, show)
  const dpr = Math.min(3, devicePixelRatio || 1)
  canvas.width = w * dpr
  canvas.height = h * dpr
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  game.draw(ctx)
}

function start() {
  setup()
  show(game.stats)
  panel.hidden = true
  playing = true
  last = performance.now()
  owed = 0
  canvas.focus({ preventScroll: true })
  requestAnimationFrame(frame)
}

function frame(now: number) {
  // capped, so returning from another tab does not fast-forward the round
  owed += Math.min(100, now - last)
  last = now
  while (owed >= 1000 / 60 && playing) {
    game.step()
    owed -= 1000 / 60
  }
  game.draw(ctx)
  if (playing) requestAnimationFrame(frame)
}

function point(e: PointerEvent) {
  const r = canvas.getBoundingClientRect()
  // object-fit: contain may leave empty bands after a resize
  const k = Math.min(r.width / game.W, r.height / game.H)
  return { x: (e.clientX - r.left - (r.width - game.W * k) / 2) / k, y: (e.clientY - r.top - (r.height - game.H * k) / 2) / k }
}

canvas.addEventListener("pointerdown", (e) => {
  if (!playing || !e.isPrimary) return
  canvas.setPointerCapture(e.pointerId)
  const p = point(e)
  game.draft = { a: p, b: p }
})
canvas.addEventListener("pointermove", (e) => {
  if (game.draft && e.isPrimary) game.draft.b = point(e)
})
canvas.addEventListener("pointerup", (e) => {
  if (!game.draft || !e.isPrimary) return
  game.addRamp(game.draft.a, point(e))
  game.draft = null
})
canvas.addEventListener("pointercancel", () => (game.draft = null))
addEventListener("keydown", (e) => {
  if (!playing || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return
  e.preventDefault()
  game.nudge(e.key === "ArrowLeft" ? -1 : 1)
})
addEventListener("resize", () => {
  if (!playing && !panel.hidden && $("result").hidden) setup()
})
button.addEventListener("click", start)

$("best").textContent = String(best)
setup()
document.fonts.ready.then(() => playing || game.draw(ctx))
// for automated checks with `pnpm dev`; removed from the production build
if (import.meta.env.DEV) Object.assign(window, { game: () => game })
