const { test } = require("node:test")
const assert = require("node:assert/strict")
const { create, start, step, HZ, CUT_SPEED } = require("../src/game.js")

function play(seed = 1) {
  const s = create(seed)
  start(s)
  return s
}
function run(s, choose, maxTicks = 400) {
  for (let i = 0; i < maxTicks && s.phase === "run"; i++) step(s, choose(s))
  assert.notEqual(s.phase, "run")
}
function advance(s) {
  const wait = s.wait
  for (let i = 0; i < wait; i++) step(s, 0)
}
test("O jogo espera pelo jogador. Três tackles encerram a partida.", () => {
  const s = create()
  step(s, 1)
  assert.equal(s.phase, "ready")
  assert.equal(s.tick, 0)
  start(s)
  for (let hit = 1; hit <= 3; hit++) {
    run(s, () => 0)
    assert.equal(s.lives, 3 - hit)
    assert.equal(s.score, 0)
    assert.equal(s.phase, hit < 3 ? "hit" : "over")
    advance(s)
  }
  const ended = structuredClone(s)
  for (let i = 0; i < 100; i++) step(s, 1)
  assert.deepEqual(s, ended)
})
test("A aproximação do defensor e os cortes não mudam a velocidade de avanço.", () => {
  const a = play(),
    b = play()
  for (let i = 0; i < 55; i++) {
    step(a, 0)
    step(b, i < 16 ? 1 : -1)
    assert.equal(a.actors[0].z, b.actors[0].z)
    assert.equal(b.actors[0].z, ((i + 1) * b.speed) / HZ)
  }
  assert.ok(a.fronts[0].locked)
  assert.ok(b.actors[0].vx < 0)
})
test("Um corte escapa do primeiro marcador e uma nova corrida começa sem menu.", () => {
  const s = play()
  run(s, (s) => (s.tick >= 26 && s.tick < 38 ? 1 : 0))
  assert.equal(s.phase, "score")
  assert.equal(s.score, 1)
  assert.equal(s.tick, Math.ceil((20 * HZ) / 8.5))
  assert.equal(s.actors[0].z, 20)
  advance(s)
  assert.equal(s.phase, "run")
  assert.equal(s.length, 30)
  assert.equal(s.score, 1)
  assert.equal(s.lives, 3)
  run(s, () => 1)
  assert.equal(s.score, 1)
  assert.equal(s.lives, 2)
})
test("Ficar encostado em uma lateral não dá pontos.", () => {
  for (const d of [-1, 1]) {
    const s = play()
    run(s, () => d)
    assert.equal(s.phase, "hit")
    assert.equal(s.score, 0)
  }
})
// This small route finder gets only the defenders' committed targets, once per front.
function chooseGap(s, front) {
  const p = s.actors[0]
  let best,
    dist = Infinity
  for (let i = -21; i <= 21; i++) {
    const x = i / 4
    if (front.contacts.some((d) => Math.abs(x - d.aim) < 1.42)) continue
    if (Math.abs(x - p.x) < dist) {
      best = x
      dist = Math.abs(x - p.x)
    }
  }
  assert.ok(Number.isFinite(best))
  return best
}
test("Há caminhos livres até após atingir a velocidade máxima.", () => {
  for (let seed = 1; seed <= 50; seed++) {
    const s = play(seed)
    for (let td = 1; td <= 12; td++) {
      let target = 0,
        seen = null
      run(s, (s) => {
        const p = s.actors[0]
        const next = s.fronts.find((f) => f.z > p.z - 0.8)
        if (next?.locked && next !== seen) {
          target = chooseGap(s, next)
          seen = next
        }
        return ((target - p.x) * HZ) / CUT_SPEED
      })
      assert.equal(s.score, td, "seed " + seed + " · TD " + td)
      assert.equal(s.lives, 3)
      assert.ok(s.speed <= 11.5)
      advance(s)
    }
  }
})
