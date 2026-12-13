// One tick always represents 1/60 s. Coordinates and speeds are in yards and yards/s.
// The browser and the headless tests share this simulation.
const Game = (() => {
  const HZ = 60,
    LIVES = 3,
    EDGE = 5.5,
    CUT_SPEED = 11.7
  const LOS = 5
  // Initial alignment, in yards from the handoff. Seven on the line, four backs.
  const offense = [
    [28, "RB", 0, 0], [12, "QB", -1.5, 1.3],
    [74, "LT", -3.4, LOS], [66, "LG", -1.7, LOS], [60, "C", 0, LOS],
    [65, "RG", 1.7, LOS], [79, "RT", 3.4, LOS],
    [81, "WR", -7, LOS], [88, "TE", 5.1, LOS],
    [17, "WR", 7, 3.3], [11, "WR", -5.2, 3.1],
  ]
  const defense = [
    [90, "DE", -4, 6.5], [96, "DT", -1.2, 6.5],
    [95, "DT", 1.2, 6.5], [91, "DE", 4, 6.5],
    [54, "LB", -3.6, 9.5], [52, "LB", 0, 10], [58, "LB", 3.6, 9.5],
    [21, "CB", -6.6, 11], [23, "CB", 6.6, 11],
    [31, "SS", -2.8, 15], [32, "FS", 2.8, 17],
  ]
  const limit = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
  function random(s) {
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0
    return s.seed / 4294967296
  }
  function lineup(team, attack) {
    return team.map(([num, role, x, z]) => ({
      num, role, attack, x, z, startX: x, startZ: z, vx: 0, down: false, sign: 0, held: false,
    }))
  }
  function wave(s, z, contacts, zones) {
    const depth = s.fronts.length
    const reach = Math.min(depth ? z - s.fronts[depth - 1].z - 0.9 : 6.3, 6.3 - 1.6 * s.pressure)
    contacts.forEach((d, i) => {
      Object.assign(d, { zone: zones[i], aim: zones[i], locked: false, passed: false })
    })
    s.fronts.push({ z, reach, contacts, locked: false, depth, beaten: false })
  }
  function rush(s) {
    s.phase = "run"
    s.tick = 0
    s.wait = 0
    s.tackler = 0
    s.outcome = ""
    s.done = false
    s.pressure = Math.min(1, s.score / 8)
    s.speed = 8.5 + 3 * s.pressure
    s.length = s.score === 0 ? 20 : s.score < 4 ? 30 : 40
    const attack = lineup(offense, true)
    const defenders = lineup(defense, false)
    s.actors = [...attack, ...defenders]
    Object.assign(attack[0], { lateral: 0, cutAt: -20 })
    const side = random(s) < 0.5 ? -1 : 1
    // Guards and tackles seal the front four. The center helps on a tackle.
    s.blocks = defenders.slice(0, 4).map((d, i) => ({
      blocker: attack[[2, 3, 5, 6][i]], defender: d,
      seal: Math.sign(d.x) * (d.role === "DE" ? 4.65 : 1.05),
    }))
    s.help = s.blocks[side < 0 ? 1 : 2]
    s.fronts = []
    const shift = s.score ? (random(s) - 0.5) * 2.6 : 0
    const shell = s.score ? random(s) : 0
    const deep = shell < 0.4 ? [0, side * 4.6] : shell < 0.7 ? [-3.7, 3.7] : [-1.8, 1.8]
    // Pinch one linebacker toward the preferred gap, leaving room outside.
    const pinch = s.score && random(s) < 0.35 + s.pressure * 0.5
    const strong = random(s) < 0.65 ? Math.sign(s.tendencies[0]) || side : side
    const width = pinch ? 2.65 + random(s) * 0.65 : 4.6
    wave(s, 8.7, defenders.slice(4, 7), [
      strong < 0 ? -width : -4.6, shift * 0.65, strong > 0 ? width : 4.6,
    ])
    const corners = s.score && random(s) < 0.5
      ? [side * 1.65, -side * 4.3].sort((a, b) => a - b)
      : [-3.82 - shift, 3.82 - shift]
    wave(s, 0.5 * s.length + 4, defenders.slice(7, 9), corners)
    wave(s, s.length - (s.score ? 3 : 1.2), defenders.slice(9), deep.sort((a, b) => a - b))
  }
  function create(seed = 1) {
    const s = { seed: seed >>> 0, score: 0, lives: LIVES, tendencies: [0, 0, 0] }
    rush(s)
    s.phase = "ready"
    return s
  }
  function start(s) {
    if (s.phase === "ready") s.phase = "run"
  }
  function move(a, x, z) {
    a.vx = (x - a.x) * HZ
    a.x = x
    a.z = z
  }
  function moveBlock(s, p) {
    const contact = Math.min(1, p.z / 1.6)
    const drive = limit((p.z - 1.6) / 3.4, 0, 1)
    for (const { blocker: b, defender: d, seal } of s.blocks) {
      const x = d.startX + (seal - d.startX) * drive
      const z = LOS + 0.5 * contact + drive * (1.1 - s.pressure * 0.9)
      move(b, b.startX + (x - Math.sign(x) * 0.35 - b.startX) * contact, z)
      move(d, x, z + 1.5 - 0.65 * contact)
      b.held = d.held = contact === 1
    }
    const [, qb, , , center] = s.actors
    const help = s.help.defender
    move(center, help.x * contact, s.help.blocker.z - 0.9 * contact)
    center.held = help.held
    move(qb, qb.startX - 3 * Math.min(p.z / 6, 1), qb.startZ + p.z * 0.1)
    for (let i = 7; i < 11; i++) {
      const a = s.actors[i]
      const width = a.role === "TE" ? 5.8 : i === 10 ? 5.4 : 7.6
      move(a, a.startX + (Math.sign(a.x) * width - a.startX) * drive, a.startZ + p.z * 0.76)
    }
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
    const projection = limit(runner.x + runner.lateral * anticipation + habit * (0.35 + 0.5 * s.pressure), -EDGE, EDGE)
    const pursuit = front.contacts.reduce((a, b) =>
      Math.abs(a.zone - projection) <= Math.abs(b.zone - projection) ? a : b,
    )
    front.locked = true
    const range = 1.55 + 0.95 * s.pressure
    for (const d of front.contacts) {
      d.pursuing = s.score > 0 && d === pursuit
      const shift = d.pursuing
        ? limit((projection - d.zone) * (0.8 + s.pressure * 0.18), -range, range)
        : limit((runner.x - d.zone) * 0.46, -0.82, 0.82)
      d.aim = limit(d.zone + shift, -EDGE, EDGE)
      d.locked = true
      d.sign = Math.sign(d.aim - d.x)
    }
  }
  function defend(s, p, front) {
    const ahead = front.z - p.z
    if (ahead < -6) return
    const { reach } = front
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
      // The secondary drops from its actual alignment before breaking on the ball.
      const approach = limit((ahead - reach) / (front.z - reach), 0, 1)
      const closing = front.z + limit(ahead * 0.23, -1.2, 2.1)
      d.z = closing + (d.startZ - closing) * approach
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
    // An end can shed his block to the outside if the runner bounces too wide.
    for (const { blocker, defender } of s.blocks) {
      if (defender.role !== "DE" || Math.abs(p.z - defender.z) >= 0.65) continue
      if (Math.sign(p.x) === Math.sign(defender.x) && Math.abs(p.x) >= Math.abs(defender.x)) {
        blocker.held = defender.held = false
        finish(s, "hit", defender.num)
        return
      }
    }
    for (const f of s.fronts) {
      defend(s, p, f)
      if (s.done) return
    }
    if (p.z === s.length) finish(s, "td")
  }
  return { LOS, HZ, LIVES, EDGE, CUT_SPEED, create, start, step }
})()
if (typeof module !== "undefined") module.exports = Game
