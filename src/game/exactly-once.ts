/** exactly-once: you consume a stream of payments that sometimes delivers the same one twice.
 *  Process every payment once, and let repeats fall past. */
const C = { bg: "#14171c", fg: "#f0f2f5", dim: "#a7afba", line: "#3a424d", accent: "#7ba7cf", bad: "#e58a75" }
const FONT = "'IBM Plex Mono', monospace"
const KEY_SECONDS = 7
const WIDE_SECONDS = 9
const KEY_SPEED = 850 // px per second with the arrow keys

type Kind = "pay" | "key" | "node" | "ckpt"
const LABEL = { key: "key", node: "+node", ckpt: "ckpt" }
interface Item { x: number; y: number; id: string; kind: Kind }
interface Bit { x: number; y: number; vx: number; vy: number; life: number; color: string }
interface Pop { x: number; y: number; text: string; life: number; color: string }

export class Game {
  readonly W: number
  readonly H: number
  readonly bankY: number
  score = 0
  lives = 3
  streak = 0
  taken = 0
  doubled = 0
  lost = 0
  over = false
  /** Seconds left on each power-up. */
  keyed = 0
  wide = 0
  /** Every recent payment, oldest first. The player only sees the end of this list. */
  paid: string[] = []
  items: Item[] = []
  bankX: number
  /** -1, 0 or 1 while an arrow key is held. */
  dir = 0
  time = 0
  private bits: Bit[] = []
  private pops: Pop[] = []
  private wait = 0.5
  private lastX: number
  private sincePower = 0
  private shake = 0
  private calm: boolean
  private changed: () => void

  constructor(width: number, height: number, calm: boolean, changed: () => void) {
    this.W = width
    this.H = height
    this.bankY = height - 38
    this.bankX = this.lastX = width / 2
    this.calm = calm
    this.changed = changed
  }

  get pace() { return Math.min(1, this.time / 100) }
  get combo() { return Math.min(4, 1 + Math.floor(this.streak / 8)) }
  get bankW() { return Math.max(88, this.W * 0.16) * (this.wide > 0 ? 1.7 : 1) }
  /** The visible ledger shrinks, so later repeats have to be remembered. */
  get ledger() { return this.paid.slice(this.taken < 20 ? -6 : this.taken < 45 ? -4 : -3) }
  private get speed() { return this.H / (3.9 - this.pace * 2.1) }

  moveTo(x: number) {
    this.bankX = Math.max(this.bankW / 2, Math.min(this.W - this.bankW / 2, x))
  }

  private newId(): string {
    for (;;) {
      const id = "ABCDEFHJKLMNPRTUVWXY"[Math.floor(Math.random() * 20)] + (2 + Math.floor(Math.random() * 8))
      if (!this.paid.includes(id) && !this.items.some((i) => i.id === id)) return id
    }
  }

  private spawn() {
    const gap = 1.25 - this.pace * 0.67
    this.wait = gap
    const edge = 34
    const near = (reach: number) => Math.max(edge, Math.min(this.W - edge, this.lastX + (Math.random() * 2 - 1) * reach))
    this.sincePower++
    if (this.sincePower > 13 && Math.random() < 0.3) {
      this.sincePower = 0
      const kind = this.lives < 3 && Math.random() < 0.35 ? "ckpt" : Math.random() < 0.55 ? "key" : "node"
      this.items.push({ x: near(this.W * 0.4), y: -20, id: "", kind })
      return
    }
    // repeats come from a little further back than the ledger shows, later on
    const recent = this.paid.slice(-6).filter((id) => !this.items.some((i) => i.id === id))
    if (recent.length > 1 && Math.random() < 0.3 + this.pace * 0.12) {
      // close to the last payment, where the bank is likely to be
      this.items.push({ x: near(this.W * 0.18), y: -20, id: recent[Math.floor(Math.random() * recent.length)], kind: "pay" })
      return
    }
    // always close enough to reach with the arrow keys
    this.lastX = near(Math.min(this.W, KEY_SPEED * gap * 0.8))
    this.items.push({ x: this.lastX, y: -20, id: this.newId(), kind: "pay" })
  }

  step(dt: number) {
    this.age(dt)
    if (this.over) return
    this.time += dt
    this.keyed = Math.max(0, this.keyed - dt)
    this.wide = Math.max(0, this.wide - dt)
    this.moveTo(this.bankX + this.dir * KEY_SPEED * dt)
    this.wait -= dt
    if (this.wait <= 0) this.spawn()

    const fall = this.speed * dt
    this.items = this.items.filter((i) => {
      const before = i.y + 16
      i.y += fall
      const caught = before <= this.bankY + 6 && i.y + 16 >= this.bankY && Math.abs(i.x - this.bankX) < this.bankW / 2 + 18
      if (caught) this.take(i)
      else if (i.y > this.H + 20) {
        if (i.kind === "pay" && !this.paid.includes(i.id)) {
          this.lost++
          this.hurt(i.x, `${i.id} lost`)
        }
      } else return true
      return false
    })
    if (this.over) this.items = []
  }

