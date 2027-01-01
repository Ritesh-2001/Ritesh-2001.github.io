import Matter from "matter-js"

const { Bodies, Body, Composite, Engine } = Matter

const STEP = 1000 / 60
const BIN_H = 130
const LABEL_H = 34
const BINS = 3
export const LAG_LIMIT = 5
const RAMP_LIFE = 5000
const MAX_RAMPS = 3
const COLORS = { bg: "#14171c", fg: "#f0f2f5", dim: "#a7afba", line: "#3a424d", accent: "#7ba7cf" }

interface Rec { body: Matter.Body; to: number; state: "falling" | "done" | "stuck"; bin: number; at: number; still: number }
interface Ramp { body: Matter.Body; a: Point; b: Point; born: number }
interface Point { x: number; y: number }
export interface Stats { score: number; streak: number; lag: number[]; down: number; over: boolean }

export class Game {
  readonly W: number
  readonly H: number
  readonly binTop: number
  readonly size: number
  records: Rec[] = []
  ramps: Ramp[] = []
  stats: Stats = { score: 0, streak: 0, lag: [0, 0, 0], down: -1, over: false }
  /** Ramp being drawn right now. */
  draft: { a: Point; b: Point } | null = null
  private engine = Engine.create()
  private time = 0
  private next = { x: 0, to: 0, at: 900 }
  private downUntil = 0
  private nextDown = 30000
  private onChange: (s: Stats) => void

  constructor(width: number, height: number, onChange: (s: Stats) => void) {
    this.W = width
    this.H = height
    this.size = width >= 560 ? 42 : 34
    this.onChange = onChange
    const floor = height - LABEL_H
    this.binTop = floor - BIN_H
    const fixed = { isStatic: true, friction: 0.1 }
    const walls = [
      Bodies.rectangle(width / 2, floor + 25, width + 200, 50, fixed),
      Bodies.rectangle(-25, height / 2, 50, height * 3, fixed),
      Bodies.rectangle(width + 25, height / 2, 50, height * 3, fixed),
    ]
    for (let i = 1; i < BINS; i++) {
      const x = (width / BINS) * i
      // the round cap stops records balancing on a divider
      walls.push(Bodies.rectangle(x, floor - BIN_H / 2, 6, BIN_H, fixed), Bodies.circle(x, this.binTop, 5, fixed))
    }
    Composite.add(this.engine.world, walls)
    this.plan(900)
  }

  private binAt(x: number) {
    return Math.min(BINS - 1, Math.max(0, Math.floor((x / this.W) * BINS)))
  }

  /** Chooses the next record. Most do not start above their own partition. */
  private plan(delay: number) {
    const x = this.W * (0.12 + Math.random() * 0.76)
    const to = (this.binAt(x) + (Math.random() < 0.2 ? 0 : Math.random() < 0.5 ? 1 : 2)) % BINS
    this.next = { x, to, at: this.time + delay }
  }

  addRamp(a: Point, b: Point) {
    const full = Math.hypot(b.x - a.x, b.y - a.y)
    if (full < 24 || this.stats.over) return
    b = this.clampRamp(a, b)
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    const body = Bodies.rectangle((a.x + b.x) / 2, (a.y + b.y) / 2, len, 8, {
      isStatic: true, friction: 0.01, restitution: 0.5, angle: Math.atan2(b.y - a.y, b.x - a.x),
    })
    if (this.ramps.length >= MAX_RAMPS) Composite.remove(this.engine.world, this.ramps.shift()!.body)
    this.ramps.push({ body, a, b, born: this.time })
    Composite.add(this.engine.world, body)
  }

