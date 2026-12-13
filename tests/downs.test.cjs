const { test } = require("node:test")
const assert = require("node:assert/strict")
const { create, start, step, resolveDown } = require("../src/game.js")

test("Ganhos de 4 e 3, perda de 2 e ganho de 8 renovam a série na própria 38", () => {
  let series = create().series
  assert.deepEqual(series, { ball: 25, down: 1, goal: 35 })
  for (const [spot, gain, down, goal] of [
    [29, 4, 2, 35],
    [32, 3, 3, 35],
    [30, -2, 4, 35],
    [38, 8, 1, 48],
  ]) {
    const result = resolveDown(series, spot)
    assert.equal(result.gain, gain)
    assert.equal(result.outcome, down === 1 ? "first" : "hit")
    series = result.series
    assert.deepEqual(series, { ball: spot, down, goal })
  }
})

test("Na quarta descida basta chegar à linha. Uma jarda a menos encerra a partida", () => {
  const fourth = { ball: 46, goal: 50, down: 4 }
  assert.equal(resolveDown(fourth, 49).outcome, "turnover")
  assert.deepEqual(resolveDown(fourth, 50).series, { ball: 50, down: 1, goal: 60 })
})

test("Goal to Go depende do início da série e continua valendo após uma perda", () => {
  const late = { ball: 89, goal: 94, down: 2 }
  assert.deepEqual(resolveDown(late, 92).series, { ball: 92, goal: 94, down: 3 })
  const goal = resolveDown(late, 94).series
  assert.deepEqual(goal, { ball: 94, goal: 100, down: 1 })
  const loss = resolveDown(goal, 89).series
  assert.deepEqual(loss, { ball: 89, goal: 100, down: 2 })
  assert.equal(resolveDown({ ...loss, down: 4 }, 99).outcome, "turnover")
  assert.equal(resolveDown({ ...loss, down: 4 }, 100).outcome, "td")
})

test("Sair cedo pela lateral permite um tackle no backfield e uma segunda para 12", () => {
  const s = create()
  start(s)
  for (let i = 0; i < 80 && !s.done; i++) step(s, 1)
  assert.equal(s.gain, -2)
  assert.deepEqual(s.series, { ball: 23, down: 2, goal: 35 })
  while (s.wait) step(s, 0)
  assert.equal(s.formation, "Dime")
  assert.equal(s.marker, 17)
})

test("Um TD na quarta para o gol vale sete e reinicia na própria 25", () => {
  const s = create()
  s.series = { ball: 99, down: 4, goal: 100 }
  s.wait = 1
  step(s, 0)
  assert.equal(s.formation, "Goal Line")
  for (let i = 0; i < 60 && !s.done; i++) step(s, i >= 12 && i < 24 ? 1 : 0)
  assert.equal(s.phase, "score")
  assert.equal(s.points, 7)
  assert.equal(s.score, 1)
  assert.equal(s.gain, 1)
  while (s.wait) step(s, 0)
  assert.deepEqual(s.snap, { ball: 25, down: 1, goal: 35 })
  assert.equal(s.actors.length, 22)
})
