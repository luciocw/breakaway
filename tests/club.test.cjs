const { test } = require("node:test")
const assert = require("node:assert/strict")
const Challenge = require("../src/challenge.js")
const Game = require("../src/game.js")

function start(play, seed = 1234) {
  const s = Game.create(seed)
  Game.start(s)
  assert.ok(Game.call(s, play))
  return s
}
function stepUntilEnd(s, move = () => 0) {
  for (let i = 0; i < 750 && !s.done; i++) Game.step(s, move(i))
  assert.ok(s.done)
}
test("O desafio vira à meia-noite em Brasília e não depende do fuso do aparelho", () => {
  const before = Challenge.daily(new Date("2026-07-01T02:59:59Z"))
  const after = Challenge.daily(new Date("2026-07-01T03:00:00Z"))
  assert.equal(before.key, "2026-06-30")
  assert.equal(after.key, "2026-07-01")
  assert.notEqual(before.seed, after.seed)
  assert.deepEqual(after, Challenge.daily(new Date("2026-07-01T23:00:00Z")))
})
test("Revanche reproduz a semente, o clima e a rota sem aceitar dados fora do formato", () => {
  const seed = 4294967295,
    conditions = "001122",
    path = [0, 1.8, -5.5, 5.5].map(Challenge.sample).join("")
  const hash = "#" + Challenge.encode(seed, conditions, 2, 163, 3, path)
  assert.deepEqual(Challenge.decode(hash), {
    seed,
    conditions,
    score: 2,
    yards: 163,
    carry: 3,
    path,
  })
  assert.ok(Math.abs(Challenge.ghost(path, 4) - 1.8) < 0.1)
  assert.equal(Challenge.ghost(path, 10), 0)
  assert.equal(Challenge.ghost(path, 16), null)
  for (const h of [
    "#r1.5.99.1.0.1.a",
    hash + "?",
    hash + "a".repeat(220),
    "#r1.4294967296.00.0.0.1.abc",
  ])
    assert.equal(Challenge.decode(h), null)
  assert.ok(Challenge.compare({ score: 1, yards: 75 }, { score: 0, yards: 79 }) > 0)
  assert.ok(Challenge.compare({ score: 1, yards: 75 }, { score: 1, yards: 76 }) < 0)
})
test("Cada chamada muda os bloqueios. A defesa reage a uma repetição", () => {
  const layouts = new Set()
  for (const play of Object.keys(Game.plays)) {
    const s = start(play)
    assert.equal(Game.call(s, "inside"), false)
    layouts.add(s.blocks.map((b) => b.seal).join(","))
    assert.equal(s.actors.length, 22)
    stepUntilEnd(s)
    assert.equal(s.stats.carries, 1)
    while (s.wait) Game.step(s, 0)
    const fresh = structuredClone(s)
    fresh.lastPlay = null
    Game.call(fresh, play)
    const reach = fresh.fronts[0].reach
    assert.ok(Game.call(s, play))
    assert.equal(s.repeats, 1)
    assert.ok(s.fronts[0].reach < reach)
  }
  assert.equal(layouts.size, 5)
})
test("Outside Zone protege a saída pela direita, Power desloca o tight end", () => {
  const inside = start("inside"),
    outside = start("outside"),
    power = start("power")
  for (let i = 0; i < 40; i++) {
    Game.step(inside, 1)
    Game.step(outside, 1)
    Game.step(power, 0)
  }
  assert.equal(inside.outcome, "hit")
  assert.equal(outside.phase, "run")
  assert.equal(power.actors.find((a) => a.role === "TE").held, true)
})
test("Comandos iguais reproduzem a corrida e o boletim de 75 jardas", () => {
  const a = start("inside"),
    b = structuredClone(a)
  for (const s of [a, b])
    stepUntilEnd(s, (i) =>
      i >= 26 && i < 38 ? 1 : i >= 80 && i < 92 ? -1 : i >= 109 && i < 121 ? 1 : 0,
    )
  assert.deepEqual(a, b)
  assert.equal(a.stats.longest, 75)
  assert.equal(a.stats.yards, 75)
  assert.equal(a.stats.carries, 1)
  assert.equal(a.score, 1)
  assert.equal(Challenge.awards[0][3](a), true)
  assert.equal(Challenge.awards[4][3](a), true)
  assert.ok(a.openAt > 0)
})
test("Quarta descida entra uma única vez nas estatísticas", () => {
  const s = start("inside")
  s.series = { down: 4, ball: 99, goal: 100 }
  s.wait = 1
  Game.step(s, 0)
  Game.call(s, "inside")
  stepUntilEnd(s, (i) => (i >= 12 && i < 24 ? 1 : 0))
  assert.equal(s.stats.fourth, 1)
  assert.equal(s.stats.converted, 1)
  assert.equal(Challenge.summary(s).rows.at(-1)[1], "1/1")
  while (s.wait) Game.step(s, 0)
  assert.equal(s.stats.carries, 1)
})
