const { test } = require("node:test")
const assert = require("node:assert/strict")
const { create, start, step, action, HZ } = require("../src/game.js")

function until(s, tick, dir = 0) {
  while (s.phase === "run" && s.tick < tick) step(s, dir)
}

function approach() {
  const s = create()
  assert.equal(action(s, "spin"), false)
  start(s)
  until(s, 40)
  assert.ok(s.fronts[0].contacts[1].low)
  return s
}

test("O salto só vence o mergulho se o RB já estiver no ar", () => {
  for (const [kind, tick, expected] of [
    ["spin", 40, "hit"],
    ["arm", 48, "hit"],
    ["hurdle", 57, "hit"],
    ["hurdle", 40, "run"],
  ]) {
    const s = approach()
    until(s, tick)
    assert.ok(action(s, kind))
    until(s, 65)
    assert.equal(s.phase, expected)
    if (expected === "run") assert.equal(s.escape.kind, kind)
  }
})

test("Giro e braço vencem um contato lateral. Giro antecipado falha", () => {
  for (const [kind, tick, expected] of [
    ["arm", 85, "run"],
    ["spin", 85, "run"],
    ["spin", 74, "hit"],
  ]) {
    const s = approach()
    action(s, "hurdle")
    until(s, 60)
    until(s, 72, 1)
    until(s, tick)
    assert.ok(action(s, kind))
    assert.equal(action(s, "arm"), false)
    until(s, 106)
    assert.equal(s.phase, expected)
    if (expected === "run") {
      assert.equal(s.escape.kind, kind)
      assert.ok(s.fronts[1].contacts[1].down)
      assert.equal(s.actors[0].z, (s.tick * s.speed) / HZ)
    }
  }
})

test("O giro recarrega após o uso e a próxima corrida restaura os dribles", () => {
  const s = approach()
  action(s, "hurdle")
  until(s, 80)
  assert.ok(action(s, "spin"))
  until(s, 106)
  assert.equal(s.skill, null)
  assert.equal(action(s, "spin"), false)
  until(s, 150)
  assert.equal(s.phase, "hit")
  assert.equal(action(s, "arm"), false)
  while (s.wait) step(s, 0)
  assert.ok(action(s, "spin"))
})

test("Um cornerback ultrapassado pode alcançar o RB durante um giro tardio", () => {
  const s = approach()
  action(s, "hurdle")
  until(s, 60)
  until(s, 67, 1)
  until(s, 102)
  action(s, "spin")
  until(s, 104)
  const corner = s.fronts[1].contacts[1]
  assert.ok(corner.chasing && corner.z < s.actors[0].z)
  const z = corner.z
  until(s, 127)
  assert.ok(corner.z > z)
  assert.equal(s.tackler, corner.num)
  assert.equal(s.outcome, "first")
  assert.equal(s.series.down, 1)
})

test("Cada formação distribui os mesmos 11 defensores entre linha, linebackers e secundária", () => {
  const s = create()
  start(s)
  for (const [name, dl, lb, db, down, ball] of [
    ["4–3", 4, 3, 4, 1, 25],
    ["3–4", 3, 4, 4, 3, 33],
    ["Nickel", 4, 2, 5, 2, 28],
    ["Dime", 4, 1, 6, 2, 23],
    ["Goal Line", 5, 3, 3, 4, 34],
  ]) {
    s.series = { down, ball, goal: 35 }
    s.wait = 1
    step(s, 0)
    assert.equal(s.formation, name)
    const defenders = s.actors.filter((a) => !a.attack)
    assert.equal(s.blocks.length, dl)
    assert.equal(defenders.filter((a) => a.role === "LB").length, lb)
    assert.equal(defenders.filter((a) => ["SS", "FS", "CB"].includes(a.role)).length, db)
    assert.equal(new Set(s.blocks.map((b) => b.blocker)).size, dl)
  }
})

test("O salto não protege contra um defensor em pé", () => {
  const s = create()
  start(s)
  until(s, 26)
  until(s, 38, 1)
  until(s, 84)
  assert.ok(action(s, "hurdle"))
  until(s, 105)
  assert.equal(s.phase, "hit")
  assert.equal(s.tackler, s.fronts[1].contacts[1].num)
})
