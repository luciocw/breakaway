const { test } = require("node:test")
const assert = require("node:assert/strict")
const { Teams, Kits } = require("../src/kits.js")

test("Cada opção tem paleta completa, sigla única e cores válidas", () => {
  assert.equal(Teams.list.size, 32)
  assert.equal(Kits.length, 4)
  for (const kit of [...Kits, ...Teams.list.values()]) {
    assert.equal(kit.jersey.length, 6)
    assert.equal(kit.helmet.length, 6)
    assert.equal(kit.pants.length, 2)
    for (const color of [...kit.jersey, ...kit.helmet, ...kit.pants, kit.trim, kit.stripe]) {
      assert.match(color, /^#[0-9a-f]{6}$/i)
    }
  }
  for (const [abbr, kit] of Teams.list) {
    assert.match(abbr, /^[A-Z]{2,3}$/)
    assert.equal(abbr, kit.name)
    assert.equal(Teams.fromLink("?team=" + abbr), abbr)
  }
})
test("O link aceita a sigla do time e ignora valores desconhecidos", () => {
  assert.equal(Teams.fromLink("?team=pit"), "PIT")
  assert.equal(Teams.fromLink("?favorite_franchise=BUF"), "BUF")
  assert.equal(Teams.fromLink("?team=GB&favorite_franchise=BUF"), "GB")
  assert.equal(Teams.fromLink("?team=invite"), "")
  assert.equal(Teams.fromLink("?team=__proto__"), "")
  assert.equal(Teams.resolve(null), "")
})
test("Ataques azuis usam uma defesa contrastante", () => {
  assert.ok(Teams.list.get("BUF").awayRed)
  assert.equal(Teams.list.get("PIT").awayRed, false)
  assert.equal(Teams.list.get("PIT").trim, "#ffb612")
})
