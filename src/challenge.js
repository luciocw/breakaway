// Links are friendly challenges, never authenticated scores. No account data travels.
const Challenge = (() => {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
  const weather = ["clear", "rain", "snow"]
  function daily(date = new Date()) {
    const key = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(date)
    let seed = 2166136261
    for (const char of key) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0
    return { key, seed, conditions: String(seed % 3) + String((seed >>> 8) % 3) }
  }
  // A lateral sample every four ticks keeps even a coast-to-coast ghost small.
  function sample(x) {
    return alphabet[Math.max(0, Math.min(63, Math.round(((x + 5.5) * 63) / 11)))]
  }
  function ghost(path, tick) {
    const i = Math.floor(tick / 4)
    if (!path || i >= path.length) return null
    const x = alphabet.indexOf(path[i])
    const next = alphabet.indexOf(path[i + 1] || path[i])
    return ((x + ((next - x) * (tick % 4)) / 4) * 11) / 63 - 5.5
  }
  function encode(seed, conditions, score, yards, carry, path) {
    return ["r1", seed, conditions, score, yards, carry, path].join(".")
  }
  function decode(hash) {
    const match =
      /^#r1\.(\d{1,10})\.((?:[0-3][0-2]){1,3})\.(\d{1,5})\.(-?\d{1,8})\.(\d{1,7})\.([\w-]{1,200})$/.exec(
        hash,
      )
    if (!match || +match[1] > 4294967295 || +match[5] < 1) return null
    return {
      seed: +match[1],
      conditions: match[2],
      score: +match[3],
      yards: +match[4],
      carry: +match[5],
      path: match[6],
    }
  }
  function compare(a, b) {
    return a.score - b.score || a.yards - b.yards
  }
  function summary(s) {
    const a = s.stats
    const rating = s.score * 12 + a.converted * 4 + a.broken * 2 + a.yards / 10
    return {
      grade:
        rating >= 95 ? "A+" : rating >= 65 ? "A" : rating >= 35 ? "B" : rating >= 12 ? "C" : "D",
      rows: [
        ["Jardas", a.yards],
        ["Corridas", a.carries],
        ["Média", (a.yards / Math.max(1, a.carries)).toFixed(1).replace(".", ",")],
        ["Maior corrida", a.longest ?? 0],
        ["Tackles quebrados", a.broken],
        ["First downs", a.firsts],
        ["4ª descida", a.converted + "/" + a.fourth],
      ],
    }
  }
  const awards = [
    ["House Call", "TD de pelo menos 75 jardas", "Capacete dourado", (s) => s.stats.longTD],
    [
      "Ankle Breaker",
      "Quebre 5 tackles na partida",
      "Uniforme elétrico",
      (s) => s.stats.broken >= 5,
    ],
    ["Clutch", "Converta 5 quartas descidas", "Salto duplo no TD", (s) => s.stats.converted >= 5],
    ["Workhorse", "Supere 300 jardas", "Arena Aurora", (s) => s.stats.yards > 300],
    ["Untouchable", "TD sem contato", "Rastro de gelo", (s) => s.stats.clean],
    ["Legend", "Marque 10 TDs", "Chuva de ouro", (s) => s.score >= 10],
  ]
  return { daily, weather, sample, ghost, encode, decode, compare, summary, awards }
})()
if (typeof module !== "undefined") module.exports = Challenge