  private take(i: Item) {
    const y = this.bankY
    if (i.kind === "key") {
      this.keyed = KEY_SECONDS
      this.pop(i.x, y, "repeats are safe", C.fg)
    } else if (i.kind === "node") {
      this.wide = WIDE_SECONDS
      this.pop(i.x, y, "scaled out", C.fg)
    } else if (i.kind === "ckpt") {
      this.lives = Math.min(3, this.lives + 1)
      this.pop(i.x, y, "restored +1 life", C.fg)
    } else if (this.paid.includes(i.id)) {
      if (this.keyed > 0) {
        this.score += this.combo
        this.pop(i.x, y, `${i.id} skipped`, C.dim)
        this.burst(i.x, y, C.dim, 6)
      } else {
        this.doubled++
        this.hurt(i.x, `${i.id} charged twice`)
      }
      this.changed()
      return
    } else {
      const was = this.combo
      this.streak++
      this.taken++
      this.score += this.combo
      this.paid.push(i.id)
      if (this.paid.length > 40) this.paid.shift()
      this.pop(i.x, y, this.combo > was ? `combo x${this.combo}` : `+${this.combo}`, C.accent)
    }
    this.burst(i.x, y, i.kind === "pay" ? C.accent : C.fg, 10)
    this.changed()
  }

  private hurt(x: number, text: string) {
    this.streak = 0
    this.lives--
    this.shake = this.calm ? 0 : 0.3
    this.pop(x, this.bankY, text, C.bad)
    this.burst(x, this.bankY, C.bad, 16)
    if (this.lives <= 0) this.over = true
    this.changed()
  }

  private pop(x: number, y: number, text: string, color: string) {
    const half = text.length * 5.5
    this.pops.push({ x: Math.max(half, Math.min(this.W - half, x)), y: y - 30, text, color, life: 1 })
  }

  private burst(x: number, y: number, color: string, n: number) {
    if (this.calm) return
    for (let k = 0; k < n; k++) this.bits.push({ x, y, vx: (Math.random() - 0.5) * 320, vy: -60 - Math.random() * 220, life: 0.6, color })
  }

  private age(dt: number) {
    this.shake = Math.max(0, this.shake - dt)
    for (const p of this.pops) { p.life -= dt * 1.1; p.y -= 34 * dt }
    for (const b of this.bits) { b.life -= dt; b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt }
    this.pops = this.pops.filter((p) => p.life > 0)
    this.bits = this.bits.filter((b) => b.life > 0)
  }

  /** True while the end-of-round effects are still moving. */
  get lively() { return this.pops.length + this.bits.length > 0 }

  draw(c: CanvasRenderingContext2D) {
    c.fillStyle = C.bg
    c.fillRect(0, 0, this.W, this.H)
    c.save()
    if (this.shake > 0) c.translate(Math.sin(this.shake * 90) * this.shake * 18, 0)
    c.textAlign = "center"
    c.textBaseline = "middle"

    const w = this.bankW
    c.fillStyle = C.accent
    c.fillRect(this.bankX - w / 2, this.bankY, w, 12)
    if (this.keyed > 0) {
      // the outline drains as the key runs out
      c.strokeStyle = C.fg
      c.lineWidth = 2
      c.strokeRect(this.bankX - w / 2 - 5, this.bankY - 5, w + 10, 22)
      c.fillStyle = C.fg
      c.fillRect(this.bankX - w / 2, this.bankY, (w * this.keyed) / KEY_SECONDS, 12)
    }
    c.fillStyle = C.dim
    c.font = `14px ${FONT}`
    c.fillText("consumer", this.bankX, this.bankY + 27)

    for (const i of this.items) {
      const power = i.kind !== "pay"
      const text = i.kind === "pay" ? i.id : LABEL[i.kind]
      const tw = power ? 62 : 46
      c.fillStyle = power ? C.bg : C.accent
      c.fillRect(i.x - tw / 2, i.y - 16, tw, 32)
      if (power) {
        c.strokeStyle = C.fg
        c.lineWidth = 2
        c.setLineDash([5, 4])
        c.strokeRect(i.x - tw / 2, i.y - 16, tw, 32)
        c.setLineDash([])
      }
      c.fillStyle = power ? C.fg : C.bg
      c.font = `600 ${power ? 15 : 20}px ${FONT}`
      c.fillText(text, i.x, i.y + 1)
    }
    for (const b of this.bits) {
      c.globalAlpha = Math.min(1, b.life * 2.5)
      c.fillStyle = b.color
      c.fillRect(b.x - 2.5, b.y - 2.5, 5, 5)
    }
    c.font = `600 17px ${FONT}`
    for (const p of this.pops) {
      c.globalAlpha = Math.min(1, p.life * 2)
      c.fillStyle = p.color
      c.fillText(p.text, p.x, p.y)
    }
    c.restore()
    c.globalAlpha = 1
  }
}
