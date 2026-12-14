const { test } = require("node:test")
const assert = require("node:assert/strict")
const game = require("../src/game.js")
const protocol = require("../src/replay.js")(game)

function complete(seed) {
  const s = game.create(seed)
  game.start(s)
  const record = protocol.recorder()
  let steps = 0, calls = 0
  while (s.phase !== "over") {
    const name = Object.keys(game.plays)[(seed + calls++) % 5]
    assert.ok(game.call(s, name))
    record.call(name)
    while (s.phase === "run") {
      const move = ["spin", "arm", "hurdle"][calls % 3]
      if (s.tick === 8) assert.ok(game.action(s, move))
      const dir = protocol.quantize(Math.sin(steps++ * 0.2))
      record.step(dir, s.skill?.start === s.tick ? s.skill.kind : null)
      game.step(s, dir)
      assert.ok(steps < protocol.limit)
    }
    while (s.wait) game.step(s, 0)
  }
  return { data: record.finish(), steps, s }
}

test("complete games match the live state including calls, cuts and all moves", () => {
  for (let seed = 0; seed < 32; seed++) {
    const { data, steps, s } = complete(seed)
    const checked = protocol.simulate(seed, data)
    assert.equal(checked.ticks, steps)
    assert.deepEqual(checked.state, s)
    assert.equal(protocol.simulate(seed, data, steps - 1), null)
  }
})

test("only a complete canonical replay can be submitted", () => {
  const { data } = complete(1)
  for (const bad of [null, "", "1.", data + "A", data.slice(0, -1), "2" + data.slice(1),
    "1.9", "1.0!!", "1.0____", "A".repeat(protocol.maxBytes + 1)])
    assert.equal(protocol.simulate(1, bad), null)
  assert.equal(protocol.simulate(-1, data), null)
})

test("casual runs can outlast the recorder", () => {
  const record = protocol.recorder()
  for (let i = 0; i <= protocol.limit; i++) record.step(0)
  assert.equal(record.finish(), null)
})
