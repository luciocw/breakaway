// Browser-only features. The simulation never reads storage, time or the URL.
function createClub($, customizer, preview) {
  const rival = Challenge.decode(host?.hash ?? location.hash)
  let mode = rival ? "duel" : host?.mode === "daily" ? "daily" : "free"
  let day, conditions, report, trace, highlight, earned
  const vault = "breakaway.club.v1"
  function read(key) {
    try {
      return JSON.parse(gameStore.getItem(key))
    } catch {
      return null
    }
  }
  function save(key, value) {
    try {
      gameStore.setItem(key, JSON.stringify(value))
    } catch {}
  }
  const stored = read(vault)
  const unlocked = new Set(Array.isArray(stored?.won) ? stored.won : [])
  const equipped = new Set(
    Array.isArray(stored?.on) ? stored.on.filter((i) => unlocked.has(i)) : [],
  )
  const arenas = [...Stadiums.list, Stadiums.aurora]
  const skies = ["Céu aberto", "Chuva", "Neve"]
  const dailyBest = () => read("breakaway.day.v1")
  function select(next) {
    mode = next
    day = Challenge.daily()
    if (host?.challenge) {
      const { day: key, seed } = host.challenge
      day = { key, seed, conditions: String(seed % 3) + String((seed >>> 8) % 3) }
      $("free").hidden = true
    }
    $("duel").hidden = !rival
    for (const id of ["free", "daily", "duel"]) $(id).setAttribute("aria-pressed", id === mode)
    const best = dailyBest()
    const setting = mode === "daily" ? day.conditions : rival?.conditions
    const info = setting ? arenas[setting[0]].name + " · " + skies[setting[1]] : ""
    $("brief").textContent =
      mode === "daily"
        ? info +
          (best?.key === day.key
            ? " · Melhor: " + best.score + " TD / " + best.yards + " yd"
            : " · " + day.key.slice(5).split("-").reverse().join("/"))
        : mode === "duel"
          ? "Supere " + rival.score + " TD / " + rival.yards + " yd · " + info
          : ""
  }
  function start() {
    select(mode)
    earned = []
    trace = highlight = report = null
    const challenge = mode === "daily" ? day : mode === "duel" ? rival : null
    conditions =
      challenge?.conditions ||
      Stadiums.list
        .map((_, i) => {
          const style = customizer.styleFor(i)
          return (
            String(equipped.has(3) ? 3 : arenas.indexOf(style.venue)) +
            Challenge.weather.indexOf(style.weather)
          )
        })
        .join("")
    return Game.create(challenge?.seed ?? Math.random() * 4294967296)
  }
  function styleFor(score, lobby = false) {
    const style = customizer.styleFor(score)
    const pattern = lobby
      ? mode === "daily"
        ? day.conditions
        : mode === "duel"
          ? rival.conditions
          : null
      : conditions
    if (pattern) {
      const offset = (score * 2) % pattern.length
      style.venue = arenas[pattern[offset]]
      style.weather = Challenge.weather[pattern[offset + 1]]
    } else if (equipped.has(3)) style.venue = Stadiums.aurora
    const kit = { ...style.kit }
    if (equipped.has(1))
      Object.assign(kit, { jersey: Kits[3].jersey, trim: "#65ffea", pants: ["#12477a", "#56fffc"] })
    if (equipped.has(0))
      kit.helmet = ["#4a2d13", "#885117", "#c7811a", "#ffbd28", "#ffe464", "#fff6cb"]
    kit.cacheKey = kit.name + "-" + Number(equipped.has(0)) + Number(equipped.has(1))
    // Light away shirts keep similarly coloured teams distinguishable.
    const defense = style.opponent
    const visitor = defense && {
      ...defense,
      cacheKey: "visitor-" + defense.name,
      jersey: ["#53657f", "#93a8bf", "#cbd6e8", "#e8eff7", "#f8fcff", "#ffffff"],
      trim: defense.jersey[2],
    }
    return { ...style, visitor, kit, double: equipped.has(2), ice: equipped.has(4), gold: equipped.has(5) }
  }
  function badges() {
    $("count").textContent = unlocked.size + " / " + Challenge.awards.length + " CONQUISTAS"
    $("badges").replaceChildren()
    Challenge.awards.forEach(([name, desc, prize], i) => {
      const b = document.createElement("button")
      b.disabled = !unlocked.has(i)
      b.setAttribute("aria-pressed", equipped.has(i))
      const label = document.createElement("small"),
        text = document.createElement("span")
      label.textContent = b.disabled ? "BLOQUEADA" : equipped.has(i) ? "EM USO" : "EQUIPAR"
      text.textContent = desc + " · " + prize
      b.append(name, label, text)
      b.onclick = () => {
        if (equipped.has(i)) equipped.delete(i)
        else equipped.add(i)
        save(vault, { won: [...unlocked], on: [...equipped] })
        badges()
        $("badges").children[i].focus()
      }
      $("badges").append(b)
    })
  }
  function diagram(name) {
    const canvas = document.createElement("canvas")
    canvas.width = 88
    canvas.height = 39
    const c = canvas.getContext("2d")
    c.fillStyle = "#456886"
    for (let x = 3; x < 88; x += 6) c.fillRect(x, 17, 3, 1)
    const line = (points, color, w) => {
      c.beginPath()
      for (const [x, y] of points) c.lineTo(x, y)
      c.strokeStyle = color
      c.lineWidth = w
      c.stroke()
    }
    for (let i = -2; i <= 2; i++) {
      const x = 44 + i * 11
      const shift = name === "outside" ? -7 : name === "counter" ? 5 : i * 3
      line(
        [
          [x, 22],
          [x + shift, name === "draw" ? 28 : 12],
        ],
        "#6de6ce",
        1.6,
      )
      c.fillStyle = "#effaff"
      c.fillRect(x - 2, 20, 5, 5)
    }
    if (name === "power")
      line(
        [
          [77, 24],
          [62, 14],
          [62, 6],
        ],
        "#62f6dc",
        3,
      )
    const routes = {
      inside: [
        [39, 20],
        [39, 5],
      ],
      outside: [
        [79, 24],
        [79, 5],
      ],
      power: [
        [56, 25],
        [56, 5],
      ],
      counter: [
        [53, 28],
        [29, 15],
        [29, 5],
      ],
      draw: [
        [38, 31],
        [38, 26],
        [50, 17],
        [50, 5],
      ],
    }
    const route = routes[name],
      x = route.at(-1)[0]
    line([[44, 35], ...route], "#ffdc48", 3)
    line(
      [
        [x - 5, 10],
        [x, 4],
        [x + 5, 10],
      ],
      "#ffdc48",
      3,
    )
    return canvas
  }
  function book(s, choose) {
    let page = 0
    function fill() {
      $("cards").replaceChildren()
      const alt = ["outside", "power", "counter", "draw"]
      const offset = (s.stats.carries + page * 2) % 4
      const choices = ["inside", alt[offset], alt[(offset + 1) % 4]]
      choices.forEach((name, i) => {
        const b = document.createElement("button")
        const hint = document.createElement("small")
        hint.textContent = s.lastPlay === name ? "Defesa atenta" : Game.plays[name][1]
        b.append(diagram(name), i + 1 + " · " + Game.plays[name][0], hint)
        b.onclick = () => choose(name)
        $("cards").append(b)
      })
    }
    $("swap").onclick = () => {
      page = 1 - page
      fill()
    }
    fill()
  }
  function record(s, style) {
    trace = {
      start: structuredClone(s),
      style,
      commands: [],
      path: Challenge.sample(0),
      carry: s.stats.carries + 1,
    }
  }
  function capture(s, steer) {
    trace.commands.push([steer, s.skill?.start === s.tick ? s.skill.kind : null])
  }
  function after(s) {
    if (s.tick % 4 === 0) trace.path += Challenge.sample(s.actors[0].x)
    if (!s.done) return
    trace.gain = s.gain
    if (!highlight || trace.gain > highlight.gain) highlight = trace
    trace = null
    Challenge.awards.forEach(([name, , , test], i) => {
      if (!unlocked.has(i) && test(s)) {
        unlocked.add(i)
        earned.push(name)
        save(vault, { won: [...unlocked], on: [...equipped] })
      }
    })
    if (s.phase === "over") result(s)
  }
  function ghost(s) {
    if (mode !== "duel" || s.stats.carries + 1 !== rival.carry || s.phase !== "run") return null
    return Challenge.ghost(rival.path, s.tick)
  }
  function result(s) {
    const { grade, rows } = Challenge.summary(s)
    const total = { score: s.score, yards: s.stats.yards }
    report = { ...total, grade, rows, points: s.points, kit: highlight.style.kit }
    $("copy").hidden = true
    $("status").textContent = earned.length ? "Desbloqueado · " + earned.join(" / ") : ""
    if (mode === "daily") {
      const best = dailyBest()
      if (best?.key !== day.key || Challenge.compare(total, best) > 0)
        save("breakaway.day.v1", { key: day.key, ...total })
      select(mode)
    }
    if (mode === "duel") {
      const cmp = Challenge.compare(total, rival)
      $("eyebrow").textContent =
        cmp > 0 ? "REVANCHE VENCIDA" : cmp === 0 ? "EMPATE" : "O RIVAL VENCEU"
    }
    $("numbers").replaceChildren()
    for (const [label, value] of [...rows, ["Nota", grade]]) {
      const row = document.createElement("div"),
        b = document.createElement("b")
      b.textContent = value
      row.append(label, b)
      $("numbers").append(row)
    }
    const code = Challenge.encode(
      s.initialSeed,
      conditions,
      s.score,
      s.stats.yards,
      highlight.carry,
      highlight.path,
    )
    const link = new URL(
      location.protocol === "file:" ? "https://luciocw.github.io/breakaway/" : host?.url ?? location.href,
    )
    link.search = ""
    link.hash = code
    $("invite").onclick = async () => {
      try {
        if (navigator.share)
          await navigator.share({
            title: "Breakaway",
            text: "Fiz " + s.score + " TD e " + s.stats.yards + " jardas. Consegue me superar?",
            url: link.href,
          })
        else {
          await navigator.clipboard.writeText(link.href)
          $("status").textContent = "Link de revanche copiado!"
        }
      } catch (e) {
        if (e.name === "AbortError") return
        $("copy").hidden = false
        $("copy").value = link.href
        $("copy").select()
        $("status").textContent = "Copie o link abaixo para desafiar um amigo."
      }
    }
  }
  $("card").onclick = async () => {
    const data = report
    await document.fonts.ready
    const cv = document.createElement("canvas")
    cv.width = 1080
    cv.height = 1350
    const c = cv.getContext("2d")
    if (host?.intelCard) await drawIntelCard(c, data, preview, host.intelCard)
    else drawStandaloneCard(c, data)
    const png = await new Promise((resolve) => cv.toBlob(resolve, "image/png"))
    if (!png) {
      $("status").textContent = "Não foi possível gerar a imagem. Tente de novo."
      return
    }
    const a = document.createElement("a")
    a.download = "Breakaway-" + data.score + "TD.png"
    const url = URL.createObjectURL(png)
    a.href = url
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 60000)
  }
  function drawStandaloneCard(c, data) {
    c.imageSmoothingEnabled = false
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    const text = (label, x, y, size, color = "#fff8df", align = "left") => {
      c.fillStyle = color
      c.textAlign = align
      c.font = "700 " + size + "px Teko"
      c.fillText(label, x, y, 950)
    }
    rect(0, 0, 1080, 1350, "#081632")
    rect(0, 0, 1080, 20, "#ff7037")
    for (let i = 0; i < 9; i++) rect(648 + i * 49, 66, 30, 410, i % 2 ? "#112747" : "#0e213d")
    text("BREAKAWAY", 64, 155, 122, "#ffda48")
    text(data.score + " TD", 64, 384, 256)
    text(data.points + " PONTOS   /   NOTA " + data.grade, 70, 465, 65, "#62eedb")
    c.drawImage(preview(data.kit), 560, 32, 500, 510)
    data.rows.forEach(([label, n], i) => {
      rect(60, 510 + 100 * i, 960, 94, i % 2 ? "#13294b" : "#1c3558")
      text(label.toUpperCase(), 90, 580 + 100 * i, 54)
      text(n, 990, 580 + 100 * i, 64, "#70efdc", "right")
    })
    text("ME SUPERE EM   LUCIOCW.GITHUB.IO/BREAKAWAY", 60, 1300, 47, "#ffda48")
  }
  select(mode)
  return {
    select,
    start,
    styleFor,
    badges,
    book,
    record,
    capture,
    after,
    ghost,
    highlight: () => highlight,
  }
}
