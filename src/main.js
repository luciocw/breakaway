"use strict"
const $ = (id) => document.getElementById(id)
const field = document.querySelector("#stadium > canvas")
const { paint: draw, preview } = createRenderer(field)
const customizer = createCustomizer(preview)
const club = createClub($, customizer, preview)
let style = club.styleFor(0, true)
let replay = null
const protocol = createReplayProtocol(Game)
let recording = null
const choosing = () => state.phase === "run" && !state.play
const recordKey = "breakaway.solo.best"
let best = 0
try {
  const value = Number(gameStore.getItem(recordKey))
  if (Number.isSafeInteger(value) && value > 0) best = value
} catch {}
let state = Game.create(Math.random() * 4294967296),
  paused = false,
  previousBest = best
let lastFrame = performance.now(),
  clock = 0,
  anim = 0
let audio,
  enabled = false
const keys = new Map(),
  touches = new Map()
let drag = null,
  target = null,
  minimumCut = 0,
  cutDirection = 0
// Turn even a quick tap into one useful cut. Opposite input overrides it immediately.
function cut(dir) {
  drag = null
  target = null
  cutDirection = dir
  minimumCut = state.phase === "run" ? 12 : 0
}
function note(hz, seconds = 0.1, sweep = 1, delay = 0) {
  if (!enabled || !audio) return
  const o = audio.createOscillator(),
    g = audio.createGain(),
    at = audio.currentTime + delay
  o.type = "triangle"
  o.frequency.setValueAtTime(hz, at)
  o.frequency.exponentialRampToValueAtTime(hz * sweep, at + seconds)
  g.gain.setValueAtTime(0.2, at)
  g.gain.exponentialRampToValueAtTime(0.0001, at + seconds)
  o.connect(g).connect(audio.destination)
  o.start(at)
  o.stop(at + seconds + 0.02)
}
$("sound").onclick = () => {
  if (!audio) {
    try {
      audio = new AudioContext()
    } catch {
      $("sound").disabled = true
      return
    }
  }
  enabled = !enabled
  audio.resume()
  $("sound").setAttribute("aria-pressed", String(enabled))
  $("sound").setAttribute("aria-label", enabled ? "Desativar som" : "Ativar som")
  $("speaker").setAttribute(
    "d",
    enabled ? "M16 7Q21 12 16 17 M19 4Q27 12 19 20" : "M16 9l6 6m0-6l-6 6",
  )
  note(600, 0.16, 1.55)
}
let crowd
function feedback() {
  if (state.tackler && navigator.vibrate) {
    try {
      navigator.vibrate(35)
    } catch {}
  }
  if (!enabled || !audio) return
  if (state.escape?.tick === state.tick) note(520, 0.1, 1.35)
  if (state.tick !== state.openAt && state.tick !== state.crossed && state.outcome !== "td") return
  if (!crowd) {
    crowd = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate)
    const samples = crowd.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  }
  const noise = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    gain = audio.createGain()
  const t = audio.currentTime
  noise.buffer = crowd
  filter.type = "bandpass"
  filter.frequency.value = 850
  filter.Q.value = 0.75
  gain.gain.setValueAtTime(0, t)
  gain.gain.linearRampToValueAtTime(state.outcome === "td" ? 0.36 : 0.16, t + 0.22)
  gain.gain.exponentialRampToValueAtTime(0.001, t + 1.7)
  noise.connect(filter).connect(gain).connect(audio.destination)
  noise.start()
}
function active() {
  return !["ready", "over"].includes(state.phase)
}
function release() {
  keys.clear()
  touches.clear()
  drag = null
  target = null
  minimumCut = 0
  $("left").classList.remove("pressed")
  $("right").classList.remove("pressed")
}
function sync() {
  const { score, points, phase } = state
  if (score > best) {
    best = score
    try {
      gameStore.setItem(recordKey, String(best))
    } catch {}
  }
  $("score").textContent = score
  $("best").textContent = best
  $("points").textContent = points
  const { down, goal, ball } = state.series
  $("down").textContent =
    ["", "1st", "2nd", "3rd", "4th"][down] + " & " + (goal === 100 ? "Goal" : goal - ball)
  $("series").classList.toggle("fourth", down === 4)
  $("pause").disabled = !active()
  $("match").hidden = !active()
  $("modes").hidden = active()
  $("pad").hidden = !active() || choosing()
  $("book").hidden = !choosing()
  if (choosing()) {
    release()
    club.book(state, choose)
  }
  $("formation").textContent = state.formation
  $("launch").hidden = active()
  if (phase === "run") style = club.styleFor(score)
  $("start").hidden = !!host?.challenge && phase === "over"
  $("start").textContent = phase === "over" ? "JOGAR DE NOVO" : "JOGAR"
  $("result").hidden = phase !== "over"
  $("caption").hidden = active()
  $("caption").textContent = matchMedia("(pointer: coarse)").matches
    ? "Arraste no campo ou toque nas setas."
    : "Use ← e → ou arraste no campo."
  const gain =
    (state.gain > 0 ? "+" : "") + state.gain + (Math.abs(state.gain) === 1 ? " JARDA" : " JARDAS")
  $("event").hidden = phase !== "hit" && phase !== "score"
  $("event").classList.toggle("hit", state.outcome === "hit")
  $("event").classList.toggle("first", state.outcome === "first")
  $("event").textContent =
    phase === "score" ? "TOUCHDOWN!  +7" : state.outcome === "first" ? "FIRST DOWN!  " + gain : gain
  if (phase === "score") {
    ;[523, 659, 784, 1046].forEach((n, i) => note(n, 0.26, 1, 0.08 * i))
  }
  if (state.outcome === "first") note(520, 0.2, 1.5)
  else if (phase === "hit" || phase === "over") note(166, 0.28, 0.29)
  if (phase === "over") {
    release()
    $("eyebrow").textContent = score > previousBest ? "NOVO RECORDE!" : "FIM DE JOGO"
    $("headline").textContent = score === 1 ? "1 TOUCHDOWN" : score + " TOUCHDOWNS"
    $("line").textContent = points + " pontos · 4ª descida sem conversão."
    $("caption").textContent = "Nova campanha na sua linha de 25 jardas."
  }
}
function begin() {
  if (host?.challenge && state.phase === "over") return
  if (paused || active()) return
  release()
  previousBest = best
  state = club.start()
  recording = protocol.recorder()
  Game.start(state)
  clock = 0
  anim = 0
  lastFrame = performance.now()
  sync()
  display()
  note(320, 0.13, 2)
}
function choose(name) {
  if (paused || !Game.call(state, name)) return
  release()
  recording.call(name)
  club.record(state, style)
  clock = 0
  lastFrame = performance.now()
  $("book").hidden = true
  $("pad").hidden = false
  note(220, 0.08, 1.5)
  display()
}
for (const id of ["daily", "free", "duel"])
  $(id).onclick = () => {
    if (paused || active()) return
    if (host?.challenge) return
    club.select(id)
    state = Game.create()
    style = club.styleFor(0, true)
    anim = 0
    sync()
    display()
  }
