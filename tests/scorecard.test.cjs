const { test } = require("node:test")
const assert = require("node:assert/strict")
const drawIntelCard = require("../src/scorecard.js")
const Challenge = require("../src/challenge.js")

test("O cartão interno preserva o resultado e a marca mesmo sem imagens", async () => {
  const labels = []
  const ctx = {
    fillText: (text) => labels.push(text),
    beginPath() {}, roundRect() {}, fill() {}, drawImage() {},
  }
  const stats = { yards: 145, carries: 13, longest: 72, broken: 0, firsts: 3, converted: 0, fourth: 1 }
  const result = Challenge.summary({ score: 1, stats })
  await drawIntelCard(ctx, { ...result, score: 1, points: 7, kit: { name: "PIT" } }, () => null, {})
  for (const value of ["Fantasy Intel", "fantasyintel.app/games", "PIT", "TOUCHDOWN", "7 pontos",
    "Nota", result.grade, ...result.rows.flat().map(String)]) assert.ok(labels.includes(value), value)
  assert.doesNotMatch(labels.join(" "), /github|beta/i)
})
