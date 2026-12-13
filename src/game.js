// One tick always represents 1/60 s. Coordinates and speeds are in yards and yards/s.
// The browser and the headless tests share this simulation.
const Game = (() => {
  const HZ = 60,
    EDGE = 5.5,
    CUT_SPEED = 11.7
  const LOS = 5
  // Initial alignment, in yards from the handoff. Seven on the line, four backs.
  const offense = [
    [28, "RB", 0, 0],
    [12, "QB", -1.5, 1.3],
    [74, "LT", -3.4, LOS],
    [66, "LG", -1.7, LOS],
    [60, "C", 0, LOS],
    [65, "RG", 1.7, LOS],
    [79, "RT", 3.4, LOS],
    [81, "WR", -7, LOS],
    [88, "TE", 5.1, LOS],
    [17, "WR", 7, 3.3],
    [11, "WR", -5.2, 3.1],
  ]
  const defense = [
    [90, "DE", -4, 6.5],
    [96, "DT", -1.2, 6.5],
    [95, "DT", 1.2, 6.5],
    [91, "DE", 4, 6.5],
    [54, "LB", -3.6, 9.5],
    [52, "LB", 0, 10],
    [58, "LB", 3.6, 9.5],
    [21, "CB", -6.6, 11],
    [23, "CB", 6.6, 11],
    [31, "SS", -2.8, 15],
    [32, "FS", 2.8, 17],
  ]
  const limit = (x, lo, hi) => Math.max(lo, Math.min(hi, x))
  function random(s) {
    s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0
    return s.seed / 4294967296
  }
  function lineup(team, attack) {
    return team.map(([num, role, x, z]) => ({
      num,
      role,
      attack,
      x,
      z,
      startX: x,
      startZ: z,
      vx: 0,
      down: false,
      sign: 0,
      held: false,
    }))
  }
  function wave(s, z, contacts, zones) {
    const depth = s.fronts.length
    const reach = Math.min(
      z - 0.6,
      depth ? z - s.fronts[depth - 1].z - 0.9 : 6.3,
      6.3 - 1.6 * s.pressure,
    )
    contacts.forEach((d, i) => {
      Object.assign(d, { zone: zones[i], aim: zones[i], locked: false, passed: false })
    })
    s.fronts.push({ z, reach, contacts, locked: false, depth, beaten: false })
  }
  // Field coordinates increase from our own goal (0) to the opponent's (100).
  // The line to gain stays fixed through losses, including goal-to-go.
  function firstDown(ball) {
    return { ball, down: 1, goal: Math.min(100, ball + 10) }
  }
  function resolveDown({ ball, down, goal }, spot) {
    const gain = spot - ball
    if (spot >= 100) return { gain, outcome: "td", series: firstDown(25) }
    if (spot >= goal) return { gain, outcome: "first", series: firstDown(spot) }
    if (down === 4) return { gain, outcome: "turnover", series: { ball, down, goal } }
    return { gain, outcome: "hit", series: { ball: spot, down: down + 1, goal } }
  }
  function align(s) {
    const { down, goal, ball } = s.snap
    const needed = goal - ball
    if (goal === 100 || (down === 4 && needed <= 2)) s.formation = "Goal Line"
    else if (needed >= 12) s.formation = "Dime"
    else if (needed <= 3) s.formation = "3–4"
    else if (down >= 2) s.formation = "Nickel"
    else s.formation = s.score % 2 ? "3–4" : "4–3"
    const team = lineup(defense, false)
    function place(i, role, x, z) {
      Object.assign(team[i], { role, x, z, startX: x, startZ: z })
    }
    if (s.formation === "3–4") {
      place(1, "DT", 0, 6.5)
      place(2, "LB", 1.6, 10)
      place(5, "LB", -1.6, 10)
    } else if (s.formation === "Goal Line") {
      place(1, "DT", -2, 6.5)
      place(2, "DT", 2, 6.5)
      place(9, "DT", 0, 6.5)
      place(10, "FS", 0, 13)
    } else if (s.formation === "Nickel" || s.formation === "Dime") {
      place(4, "CB", -5, 8.5)
      if (s.formation === "Dime") place(6, "CB", 5, 8.5)
    }
    return team
  }
  const moves = {
    spin: { duration: 24, cooldown: 180 },
    hurdle: { duration: 34, cooldown: 90 },
    arm: { duration: 19, cooldown: 105 },
  }
  function action(s, kind) {
    if (s.phase !== "run" || s.skill || !Object.hasOwn(s.readyAt, kind) || s.tick < s.readyAt[kind])
      return false
    const p = s.actors[0]
    const nearest = s.actors
      .filter((d) => !d.attack && !d.down && (!d.held || d.role === "DE"))
      .sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]
    const side = Math.sign((nearest?.x ?? p.x) - p.x) || Math.sign(p.vx) || 1
    s.skill = { kind, side, start: s.tick, used: false, duration: moves[kind].duration }
    s.readyAt[kind] = s.tick + moves[kind].cooldown
    return true
  }
  function contact(s, p, d) {
    const skill = s.skill
    const age = skill && s.tick - skill.start
    const dx = d.x - p.x
    const low = d.low
    const escapes =
      skill &&
      !skill.used &&
      (low
        ? skill.kind === "hurdle" && age >= 6 && age <= 28
        : (skill.kind === "spin" &&
            age >= 3 &&
            age <= 20 &&
            (Math.abs(dx) > 0.22 || Math.abs(d.vx) > 1)) ||
          (skill.kind === "arm" &&
            age >= 2 &&
            age <= 15 &&
            dx * skill.side > (d.role === "CB" ? 0.25 : 0.42)))
    if (!escapes) return finish(s, "hit", d.num)
    s.breaks++
    skill.used = true
    d.passed = d.down = true
    d.passedAt = s.tick - (low ? 9 : 0)
    d.sign = Math.sign(dx) || skill.side
    d.chasing = false
    s.escape = { kind: skill.kind, tick: s.tick }
  }
  function chase(s, p, d) {
    const dx = p.x - d.x,
      dz = p.z - d.z
    const distance = Math.hypot(dx, dz)
    // A nearby trailer can close during a special move. Straight cuts cost no speed.
    const burst = s.skill && distance < 2.6 ? 0.32 : 0
    const pace = d.role === "CB" ? 0.93 : d.role === "LB" ? 0.89 : 0.92
    const speed = s.speed * (burst + pace + 0.07 * s.pressure)
    const stride = Math.min(1, speed / HZ / (distance || 1))
    move(d, d.x + dx * stride, d.z + dz * stride)
    if (p.z - d.z < 0.75 && Math.abs(p.x - d.x) < 0.95) contact(s, p, d)
  }
  const plays = {
    inside: ["Inside Zone", "Entre os guards", 0],
    outside: ["Outside Zone", "Abra pela direita", 1],
    power: ["Power Run", "Siga o #88 à direita", 1],
    counter: ["Counter", "Direita e volte à esquerda", -1],
    draw: ["Draw", "Espere o bote por dentro", 0],
  }
  // Called once at the handoff. The runner always stays under manual control.
  function call(s, name) {
    if (s.phase !== "run" || s.tick || s.play || !Object.hasOwn(plays, name)) return false
    s.play = name
    s.repeats = s.lastPlay === name ? Math.min(3, s.repeats + 1) : 0
    s.lastPlay = name
    const side = plays[name][2]
    const front = s.fronts[0]
    for (const block of s.blocks) {
      const d = block.defender
      if (d.role === "DE" && d.x > 0 && name === "outside") d.contained = true
      if (name === "inside" && d.role === "DT") block.seal *= 1.35
      if (name === "outside") block.seal -= 1.05
      if (name === "power" && d.x > 0) block.seal += d.role === "DE" ? 0.55 : -0.45
      if (name === "counter") block.seal += d.role === "DT" ? 0.65 : -0.3
      if (name === "draw") block.seal *= 1.16
    }
    if (name === "draw") {
      front.z += 0.9
      front.reach += 0.55
    }
    // Same initial shade for both players in a challenge, regardless of their call.
    const shade = (random(s) - 0.5) * 0.55
    for (const d of front.contacts) {
      d.zone += shade
      if (name === "counter") d.zone += 0.9
      if (name === "outside") d.zone -= 0.55
      if (name === "draw") d.zone *= 1.18
      const preferred = side * (name === "outside" ? 4.9 : 2.4)
      d.zone = limit(d.zone + limit(preferred - d.zone, -1, 1) * s.repeats * 0.48, -EDGE, EDGE)
    }
    if (name === "power") {
      s.lead = front.contacts.at(-1)
      s.lead.zone = 5.3
    }
    if (s.repeats) front.reach = Math.max(3.4, front.reach - s.repeats * 0.38)
    return true
  }
  function rush(s) {
    s.phase = "run"
    // A shorter previous play cannot change the next play's random stream.
    s.seed = (s.initialSeed + Math.imul(s.stats.carries, 0x9e3779b9)) >>> 0
    s.play = s.lead = null
    s.breaks = 0
    s.trail = []
    s.openAt = null
    s.tick = 0
    s.wait = 0
    s.tackler = 0
    s.outcome = ""
    s.done = false
    s.pressure = Math.min(1, s.score / 8)
    s.speed = 8.5 + 3 * s.pressure
    s.snap = s.series
    s.gain = 0
    s.crossed = null
    s.length = LOS + 100 - s.snap.ball
    s.marker = LOS + s.snap.goal - s.snap.ball
    const attack = lineup(offense, true)
    s.skill = s.escape = null
    s.readyAt = { spin: 0, hurdle: 0, arm: 0 }
    const defenders = align(s)
    s.actors = [...attack, ...defenders]
    Object.assign(attack[0], { lateral: 0, cutAt: -20 })
    const side = random(s) < 0.5 ? -1 : 1
    const line = defenders
      .filter((d) => d.role === "DT" || d.role === "DE")
      .sort((a, b) => a.x - b.x)
    const blockers =
      line.length === 5 ? [2, 3, 4, 5, 6] : line.length === 3 ? [2, 4, 6] : [2, 3, 5, 6]
    s.blocks = line.map((d, i) => ({
      blocker: attack[blockers[i]],
      defender: d,
      seal: Math.sign(d.x) * (d.role === "DE" ? 4.65 : line.length === 5 ? 1.55 : 1.05),
    }))
    s.help = s.blocks[line.length === 4 && side > 0 ? 2 : 1]
    s.fronts = []
    const shift = s.score ? (random(s) - 0.5) * 2.6 : 0
    const shell = s.score ? random(s) : 0
    const deep = shell < 0.4 ? [0, side * 4.6] : shell < 0.7 ? [-3.7, 3.7] : [-1.8, 1.8]
    // Pinch one linebacker toward the preferred gap, leaving room outside.
    const pinch = s.score && random(s) < 0.35 + s.pressure * 0.5
    const strong = random(s) < 0.65 ? Math.sign(s.tendencies[0]) || side : side
    const width = pinch ? 2.65 + random(s) * 0.65 : 4.6
    const short = s.snap.goal - s.snap.ball <= 3
    const blitz = short || s.snap.down === 4 || s.snap.goal === 100
    const front = blitz ? 5.35 : s.snap.down >= 3 ? 7 : 8.7
    const drop = s.formation === "Dime" ? 5 : 0
    wave(s, front, defenders.slice(4, 7), [
      strong < 0 ? -width : -4.6,
      shift * 0.65,
      strong > 0 ? width : 4.6,
    ])
    const corners =
      s.score && random(s) < 0.5
        ? [side * 1.65, -side * 4.3].sort((a, b) => a - b)
        : [-3.82 - shift, 3.82 - shift]
    // Keep coverage near the play. After all eleven are beaten, only pursuit remains.
    const middle = Math.max(front + 4, Math.min(s.length - 5, 14 + drop + 3 * s.pressure))
    const deepZ = Math.max(middle + 4, Math.min(s.length - 0.8, 18.8 + drop + 12 * s.pressure))
    if (line.length === 3) {
      wave(s, middle, [defenders[7], defenders[2], defenders[8]], [-4.4, shift, 4.4])
    } else wave(s, middle, defenders.slice(7, 9), corners)
    if (line.length === 5) wave(s, deepZ, [defenders[10]], [shift])
    else
      wave(
        s,
        deepZ,
        defenders.slice(9),
        deep.sort((a, b) => a - b),
      )
  }
  function create(seed = 1) {
    const s = {
      initialSeed: seed >>> 0,
      repeats: 0,
      stats: {
        carries: 0,
        yards: 0,
        longest: null,
        broken: 0,
        firsts: 0,
        fourth: 0,
        converted: 0,
        clean: false,
        longTD: false,
      },
      score: 0,
      points: 0,
      series: firstDown(25),
      tendencies: [0, 0, 0],
    }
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
      if (d.passed) continue
      // A runner who heads for the sideline at the handoff exposes the edge.
      if (d.role === "DE" && !d.contained && p.z < 2.7 && p.x * Math.sign(d.x) > 3.3)
        d.rushing = true
      if (d.rushing) {
        if (d.z < p.z - 0.65) {
          d.passed = true
          continue
        }
        b.held = d.held = false
        move(d, d.x + limit(p.x - d.x, -0.12, 0.12), d.z - 10.5 / HZ)
        continue
      }
      const x = d.startX + (seal - d.startX) * drive
      const push = d.role === "DT" ? 0.8 : 1.1
      const z =
        LOS +
        0.5 * contact +
        drive * (push - s.pressure * 0.9) -
        (s.play === "draw" ? contact * 0.7 : 0)
      move(b, b.startX + (x - Math.sign(x) * 0.35 - b.startX) * contact, z)
      move(d, x, z + 1.5 - 0.65 * contact)
      b.held = d.held = contact === 1
    }
    const [, qb, , , center] = s.actors
    const help = s.help.defender
    if (s.blocks.length === 4) {
      move(center, help.x * contact, s.help.blocker.z - 0.9 * contact)
      center.held = help.held
    } else if (s.blocks.length === 3) {
      for (const guard of [s.actors[3], s.actors[5]]) {
        move(guard, guard.startX * (1 - 0.38 * contact), center.z - 0.35 * contact)
        guard.held = center.held
      }
    }
    move(qb, qb.startX - 3 * Math.min(p.z / 6, 1), qb.startZ + p.z * 0.1)
    for (let i = 7; i < 11; i++) {
      const a = s.actors[i]
      if (a.role === "TE" && s.lead && !s.lead.passed) {
        const f = limit(p.z / 5, 0, 1)
        move(
          a,
          a.startX + (s.lead.x - 0.6 - a.startX) * f,
          a.startZ + (s.lead.z - 0.85 - a.startZ) * f,
        )
        a.held = f === 1 && !s.lead.passed
        continue
      }
      if (a.role === "TE" && s.lead) {
        a.held = false
        move(a, a.x, a.z + 6 / HZ)
        continue
      }
      const width = a.role === "TE" ? 5.8 : i === 10 ? 5.4 : 7.6
      move(a, a.startX + (Math.sign(a.x) * width - a.startX) * drive, a.startZ + p.z * 0.76)
    }
  }
  function finish(s, outcome, tackler = 0) {
    const spot = outcome === "td" ? 100 : s.snap.ball + Math.floor(s.actors[0].z - LOS)
    const result = resolveDown(s.snap, spot)
    Object.assign(s, result, { done: true, tackler })
    const stats = s.stats
    stats.carries++
    stats.yards += result.gain
    stats.longest = Math.max(stats.longest ?? -Infinity, result.gain)
    stats.broken += s.breaks
    if (result.outcome === "first") stats.firsts++
    if (s.snap.down === 4) {
      stats.fourth++
      if (result.outcome !== "turnover") stats.converted++
    }
    if (result.outcome === "td") {
      stats.longTD ||= result.gain >= 75
      stats.clean ||= !s.breaks
      s.score++
      s.points += 7
      s.phase = "score"
      s.wait = 64
    } else {
      s.phase = result.outcome === "turnover" ? "over" : "hit"
      s.wait = s.phase === "over" ? 0 : 60
    }
  }
  function commitFront(s, runner, front) {
    // Read recent movement, never the pending input. After the first TD, the closest
    // defender pursues the projected cut while teammates contain the other gaps.
    const habit = s.tendencies[front.depth]
    const anticipation = Math.min(0.12, 0.055 + s.score * 0.012)
    const projection = limit(
      runner.x + runner.lateral * anticipation + habit * (0.35 + 0.5 * s.pressure),
      -EDGE,
      EDGE,
    )
    const pursuit = front.contacts.reduce((a, b) =>
      Math.abs(a.zone - projection) <= Math.abs(b.zone - projection) ? a : b,
    )
    front.locked = true
    pursuit.low = s.score ? random(s) < 0.24 + s.pressure * 0.2 : front.depth === 0
    for (const d of front.contacts) {
      d.pursuing = s.score > 0 && d === pursuit
      const range = 1.55 + 0.95 * s.pressure + (d.role === "CB" ? 0.35 : 0)
      const read = d.role === "LB" ? 0.12 * runner.lateral : 0
      const shift = d.pursuing
        ? limit((projection + read - d.zone) * (0.8 + s.pressure * 0.18), -range, range)
        : limit((runner.x - d.zone) * 0.46, -0.82, 0.82)
      d.aim = limit(d.zone + shift, -EDGE, EDGE)
      if (d === s.lead && !s.repeats) d.aim = 5.35
      if (
        s.play === "inside" &&
        d.role === "LB" &&
        d.zone !== 0 &&
        !d.pursuing &&
        Math.abs(d.zone) > 3
      )
        d.aim = limit(d.aim + Math.sign(d.zone) * 0.25, -EDGE, EDGE)
      d.locked = true
      d.sign = Math.sign(d.aim - d.x)
    }
  }
  function defend(s, p, front) {
    const ahead = front.z - p.z

    const { reach } = front
    if (!front.locked && ahead <= reach) commitFront(s, p, front)
    // Record only successful escapes. The next rush starts with a modest bias
    // toward the side the runner actually used at this depth.
    if (!front.beaten && ahead < -0.75) {
      front.beaten = true
      s.tendencies[front.depth] = s.tendencies[front.depth] * 0.4 + limit(p.x / 2, -1, 1) * 0.6
    }
    for (const d of front.contacts) {
      if (d.passed) {
        if (d.chasing) chase(s, p, d)
        if (s.done) return
        continue
      }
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
        const safety = d.role === "SS" || d.role === "FS"
        const lunge = d.pursuing || safety ? progress * (2 - progress) : progress
        d.x = from + (d.aim - from) * lunge
      }
      d.vx = (d.x - previous) * HZ
      const gap = Math.abs(p.x - d.x)
      if (Math.abs(p.z - d.z) < 0.75 && gap < 1.12) {
        contact(s, p, d)
        if (s.done) return
        continue
      }
      if (p.z > d.z + 0.75) {
        d.passed = true
        d.passedAt = s.tick
        d.down = !!d.low
        if (d.down) d.passedAt -= 9
        d.chasing = !d.down && gap < 2.5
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
    if (s.skill && s.tick - s.skill.start >= s.skill.duration) s.skill = null
    const x = p.x
    p.x = limit(x + (limit(steer, -1, 1) * CUT_SPEED) / HZ, -EDGE, EDGE)
    const vx = (p.x - x) * HZ
    if (vx && Math.sign(p.vx) !== Math.sign(vx)) p.cutAt = s.tick
    p.vx = vx
    p.lateral += (vx - p.lateral) * 0.18
    // No time dilation or forward penalty on turns, including at the boundary.
    p.z = Math.min(s.length, (s.tick * s.speed) / HZ)
    if (s.tick % 4 === 0) {
      s.trail.push({ x: p.x, z: p.z })
      if (s.trail.length > 12) s.trail.shift()
    }
    if (p.z >= s.length) return finish(s, "td")
    if (s.crossed === null && p.z >= s.marker) s.crossed = s.tick
    moveBlock(s, p)
    // An end can shed his block to the outside if the runner bounces too wide.
    for (const { blocker, defender } of s.blocks) {
      if (
        defender.contained ||
        defender.passed ||
        defender.role !== "DE" ||
        Math.abs(p.z - defender.z) >= 0.65
      )
        continue
      if (
        defender.rushing
          ? Math.abs(p.x - defender.x) < 1.12
          : Math.sign(p.x) === Math.sign(defender.x) && Math.abs(p.x) >= Math.abs(defender.x)
      ) {
        blocker.held = defender.held = false
        contact(s, p, defender)
        if (s.done) return
      }
    }
    for (const f of s.fronts) {
      defend(s, p, f)
      if (s.done) return
    }
    if (s.openAt === null && s.fronts.every((f) => f.beaten)) s.openAt = s.tick
  }
  return { plays, call, LOS, HZ, resolveDown, EDGE, CUT_SPEED, moves, action, create, start, step }
})()
if (typeof module !== "undefined") module.exports = Game