$("awards").onclick = () => {
  suspend()
  club.badges()
  $("collection").hidden = false
  $("closeAwards").focus()
}
$("closeAwards").onclick = () => resume()
$("replay").onclick = () => {
  const clip = club.highlight()
  if (!clip || replay || paused) return
  suspend()
  replay = { ...clip, game: structuredClone(clip.start), time: performance.now() }
  for (const id of ["modes", "result", "foot"]) $(id).hidden = true
  $("stopReplay").hidden = false
  $("stopReplay").textContent = "REPLAY · " + clip.gain + " YD · VOLTAR"
  $("stopReplay").focus()
}
$("stopReplay").onclick = () => resume()
function watch(t) {
  const { game, commands, style, time } = replay
  const tick = Math.floor(((t - time) * Game.HZ) / 1000)
  while (game.tick < Math.min(tick, commands.length) && !game.done) {
    const [dir, skill] = commands[game.tick]
    if (skill) Game.action(game, skill)
    Game.step(game, dir)
  }
  draw(game, tick, style)
  if (tick > commands.length + 52) resume()
}
function suspend() {
  release()
  paused = true
  for (const el of document.querySelectorAll("header,#foot,#modes,#result")) el.inert = true
}
$("customize").onclick = () => {
  if (paused || active()) return
  suspend()
  $("studio").hidden = false
  customizer.prepare()
}
$("cancelStyle").onclick = () => resume()
$("applyStyle").onclick = () => {
  customizer.save()
  style = club.styleFor(0, true)
  resume()
  display()
}
function modal(help) {
  if (paused) return
  suspend()
  $("title").textContent = help ? "COMO JOGAR" : "PAUSA"
  $("notes").hidden = !help
  $("dialog").hidden = false
  $("back").textContent = active() ? "CONTINUAR" : "VOLTAR"
  $("back").focus({ preventScroll: true })
}
function resume() {
  if (replay) {
    replay = null
    $("stopReplay").hidden = true
    for (const id of ["modes", "result", "foot"]) $(id).hidden = false
    display()
  }
  if (!$("collection").hidden) {
    $("collection").hidden = true
    style = club.styleFor(0, true)
    display()
  }
  paused = false
  release()
  const styling = !$("studio").hidden
  $("studio").hidden = true
  $("dialog").hidden = true
  lastFrame = performance.now()
  for (const el of document.querySelectorAll("header,#foot,#modes,#result")) el.inert = false
  if (styling || !active()) $("start").focus({ preventScroll: true })
}
$("back").onclick = resume
$("pause").onclick = () => modal(false)
$("help").onclick = () => modal(true)
$("start").onclick = begin
// A visible mobile browser can lose focus mid-swipe. Keep pointer capture
// and the current route intact, but clear keys that may miss their keyup.
window.addEventListener("blur", () => keys.clear())
document.addEventListener("visibilitychange", () => {
  if (document.hidden && active()) modal(false)
})

