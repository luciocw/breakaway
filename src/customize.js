// Appearance is local. It never changes the seed or state of the game.
function createCustomizer(preview) {
  const key = "breakaway.style.v1"
  const weather = { auto: "Auto", clear: "Limpo", rain: "Chuva", snow: "Neve" }
  const options = {
    kit: Kits.map((k) => k.name),
    venue: Stadiums.list.map((v) => v.name),
    weather: Object.values(weather),
  }
  const current = { kit: 0, venue: 0, weather: 0, rotate: true, team: "" }
  const rotation = document.getElementById("rotate")
  try {
    const stored = JSON.parse(gameStore.getItem(key))
    if (stored) {
      for (const [name, choices] of Object.entries(options)) {
        if (Number.isInteger(stored[name]) && choices[stored[name]]) current[name] = stored[name]
      }
      current.team = Teams.resolve(stored.team)
      if (typeof stored.rotate === "boolean") current.rotate = stored.rotate
    }
  } catch {}
  // A link can preview a club. Only the Save button writes a preference.
  current.team = Teams.resolve(host?.team) || Teams.fromLink(location.search) || current.team
  const team = document.getElementById("team")
  const club = document.getElementById("club")
  const teamList = team.querySelector("optgroup")
  for (const [code, kit] of Teams.list)
    teamList.append(new Option(code + " · " + kit.label.split(" ").at(-1), code))
  let draft
  function refresh() {
    for (const name of Object.keys(options)) {
      Array.from(document.getElementById(name).children).forEach((button, i) => {
        button.setAttribute("aria-pressed", String(i === draft[name]))
      })
    }
    rotation.checked = draft.rotate
    team.value = draft.team
    const kit = Teams.list.get(draft.team)
    club.hidden = !kit
    document.getElementById("kit").hidden = !!kit
    if (kit) {
      const thumb = club.querySelector("canvas").getContext("2d")
      thumb.clearRect(0, 0, 48, 57)
      thumb.drawImage(preview(kit), -11, -8)
      document.getElementById("clubName").textContent = kit.label
      const [main, accent] = club.querySelectorAll("i")
      main.style.background = kit.jersey[2]
      accent.style.background = kit.trim
    }
    const stadium = Stadiums.list[draft.venue]
    document.getElementById("climateHint").textContent =
      draft.weather === 0
        ? stadium.name +
          " com " +
          { clear: "céu limpo", rain: "chuva", snow: "neve" }[stadium.weather] +
          "."
        : "O clima escolhido vale para todos os estádios."
  }
  function prepare() {
    draft = { ...current }
    if (!document.getElementById("kit").childElementCount) {
      for (const [name, labels] of Object.entries(options)) {
        const group = document.getElementById(name)
        labels.forEach((label, i) => {
          const button = document.createElement("button")
          button.type = "button"
          if (name !== "weather") {
            const thumbnail = document.createElement("canvas")
            thumbnail.setAttribute("aria-hidden", "true")
            const ctx = thumbnail.getContext("2d")
            if (name === "kit") {
              thumbnail.width = 48
              thumbnail.height = 57
              ctx.drawImage(preview(Kits[i]), -11, -8)
            } else {
              thumbnail.width = 128
              thumbnail.height = 62
              ctx.drawImage(Stadiums.panorama(Stadiums.list[i]), 36, 0, 248, 80, 0, 0, 128, 62)
            }
            button.append(thumbnail)
          }
          button.append(label)
          button.onclick = () => {
            draft[name] = i
            refresh()
          }
          group.append(button)
        })
      }
    }
    refresh()
    team.focus({ preventScroll: true })
  }
  team.onchange = () => {
    draft.team = Teams.resolve(team.value)
    refresh()
  }
  rotation.onchange = () => {
    draft.rotate = rotation.checked
  }
  function save() {
    Object.assign(current, draft)
    try {
      gameStore.setItem(key, JSON.stringify(current))
    } catch {}
  }
  function styleFor(touchdowns) {
    const venue =
      Stadiums.list[(current.venue + (current.rotate ? touchdowns : 0)) % Stadiums.list.length]
    const preset = Object.keys(weather)[current.weather]
    return {
      venue,
      kit: Teams.list.get(current.team) || Kits[current.kit],
      opponent: Teams.list.get(Teams.resolve(host?.opponent)),
      weather: preset === "auto" ? venue.weather : preset,
    }
  }
  return { prepare, save, styleFor }
}
