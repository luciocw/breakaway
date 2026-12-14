// Protocol 1. Each call is followed by two base64url characters per active
// tick. Waits between downs follow the rules, not the browser's clock.
function createReplayProtocol(engine) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
  const plays = ["inside", "outside", "power", "counter", "draw"]
  const skills = [null, "spin", "hurdle", "arm"]
  const limit = 18000
  const maxBytes = 2 + limit * 3
  const quantize = (dir) => Math.round(Math.max(-1, Math.min(1, dir)) * 127) / 127 || 0

  function recorder() {
    let data = "1.", ticks = 0
    return {
      call(name) {
        if (ticks < limit) data += plays.indexOf(name)
      },
      step(dir, skill = null) {
        if (ticks > limit || ++ticks > limit) return
        const bits = (skills.indexOf(skill) << 8) | (Math.round(dir * 127) + 127)
        data += alphabet[bits >> 6] + alphabet[bits & 63]
      },
      finish: () => ticks > limit ? null : data,
    }
  }

  function simulate(seed, data, maxTicks = limit) {
    if (!Number.isInteger(seed) || seed < 0 || seed > 0xffffffff ||
        !Number.isInteger(maxTicks) || maxTicks < 1 || maxTicks > limit ||
        typeof data !== "string" || data.length > maxBytes || !data.startsWith("1.")) return null
    const s = engine.create(seed)
    engine.start(s)
    let i = 2, ticks = 0, elapsed = 0
    while (s.phase !== "over") {
      const play = plays[data.charCodeAt(i++) - 48]
      if (!play || !engine.call(s, play)) return null
      while (s.phase === "run") {
        if (++ticks > maxTicks || i + 2 > data.length) return null
        const hi = alphabet.indexOf(data[i++])
        const lo = alphabet.indexOf(data[i++])
        if (hi < 0 || hi > 15 || lo < 0) return null
        const bits = hi * 64 + lo
        const steer = (bits & 255) - 127
        if (steer > 127) return null
        const move = skills[bits >> 8]
        if (move && !engine.action(s, move)) return null
        engine.step(s, steer / 127)
        elapsed++
      }
      while (s.wait) {
        engine.step(s, 0)
        elapsed++
      }
    }
    return i === data.length ? { state: s, ticks, elapsed } : null
  }
  return { recorder, simulate, quantize, limit, maxBytes }
}
if (typeof module !== "undefined") module.exports = createReplayProtocol