const commands = { Space: "spin", ArrowUp: "hurdle", KeyW: "hurdle", ArrowDown: "arm", KeyS: "arm" }
const labels = { spin: "GIRO", hurdle: "SALTO", arm: "BRAÇO" }
function special(kind) {
  if (!paused && !choosing() && Game.action(state, kind))
    note(kind === "arm" ? 180 : 410, 0.12, kind === "spin" ? 0.5 : 2)
}
for (const kind of Object.keys(labels)) {
  $(kind).onpointerdown = (e) => {
    e.preventDefault()
    special(kind)
  }
  $(kind).onclick = (e) => {
    if (!e.detail) special(kind)
  }
}
const directions = { ArrowLeft: -1, ArrowRight: 1, KeyA: -1, KeyD: 1 }
window.addEventListener("keydown", (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey) return
  if (e.code === "Escape" || (e.code === "KeyP" && $("studio").hidden)) {
    e.preventDefault()
    if (!e.repeat) {
      if (paused) resume()
      else if (active()) modal(false)
    }
    return
  }
  if (paused) return
  if (choosing()) {
    if (e.repeat) {
      e.preventDefault()
      return
    }
    if (e.code === "KeyR") return $("swap").click()
    if (["Digit1", "Digit2", "Digit3"].includes(e.code))
      return $("cards").children[Number(e.code.at(-1)) - 1]?.click()
    if (
      e.target.tagName === "BUTTON" &&
      e.target.matches(":focus-visible") &&
      ["Enter", "Space"].includes(e.code)
    )
      return
    if (["Enter", "Space"].includes(e.code)) {
      e.preventDefault()
      return choose("inside")
    }
    if (directions[e.code]) choose("inside")
  }
  if (active() && commands[e.code]) {
    e.preventDefault()
    if (!e.repeat) special(commands[e.code])
  } else if (directions[e.code]) {
    e.preventDefault()
    if (!e.repeat) {
      if (state.phase === "ready") {
        begin()
        choose("inside")
      }
      if (active()) {
        cut(directions[e.code])
        keys.set(e.code, directions[e.code])
      }
    }
  } else if (e.code === "Space" || e.code === "Enter") {
    if (e.target.tagName === "BUTTON" && e.target.matches(":focus-visible")) return
    e.preventDefault()
    if (!e.repeat) begin()
  }
})
window.addEventListener("keyup", (e) => keys.delete(e.code))
for (const [id, direction] of [
  ["left", -1],
  ["right", 1],
]) {
  const button = $(id)
  button.onpointerdown = (e) => {
    e.preventDefault()
    if (paused || !active()) return
    button.setPointerCapture(e.pointerId)
    cut(direction)
    touches.set(e.pointerId, direction)
  }
  button.onlostpointercapture =
    button.onpointerup =
    button.onpointercancel =
      (e) => touches.delete(e.pointerId)
}