  clampRamp(a: Point, b: Point): Point {
    const len = Math.hypot(b.x - a.x, b.y - a.y)
    const k = Math.min(1, Math.max(150, this.W * 0.3) / (len || 1))
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }
  }

  /** Keyboard control: pushes the lowest record that is still falling. */
  nudge(dir: number) {
    const target = this.records.filter((r) => r.state === "falling").sort((p, q) => q.body.position.y - p.body.position.y)[0]
    if (!target) return
    const v = target.body.velocity
    Body.setVelocity(target.body, { x: Math.max(-5, Math.min(5, v.x + dir * 2)), y: v.y })
  }

  step() {
    if (this.stats.over) return
    this.time += STEP
    const pace = Math.min(1, this.time / 120000) // hardest after two minutes
    this.engine.gravity.y = 0.16 + pace * 0.2

    if (this.time >= this.next.at) {
      const body = Bodies.rectangle(this.next.x, this.size, this.size, this.size, {
        restitution: 0.35, friction: 0.05, frictionAir: 0.008, chamfer: { radius: 3 }, angle: (Math.random() - 0.5) * 0.5,
      })
      this.records.push({ body, to: this.next.to, state: "falling", bin: -1, at: 0, still: 0 })
      Composite.add(this.engine.world, body)
      this.plan(3000 - pace * 1700)
    }
    this.failures()

    this.ramps = this.ramps.filter((r) => {
      if (this.time - r.born < RAMP_LIFE) return true
      Composite.remove(this.engine.world, r.body)
      return false
    })

    Engine.update(this.engine, STEP)
    for (const r of this.records) this.settle(r)
    this.records = this.records.filter((r) => {
      if (r.state !== "done" || this.time - r.at < 350) return true
      Composite.remove(this.engine.world, r.body)
      return false
    })
  }

  private failures() {
    if (this.stats.down >= 0 && this.time >= this.downUntil) {
      this.stats.down = -1
      this.nextDown = this.time + 22000
      this.onChange(this.stats)
    } else if (this.stats.down < 0 && this.time >= this.nextDown) {
      this.stats.down = Math.floor(Math.random() * BINS)
      this.downUntil = this.time + 9000
      this.onChange(this.stats)
    }
  }

  private settle(r: Rec) {
    if (r.state !== "falling") return
    const { x, y } = r.body.position
    if (y < this.binTop + this.size / 2) {
      // anything resting on a divider or a pile gets a push
      r.still = r.body.speed < 0.15 ? r.still + 1 : 0
      if (r.still > 90) {
        Body.setVelocity(r.body, { x: Math.random() < 0.5 ? -1.5 : 1.5, y: -1 })
        r.still = 0
      }
      return
    }
    const s = this.stats
    r.bin = this.binAt(x)
    r.at = this.time
    // while a partition is down, its records are welcome in either of the others
    const ok = r.bin !== s.down && (r.bin === r.to || r.to === s.down)
    if (ok) {
      r.state = "done"
      s.score++
      s.streak++
      if (s.streak % 5 === 0) this.clearOne()
    } else {
      r.state = "stuck"
      s.streak = 0
      s.lag[r.bin]++
      if (s.lag[r.bin] >= LAG_LIMIT) s.over = true
    }
    this.onChange(s)
  }

  /** Five in a row clears one stuck record from the fullest partition. */
  private clearOne() {
    const worst = this.stats.lag.indexOf(Math.max(...this.stats.lag))
    const r = this.records.find((q) => q.state === "stuck" && q.bin === worst)
    if (!r) return
    r.state = "done"
    r.at = this.time
    this.stats.lag[worst]--
  }

  draw(c: CanvasRenderingContext2D) {
    const { W, H, binTop } = this
    const floor = H - LABEL_H
    const binW = W / BINS
    c.fillStyle = COLORS.bg
    c.fillRect(0, 0, W, H)
    c.textAlign = "center"
    c.textBaseline = "middle"
    c.lineCap = "round"

    for (let i = 0; i < BINS; i++) {
      const down = this.stats.down === i
      if (down) {
        c.save()
        c.beginPath()
        c.rect(i * binW + 4, binTop, binW - 8, BIN_H)
        c.clip()
        c.strokeStyle = COLORS.line
        c.lineWidth = 2
        for (let x = i * binW - BIN_H; x < (i + 1) * binW; x += 14) line(c, { x, y: floor }, { x: x + BIN_H, y: binTop })
        c.restore()
      }
      const mid = (i + 0.5) * binW
      tile(c, mid - 44, floor + LABEL_H / 2 + 2, 0, i, 26)
      c.fillStyle = down ? COLORS.fg : COLORS.dim
      c.font = "14px 'IBM Plex Mono', monospace"
      c.fillText(down ? "down" : `lag ${this.stats.lag[i]}/${LAG_LIMIT}`, mid + 16, floor + LABEL_H / 2 + 3)
    }
    c.strokeStyle = COLORS.dim
    c.lineWidth = 2
    line(c, { x: 1, y: floor }, { x: W - 1, y: floor })
    for (let i = 0; i <= BINS; i++) {
      const x = Math.min(W - 1, Math.max(1, i * binW))
      line(c, { x, y: binTop }, { x, y: floor })
    }

    // the next record waits at the top so there is time to plan
    if (!this.stats.over) {
      c.globalAlpha = 0.45
      tile(c, this.next.x, this.size / 2 + 2, 0, this.next.to, this.size)
    }
    for (const r of this.ramps) {
      c.globalAlpha = Math.min(1, (RAMP_LIFE - (this.time - r.born)) / 1200)
      c.strokeStyle = COLORS.fg
      c.lineWidth = 6
      line(c, r.a, r.b)
    }
    c.globalAlpha = 1
    if (this.draft) {
      c.strokeStyle = COLORS.dim
      c.lineWidth = 3
      c.setLineDash([6, 8])
      line(c, this.draft.a, this.clampRamp(this.draft.a, this.draft.b))
      c.setLineDash([])
    }
    for (const r of this.records) {
      c.globalAlpha = r.state === "done" ? Math.max(0, 1 - (this.time - r.at) / 350) : r.state === "stuck" ? 0.55 : 1
      tile(c, r.body.position.x, r.body.position.y, r.body.angle, r.to, this.size)
    }
    c.globalAlpha = 1
  }
}

function line(c: CanvasRenderingContext2D, a: Point, b: Point) {
  c.beginPath()
  c.moveTo(a.x, a.y)
  c.lineTo(b.x, b.y)
  c.stroke()
}

/** Each partition has its own label and fill, so colour is never the only clue. */
function tile(c: CanvasRenderingContext2D, x: number, y: number, angle: number, to: number, size: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.beginPath()
  c.roundRect(-size / 2 + 1, -size / 2 + 1, size - 2, size - 2, 3)
  c.fillStyle = [COLORS.accent, COLORS.fg, COLORS.bg][to]
  c.fill()
  if (to === 2) {
    c.strokeStyle = COLORS.accent
    c.lineWidth = 2
    c.stroke()
  }
  c.fillStyle = to === 2 ? COLORS.accent : COLORS.bg
  c.font = `600 ${Math.round(size * 0.44)}px 'IBM Plex Mono', monospace`
  c.fillText(`p${to}`, 0, 1)
  c.restore()
}
