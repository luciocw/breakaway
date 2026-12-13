// Ordered ramps from shadow to highlight keep each pose readable at 1×.
const Kits = [
  {
    name: "Aço",
    jersey: ["#090f1a", "#121524", "#1e2230", "#33394c", "#595d6d", "#9698ab"],
    helmet: ["#0c1020", "#171929", "#242636", "#373d50", "#515d73", "#adc1cf"],
    stripe: "#ffc120",
    trim: "#ffca1f",
    pants: ["#ec8813", "#ffce27"],
  },
  {
    name: "Fogo",
    jersey: ["#852735", "#c23726", "#f25719", "#ff8423", "#ffc94a", "#ffed98"],
    helmet: ["#992e2c", "#d94316", "#ff6914", "#ff921f", "#ffd454", "#fff49e"],
    stripe: "#162348",
    trim: "#ffe576",
    pants: ["#21325b", "#3c4974"],
  },
  {
    name: "Rubi",
    jersey: ["#6a1029", "#9b1635", "#d7233b", "#ef394e", "#ff8490", "#ffe5c7"],
    helmet: ["#872240", "#cf3846", "#f14250", "#ff6856", "#ffac91", "#ffebca"],
    stripe: "#fff6de",
    trim: "#fff1c1",
    pants: ["#b7cae2", "#fff9ea"],
  },
  {
    name: "Violeta",
    jersey: ["#351457", "#512090", "#7c36ce", "#a863f1", "#d699fc", "#f6ebfe"],
    helmet: ["#5a4166", "#826996", "#baa8cf", "#e7e0f7", "#fff7e3", "#ffffff"],
    stripe: "#661cb4",
    trim: "#ffe07d",
    pants: ["#35114e", "#7d43aa"],
  },
]

// Only the team abbreviation is needed. No account data or API calls.
const Teams = (() => {
  // Team name, jersey and accent. Pittsburgh and New Orleans use dark home jerseys.
  const teams = [
    ["ARI", "Arizona Cardinals", "97233f", "ffb612"],
    ["ATL", "Atlanta Falcons", "a71930", "000000"],
    ["BAL", "Baltimore Ravens", "241773", "9e7c0c"],
    ["BUF", "Buffalo Bills", "00338d", "c60c30"],
    ["CAR", "Carolina Panthers", "0085ca", "101820"],
    ["CHI", "Chicago Bears", "0b162a", "c83803"],
    ["CIN", "Cincinnati Bengals", "fb4f14", "000000"],
    ["CLE", "Cleveland Browns", "311d00", "ff3c00"],
    ["DAL", "Dallas Cowboys", "041e42", "869397"],
    ["DEN", "Denver Broncos", "fb4f14", "002244"],
    ["DET", "Detroit Lions", "0076b6", "b0b7bc"],
    ["GB", "Green Bay Packers", "203731", "ffb612"],
    ["HOU", "Houston Texans", "03202f", "a71930"],
    ["IND", "Indianapolis Colts", "002c5f", "a2aaad"],
    ["JAX", "Jacksonville Jaguars", "006778", "d7a22a"],
    ["KC", "Kansas City Chiefs", "e31837", "ffb81c"],
    ["LV", "Las Vegas Raiders", "000000", "a5acaf"],
    ["LAC", "Los Angeles Chargers", "0080c6", "ffc20e"],
    ["LAR", "Los Angeles Rams", "003594", "ffa300"],
    ["MIA", "Miami Dolphins", "008e97", "fc4c02"],
    ["MIN", "Minnesota Vikings", "4f2683", "ffc62f"],
    ["NE", "New England Patriots", "002244", "c60c30"],
    ["NO", "New Orleans Saints", "101820", "d3bc8d"],
    ["NYG", "New York Giants", "0b2265", "a71930"],
    ["NYJ", "New York Jets", "125740", "ffffff"],
    ["PHI", "Philadelphia Eagles", "004c54", "a5acaf"],
    ["PIT", "Pittsburgh Steelers", "101820", "ffb612"],
    ["SF", "San Francisco 49ers", "aa0000", "b3995d"],
    ["SEA", "Seattle Seahawks", "002244", "69be28"],
    ["TB", "Tampa Bay Buccaneers", "d50a0a", "ff7900"],
    ["TEN", "Tennessee Titans", "4b92db", "0c2340"],
    ["WAS", "Washington Commanders", "5a1414", "ffb612"],
  ]
  const list = new Map(
    teams.map(([code, label, base, accent]) => {
      // Shift shadows towards navy, highlights towards daylight.
      function shade(hex, amount) {
        const rgb = hex.match(/../g).map((pair) => parseInt(pair, 16))
        const target = amount < 0 ? [7, 10, 30] : [248, 250, 255]
        return (
          "#" +
          rgb
            .map((value, i) =>
              Math.round(value + (target[i] - value) * Math.abs(amount))
                .toString(16)
                .padStart(2, "0"),
            )
            .join("")
        )
      }
      const ramp = (color) => [-0.58, -0.26, 0, 0.2, 0.45, 0.88].map((n) => shade(color, n))
      const paleHelmet = [
        "GB",
        "CLE",
        "IND",
        "DAL",
        "DET",
        "NO",
        "LV",
        "LAC",
        "LAR",
        "SF",
        "TB",
      ].includes(code)
      const kit = {
        name: code,
        label,
        jersey: ramp(base),
        trim: "#" + accent,
        helmet: ramp(paleHelmet ? accent : base),
        stripe: "#" + (paleHelmet ? base : accent),
        pants: [shade(accent, -0.25), "#" + accent],
        // Separate the defenses from blue and teal home colors.
        awayRed: parseInt(base.slice(4, 6), 16) > parseInt(base.slice(0, 2), 16) + 18 || code === "NYJ",
      }
      return [code, kit]
    }),
  )
  function resolve(value) {
    if (typeof value !== "string") return ""
    const code = value.trim().toUpperCase()
    return list.has(code) ? code : ""
  }
  function fromLink(query) {
    const params = new URLSearchParams(query)
    return resolve(params.get("team")) || resolve(params.get("favorite_franchise"))
  }
  return { list, resolve, fromLink }
})()
if (typeof module !== "undefined") module.exports = { Kits, Teams }
