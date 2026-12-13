// One tick always represents 1/60 s. Coordinates and speeds are in yards and yards/s.
// The browser and the headless tests share this simulation.
const Game = (() => {
  const HZ = 60,
    LIVES = 3,
    EDGE = 5.5,
    CUT_SPEED = 11.7
  const formations = [
    [-4.9, 4.9],
    [-5, 0, 5],
    [-2.7, 2.7],
    [-5.2, -1.5, 3.2],
    [-3.2, 1.5, 5.2],
    [-4.9, 1.1],
    [-1.1, 4.9],
    [-3.7, 0, 3.7],
  ]
  const limit = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
  function random(s) {
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0
    return s.seed / 4294967296
  }
  function athlete(num, x, z) {
    return { num, x, z, vx: 0, down: false, sign: 0, held: false }
  }
  function wave(s, z, pattern, n) {
    const contacts = pattern.map((x, i) => {
      // Players converge from different angles. Preserve the spacing of each front.
      const side = x === 0 ? (random(s) > 0.5 ? 1 : -1) : Math.sign(x)
      const offset =
        (n % 2 === 0 ? 1 : -1) * side * (1.1 + random(s) * 1.35) * (pattern.length === 3 ? 0.53 : 1)
      const origin = limit(x + offset, -6, 6)
      const d = athlete([21, 32, 25, 59, 94, 23, 72, 87, 33, 45, 19, 57][3 * n + i], origin, z + 2.1)
      Object.assign(d, { zone: x, startX: origin, locked: false, aim: x, passed: false })
      s.actors.push(d)
      return d
    })
    s.fronts.push({ z, contacts, locked: false, depth: n, beaten: false })
  }
  function rush(s) {
    s.phase = "run"
    s.tick = 0
    s.wait = 0
    s.tackler = 0
    s.outcome = ""
    s.done = false
    s.speed = Math.min(11.5, 8.5 + s.score * 0.35)
    s.length = s.score === 0 ? 20 : s.score < 4 ? 30 : 40
    s.actors = [{ ...athlete(28, 0, 0), lateral: 0, cutAt: -20 }]
    s.fronts = []
    const first = s.score === 0
    const lanes = s.length === 20 ? [8.7, 16.5] : s.length === 30 ? [9, 17.5, 26] : [9, 18, 27, 36]
    const m = random(s) < 0.5 ? -1 : 1
    let prev = -1
    lanes.forEach((z, n) => {
      if (first) {
        wave(s, z, n === 0 ? [0] : formations[0], n)
        return
      }
      const total = s.score < 3 ? 7 : formations.length
      let pick = Math.floor(random(s) * total)
      if (pick === prev) pick = (pick + 1) % total
      // Give each rush an edge defender so hugging one sideline isn't a strategy.
      if (n === lanes.length - 1) pick = s.score >= 3 ? 1 : 0
      prev = pick
      wave(s, z, formations[pick], n)
    })
    // #66 seals one rusher. Both are outside the live tackling fronts.
    const blockSide = first ? m : s.fronts[0].contacts[0].zone < -4 ? 1 : -1
    s.blockSide = blockSide
    const tackle = athlete(66, 2.35 * blockSide, 2.55)
    const edge = athlete(54, 4.5 * blockSide, 7.2)
    s.block = [tackle, edge]
    s.actors.push(tackle, edge)
  }
  function create(seed = 1) {
    const s = { seed: seed >>> 0, score: 0, lives: LIVES, tendencies: [0, 0, 0, 0] }
    rush(s)
    s.phase = "ready"
    return s
  }
  function start(s) {
    if (s.phase === "ready") s.phase = "run"
  }
  function moveBlock(s, p) {
    const [b, d] = s.block,
      m = s.blockSide
    const f = limit(p.z / 4.6, 0, 1)
    b.held = d.held = f === 1
    b.x = m * (2.35 + f * 1.12)
    d.x = m * (4.5 - f * 0.48)
    b.vx = b.held ? 0 : m * 2
    d.vx = b.held ? 0 : -m
    b.z = 2.55 + f * 2.45
    d.z = 7.2 - f * 1.4
  }
  function finish(s, outcome, tackler = 0) {
    s.done = true
    s.outcome = outcome
    s.tackler = tackler
    if (outcome === "td") {
      s.score++
      s.phase = "score"
      s.wait = 46
    } else {
      s.lives--
      s.phase = s.lives ? "hit" : "over"
      s.wait = s.lives ? 38 : 0
    }
  }
  function commitFront(s, runner, front) {
    // Read recent movement, never the pending input. After the first TD, the closest
    // defender pursues the projected cut while teammates contain the other gaps.
    const habit = s.tendencies[front.depth]
    const anticipation = Math.min(0.12, 0.055 + s.score * 0.012)
    const projection = limit(runner.x + runner.lateral * anticipation + habit * 0.45, -EDGE, EDGE)
    const pursuit = front.contacts.reduce((a, b) =>
      Math.abs(a.zone - projection) <= Math.abs(b.zone - projection) ? a : b,
    )
    front.locked = true
    for (const d of front.contacts) {
      d.pursuing = s.score > 0 && d === pursuit
      const shift = d.pursuing
        ? limit((projection - d.zone) * 0.78, -1.32, 1.32)
        : limit((runner.x - d.zone) * 0.46, -0.82, 0.82)
      d.aim = limit(d.zone + shift, -EDGE, EDGE)
      d.locked = true
      d.sign = Math.sign(d.aim - d.x)
    }
  }
  function defend(s, p, front) {
    const ahead = front.z - p.z
    if (ahead > 27 || ahead < -6) return
    const reach = 6.6
    if (!front.locked && ahead <= reach) commitFront(s, p, front)
    // Record only successful escapes. The next rush starts with a modest bias
    // toward the side the runner actually used at this depth.
    if (!front.beaten && ahead < -0.75) {
      front.beaten = true
      s.tendencies[front.depth] = s.tendencies[front.depth] * 0.4 + limit(p.x / 2, -1, 1) * 0.6
    }
    for (const d of front.contacts) {
      if (d.passed) continue
      const previous = d.x
      // Close downfield as well as across the field.
      d.z = front.z + limit(ahead * 0.23, -1.2, 2.1)
      const approach = limit((ahead - reach) / 9, 0, 1)
      const from = d.startX * 0.62 + d.zone * 0.38
      if (!d.locked) d.x = from + (d.startX - from) * approach
      else {
        const progress = limit(1 - ahead / reach, 0, 1)
        const lunge = d.pursuing ? progress * (2 - progress) : progress
        d.x = from + (d.aim - from) * lunge
      }
      d.vx = (d.x - previous) * HZ
      const gap = Math.abs(p.x - d.x)
      if (Math.abs(p.z - d.z) < 0.75 && gap < 1.12) {
        finish(s, "hit", d.num)
        return
      }
      if (p.z > d.z + 0.75) {
        d.passed = true
        d.passedAt = s.tick
        d.down = gap < 2.55
        d.sign = Math.sign(p.x - d.x) || 1
      }
    }
  }
  function step(s, steer) {
    if (s.wait > 0) {
      if (--s.wait === 0) rush(s)
      return
    }
    if (s.phase !== "run") return
    const p = s.actors[0]
    s.tick++
    const x = p.x
    p.x = limit(x + (limit(steer, -1, 1) * CUT_SPEED) / HZ, -EDGE, EDGE)
    const vx = (p.x - x) * HZ
    if (vx && Math.sign(p.vx) !== Math.sign(vx)) p.cutAt = s.tick
    p.vx = vx
    p.lateral += (vx - p.lateral) * 0.18
    // No time dilation or forward penalty on turns, including at the boundary.
    p.z = Math.min(s.length, (s.tick * s.speed) / HZ)
    moveBlock(s, p)
    for (const f of s.fronts) {
      defend(s, p, f)
      if (s.done) return
    }
    if (p.z === s.length) finish(s, "td")
  }
  return { HZ, LIVES, EDGE, CUT_SPEED, create, start, step }
})()
if (typeof module !== "undefined") module.exports = Game