field.oncontextmenu = (e) => e.preventDefault()
field.onpointerdown = (e) => {
  if (paused || drag || state.phase === "over") return
  e.preventDefault()
  const running = state.phase === "run" && !choosing()
  if (!active()) begin()
  if (choosing()) choose("inside")
  field.setPointerCapture(e.pointerId)
  minimumCut = 0
  drag = {
    tap: running,
    y: e.clientY,
    time: e.timeStamp,
    id: e.pointerId,
    start: e.clientX,
    x: e.clientX,
    origin: state.actors[0].x,
  }
  target = drag.origin
}
function trackGesture(e) {
  if (!drag || drag.id !== e.pointerId) return
  const dx = Math.abs(e.clientX - drag.start),
    dy = e.clientY - drag.y
  if (!drag.horizontal && Math.abs(dy) > 26 && Math.abs(dy) > dx * 1.3) {
    special(dy < 0 ? "hurdle" : "arm")
    drag = target = null
    return
  }
  if (dx > 10 && dx >= Math.abs(dy)) drag.horizontal = true
  if (dx > 6 || Math.abs(dy) > 6) drag.tap = false
  drag.x = e.clientX
  target = Math.max(
    -Game.EDGE,
    Math.min(Game.EDGE, drag.origin + ((e.clientX - drag.start) * 17) / field.clientWidth),
  )
}
field.onpointermove = trackGesture
field.onpointerup = (e) => {
  // Fast flicks may deliver the final displacement only on pointerup.
  trackGesture(e)
  if (drag?.id !== e.pointerId) return
  if (drag.tap && e.timeStamp - drag.time < 240) special("spin")
  drag = null
}
field.onlostpointercapture = field.onpointercancel = (e) => {
  if (drag?.id === e.pointerId) {
    drag = null
    target = null
  }
}
function steer() {
  if (touches.size) return Array.from(touches.values()).at(-1)
  if (keys.size) return Array.from(keys.values()).at(-1)
  if (minimumCut > 0) return cutDirection
  if (target === null) return 0
  // A short swipe still reaches its destination after the finger lifts.
  return Math.max(-1, Math.min(1, ((target - state.actors[0].x) * Game.HZ) / Game.CUT_SPEED))
}
function step() {
  const prev = state.phase
  const direction = protocol.quantize(steer())
  if (prev === "run") {
    const skill = state.skill
    recording.step(direction, skill?.start === state.tick ? skill.kind : null)
  }
  if (prev === "run") club.capture(state, direction)
  Game.step(state, direction)

  if (minimumCut > 0) minimumCut--
  if (state.phase !== prev) {
    target = null
    minimumCut = 0
    sync()
  }
  if (prev === "run") {
    if (state.phase === "over" && host) {
      parent.postMessage({ type: "breakaway.finished", commands: recording.finish() }, host.origin)
    }
    club.after(state)
    feedback()
  }
}
function updateText(id, value) {
  const node = $(id)
  if (node.textContent !== value) node.textContent = value
}
function display() {
  const { series, length, actors, phase } = state
  const home = Teams.list.has(style.kit.name) ? style.kit.name : "ATA"
  updateText(
    "ball",
    series.ball === 50
      ? "50"
      : series.ball < 50
        ? home + " " + series.ball
        : "ADV " + (100 - series.ball),
  )
  const remaining = Math.ceil(length - Math.max(Game.LOS, actors[0].z))
  updateText("meter", remaining + (remaining === 1 ? " JARDA" : " JARDAS"))
  if (phase === "run" && state.crossed !== null) {
    $("event").hidden = state.tick - state.crossed >= 45
    $("event").classList.add("first")
    updateText("event", "FIRST DOWN!")
  }
  if (active()) {
    const last = state.escape
    const message =
      last && state.tick - last.tick < 30
        ? labels[last.kind] + "!"
        : state.openAt !== null && state.tick - state.openAt < 55
          ? "CAMPO LIVRE!"
          : state.play && state.tick < 30
            ? Game.plays[state.play][0]
            : ""
    if ($("play").textContent !== message) $("play").textContent = message
    for (const kind of Object.keys(labels)) {
      const button = $(kind)
      const remaining = Math.max(0, state.readyAt[kind] - state.tick)
      const hint = remaining
        ? (remaining / Game.HZ).toFixed(1) + "s"
        : { spin: "ESPAÇO", hurdle: "↑", arm: "↓" }[kind]
      if (button.lastElementChild.textContent !== hint) button.lastElementChild.textContent = hint
      button.classList.toggle("on", state.skill?.kind === kind)
      button.classList.toggle("busy", remaining > 0)
      button.style.setProperty("--charge", (1 - remaining / Game.moves[kind].cooldown) * 100 + "%")
    }
  }
  const direction = steer()
  $("left").classList.toggle("pressed", direction < 0)
  $("right").classList.toggle("pressed", direction > 0)
  $("progress").style.transform =
    "scaleX(" + Math.max(0, (state.actors[0].z - Game.LOS) / (state.length - Game.LOS)) + ")"
  draw(state, anim, style, club.ghost(state))
}
function frame(t) {
  const dt = Math.min(150, Math.max(0, t - lastFrame))
  lastFrame = t
  if (replay) watch(t)
  if (!paused) {
    if (active() && !choosing()) {
      clock += dt
      let changed = false
      while (clock >= 1000 / Game.HZ && active() && !choosing()) {
        clock -= 1000 / Game.HZ
        step()
        changed = true
        anim = state.done ? anim + 1 : state.tick
      }
      if (changed) display()
    } else if (state.phase === "over" && anim - state.tick < 16) {
      anim += dt * 0.06
      display()
    } else if (state.phase === "ready") {
      anim += dt * 0.06
      if (Math.floor(anim / 6) !== Math.floor((anim - dt * 0.06) / 6)) display()
    }
  }
  requestAnimationFrame(frame)
}
sync()
display()
requestAnimationFrame(frame)

if (host) {
  addEventListener("message", (event) => {
    if (event.source !== parent || event.origin !== host.origin) return
    if (event.data === "breakaway.pause" && active() && !paused) modal(false)
    if (event.data === "breakaway.resume" && paused && !$("dialog").hidden) resume()
  })
  parent.postMessage({ type: "breakaway.ready" }, host.origin)
}
