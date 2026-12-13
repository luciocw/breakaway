function createRenderer(field) {
  const W = field.width,
    H = field.height
  const ctx = field.getContext("2d", { alpha: false })
  let c = ctx
  const floor = Math.floor,
    r = Math.round,
    max = Math.max,
    min = Math.min,
    abs = Math.abs,
    sin = Math.sin,
    cos = Math.cos,
    PI = Math.PI
  const clamp = (n, a = 0, b = 1) => max(a, min(n, b))
  const tile = (w, h) => {
    let cv = document.createElement("canvas")
    cv.width = w
    cv.height = h
    let m = cv.getContext("2d")
    m.imageSmoothingEnabled = false
    return m
  }
  ctx.imageSmoothingEnabled = false
  const ink = "#0a142f",
    paper = "#fff8d9",
    gold = "#ffdc43",
    flame = "#ff5626",
    ice = "#75f0ef"
  function box(x, y, w, h, col) {
    if (w <= 0 || h <= 0) return
    c.fillStyle = col
    c.fillRect(r(x), r(y), r(w), r(h))
  }
  function oval(x, y, rx, ry, col) {
    for (let i = -ry; i <= ry; i++) {
      let w = r(rx * Math.sqrt(1 - (i * i) / (ry + 0.22) ** 2))
      box(x - w, y + i, 2 * w + 1, 1, col)
    }
  }
  function stroke(x, y, x1, y1, thick, col) {
    let len = max(abs(x - x1), abs(y - y1), 1)
    for (let n = 0; n <= len; n++)
      box(
        x + ((x1 - x) * n) / len - thick / 2,
        y + ((y1 - y) * n) / len - thick / 2,
        thick,
        thick,
        col,
      )
  }
  const bits = {
    A: [14, 27, 27, 31, 27, 27, 27],
    B: [30, 27, 27, 30, 27, 27, 30],
    C: [15, 24, 24, 24, 24, 24, 15],
    D: [30, 27, 27, 27, 27, 27, 30],
    E: [31, 24, 24, 30, 24, 24, 31],
    F: [31, 24, 24, 30, 24, 24, 24],
    G: [15, 24, 24, 27, 27, 27, 15],
    H: [27, 27, 27, 31, 27, 27, 27],
    I: [31, 6, 6, 6, 6, 6, 31],
    J: [31, 3, 3, 3, 3, 27, 14],
    K: [27, 27, 28, 24, 28, 27, 27],
    L: [24, 24, 24, 24, 24, 24, 31],
    M: [17, 27, 31, 31, 21, 17, 17],
    N: [19, 27, 31, 31, 31, 27, 25],
    O: [14, 27, 27, 27, 27, 27, 14],
    P: [30, 27, 27, 30, 24, 24, 24],
    Q: [14, 27, 27, 27, 27, 30, 15],
    R: [30, 27, 27, 30, 28, 27, 27],
    S: [15, 24, 24, 14, 3, 3, 30],
    T: [31, 6, 6, 6, 6, 6, 6],
    U: [27, 27, 27, 27, 27, 27, 14],
    V: [27, 27, 27, 27, 27, 14, 4],
    W: [17, 17, 17, 21, 31, 31, 10],
    X: [27, 27, 14, 4, 14, 27, 27],
    Y: [27, 27, 27, 14, 6, 6, 6],
    Z: [31, 3, 6, 12, 24, 24, 31],
    " ": [0, 0, 0, 0, 0, 0, 0],
    0: [14, 27, 27, 27, 27, 27, 14],
    1: [6, 14, 6, 6, 6, 6, 15],
    2: [30, 3, 3, 14, 24, 24, 31],
    3: [30, 3, 3, 14, 3, 3, 30],
    4: [27, 27, 27, 31, 3, 3, 3],
    5: [31, 24, 24, 30, 3, 3, 30],
    6: [15, 24, 24, 30, 27, 27, 14],
    7: [31, 3, 3, 6, 12, 12, 12],
    8: [14, 27, 27, 14, 27, 27, 14],
    9: [14, 27, 27, 15, 3, 3, 30],
    "!": [6, 6, 6, 6, 6, 0, 6],
  }
  function word(s, x, y, sx, sy, col, slant = 0) {
    let ox = x - ((s.length * 6 - 1) * sx) / 2
    for (let j = 0; j < s.length; j++) {
      let code = bits[s[j]]
      for (let l = 0; l < 7; l++)
        for (let k = 0; k < 5; k++)
          if (code[l] & (16 >> k))
            box(ox + (j * 6 + k) * sx + floor((3 - l) * slant), y + l * sy, sx, sy, col)
    }
  }
  function bolt(x, y, s, col) {
    const arr = [
      "   ####",
      "  #### ",
      " ####  ",
      "#######",
      "  #### ",
      "  ###  ",
      " ##    ",
      " #     ",
    ]
    arr.forEach((row, i) => {
      for (let j = 0; j < 7; j++)
        if (row[j] === "#") box(x + (j - 3) * s, y + (i - 4) * s, s, s, col)
    })
  }
  let seed = 92
  function rnd() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const noise = Array.from({ length: 2750 }, () => [rnd() * 32 - 16, 12 - rnd() * 47, rnd()])
  const crowds = new Map()
  function terrace(venue) {
    if (crowds.has(venue)) return crowds.get(venue)
    const stands = tile(320, 180)
    c = stands
    const [shadow, seat, primary, light] = venue.seats
    box(0, 0, 320, 180, shadow)
    const colors = [seat, primary, light, "#fff5dd", "#2c4f98", seat, "#30446e", primary]
    for (let row = 0; row < 14; row++) {
      let y = row * 12
      for (let x = 0; x < 320; x += 6) {
        if ((x + 6) % 78 === 0) {
          for (let i = 0; i < 4; i++) box(x, y + i * 3, 6, 2, "#667195")
          continue
        }
        const u = x + r(rnd()),
          v = y + r(rnd() * 3)
        const shirt = colors[floor(rnd() * colors.length)]
        box(u, v, 4, 4, rnd() > 0.35 ? "#eeae74" : "#b26f4d")
        box(u - 1, v, 5, 2, rnd() < 0.2 ? paper : ink)
        box(u - 1, v + 4, 6, 5, shirt)
        box(u, v + 4, 2, 2, "#fff5d460")
        if (rnd() > 0.6) box(u + 4, v + 2, 1, 5, shirt)
      }
    }
    for (let y of [38, 90, 132, 156]) {
      box(0, y, 320, 5, ink)
      box(0, y, 320, 1, light)
      for (let x = 0; x < 320; x += 6) box(x, y + 3, 3, 1, primary)
    }
    // Pitch-side ribbon boards.
    box(0, 163, 320, 17, ink)
    for (let x = 0; x < 320; x += 80) {
      box(x, 164, 78, 13, shadow)
      for (let j = 0; j < 12; j++) stroke(x + j * 6, 177, x + 5 + j * 6, 164, 2, "#ffffff0c")
      word(venue.sign, x + 39, 167, 1, 1, light, 0.25)
      box(x, 178, 78, 2, primary)
    }
    c = ctx
    crowds.set(venue, stands.canvas)
    return stands.canvas
  }
  function backdrop(venue, back, tm) {
    const [shadow, seat, primary, light] = venue.seats
    const roof = Math.min(74, back - 32)
    c.drawImage(Stadiums.panorama(venue), -16 - r(camX * 3), roof - 78)
    // The upper bowl curves up at the sidelines, below the horizon.
    const stands = terrace(venue)
    for (let x = 0; x < W; x += 6) {
      const side = abs(144 - x) / 144
      const h = r(side ** 3 * (venue === Stadiums.list[1] ? 26 : 16))
      const top = roof - h
      c.drawImage(
        stands,
        x + 16 + r(camX * 5),
        180 - back + top,
        6,
        back - top,
        x,
        top,
        6,
        back - top,
      )
      box(x, top - 4, 6, 4, shadow)
      box(x, top - 3, 5, 1, light)
      if (venue === Stadiums.list[1] && side > 0.64) {
        box(x, top - 9, 6, 3, primary)
        box(x, top - 5, 6, 1, light)
      }
      if (venue === Stadiums.list[2]) box(x, top - 5, 6, 2, "#ebfaff")
    }
    for (const x of [19, 269]) {
      let y = max(4, roof - 54)
      box(x - 2, y + 9, 5, roof - y - 24, shadow)
      box(x, y + 9, 1, roof - y - 24, seat)
      for (let i = 0; i < 4; i++)
        box(x - 18 + i * 2, y - 3 - i * 2, 36 - 4 * i, 20 + 4 * i, light + "19")
      box(x - 14, y, 29, 13, ink)
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 6; col++) {
          box(x - 12 + col * 4, y + 1 + row * 4, 3, 3, (col + row) % 4 ? paper : light)
        }
      box(x - 14, y + 13, 29, 1, primary)
      for (let col = 0; col < 5; col++) {
        const fx = x < 144 ? col * 15 + 28 : 260 - col * 15
        const fy = roof - 14 - r(9 * (1 - col / 4) ** 2)
        box(fx, fy, 1, 10, paper)
        for (let j = 0; j < 9; j++)
          box(fx + j, fy + r(1.3 * sin(tm * 0.19 + j * 0.52)), 1, 5, col % 2 ? primary : light)
      }
    }
    for (let j = 0; j < 18; j++) {
      const x = (j * 93 + floor(tm / 42) * 47) % W,
        y = back - 20 - ((j * 13) % max(1, back - roof - 20))
      if ((j * 11 + floor(tm / 17)) % 7 === 0 && y >= roof) {
        box(x - 1, y, 3, 1, paper)
        box(x, y - 1, 1, 3, paper)
      }
    }
  }
  function precipitation(weather, tm, goal) {
    if (weather === "clear") return
    const snow = weather === "snow"
    // Keep falling particles behind the sprites and the cut indicators.
    for (let i = 0; i < (snow ? 115 : 95); i++) {
      const y = (i * 109 + tm * (snow ? 0.48 + (i % 5) * 0.2 : 5 + (i % 4))) % H
      const x = (W + i * 193 + (snow ? sin(i + tm * 0.046) * 6 + tm * 0.3 : -y * 0.26)) % W
      if (snow) {
        const size = i % 4 ? 1 : 2
        box(x, y, size, size, i % 3 ? "#fffefdbe" : "#b7f6ff85")
      } else {
        box(x, y, 1, 4, "#b6eeff66")
        box(x - 1, y + 4, 1, 3, "#86d5ff52")
        if (y > goal && i % 4 === 1) box(x - 3, y + 7, 4, 1, "#aaecff80")
      }
    }
  }
  let ground,
    camX,
    cameraLift = 0
  function vscale(z) {
    return 1 / (1 + 0.031 * (z - ground))
  }
  function Y(z) {
    const dz = z - ground
    return r(334 - cameraLift - (dz * 21) / (1 + 0.082 * dz))
  }
  function X(x, z) {
    return r(144 + (x - camX) * 21 * vscale(z))
  }
  function pitch(s, tm, venue, weather) {
    const [deep, band, accent, detail] = venue.zone
    const snow = weather === "snow"
    const p = s.actors[0]
    ground = 12 - s.length + p.z
    camX = p.x * 0.16
    let back = Y(22),
      line = Y(12),
      mid = X(0, 17)
    box(0, 0, W, H, ink)
    backdrop(venue, back, tm)
    // Painted turf and alternating mowing bands.
    box(0, line, W, H, "#188460")
    for (let z = floor(ground) - 4; z < 12; z++) {
      let a = Y(z + 1),
        b = Y(z)
      if (a >= H || b < 0) continue
      box(0, a, W, b - a, venue.grass[(z + 113) % 10])
      if (snow) box(0, a, W, b - a, "#afdbff45")
      if (weather === "rain") box(0, a, W, b - a, "#052b4652")
      for (let side of [-1, 1]) {
        let l = X(side * 8.1, z),
          ll = X(side * 8.1, z + 1)
        for (let j = 0; j < b - a; j++) {
          let u = r(ll + ((l - ll) * j) / (b - a))
          box(side > 0 ? u : 0, a + j, side > 0 ? W - u : u, 1, snow ? "#c7e5f2" : "#082a45a8")
          box(u - 1, a + j, 3, 1, snow ? paper : "#d1e6c9")
          box(u + side * 5 - 1, a + j, 2, 1, (z + 100) % 2 === 0 ? "#fb723d" : "#fdefba")
        }
      }
    }
    for (let pt of noise) {
      let [xx, z, n] = pt
      z += Math.floor((ground + 43 - z) / 47) * 47
      const y = Y(z),
        x = X(xx, z)
      if (z < ground - 4 || z > 12 || x < -4 || x > W || y > H) continue
      if (snow && n > 0.73) box(x - 2, y, n > 0.94 ? 7 : 4, n > 0.94 ? 2 : 1, "#e8faff70")
      if (weather === "rain" && n > 0.86) {
        box(x - 6, y, 11, 2, "#0e24492b")
        box(x - 3, y + 1, 5, 1, n > 0.94 ? detail + "80" : "#71bdef70")
      }
      box(
        x,
        y,
        n > 0.92 ? 3 : n > 0.67 ? 2 : 1,
        1,
        n < 0.41 ? "#002d3b33" : n > 0.9 ? "#b8f87c30" : "#8ff8ac20",
      )
    }
    for (let z = floor(ground) - 4; z < 12; z++) {
      let y = Y(z),
        u = vscale(z)
      if (y > H) continue
      if (z - ground > 27) {
        if ((z + 8) % 5 === 0) box(0, y, W, 1, "#b7e4bd88")
        continue
      }
      if ((z + 8) % 5 === 0) {
        box(0, y, W, 2, "#b7e4bd")
        box(0, y + 2, W, 1, "#cefacc55")
      }
      for (let a of [-6.5, -2.8, 2.8, 6.5]) {
        box(X(a, z) - 5 * u, y, 10 * u, 2, "#a1d9b2")
      }
    }

    for (let yards = 10; yards <= 90; yards += 10) {
      const number = Math.min(yards, 100 - yards),
        z = 12 - yards,
        y = Y(z)
      if (z < ground - 4 || z > ground + 34 || y > 424 || y < 4) continue
      const size = clamp(r(vscale(z) * 3), 1, 3)
      for (let i of [-1, 1]) {
        const x = X(i * 5.15, z)
        c.save()
        c.translate(x, y)
        c.rotate((-i * PI) / 2)
        word(String(number), 0, -3 * size, size, size, "#c5e7c0")
        c.restore()
        for (let k = 0; k <= size; k++) box(x - k, y - 8 * size + k, k * 2 + 1, 1, "#c5e7c0")
      }
    }
    function fieldLine(distance, color) {
      const z = 12 - s.length + distance
      if (z < ground - 4) return
      const left = X(-8, z)
      box(left, Y(z), X(8, z) - left, 3, color)
    }
    fieldLine(Game.LOS, "#46baff")
    if (s.marker < s.length) fieldLine(s.marker, "#ffdf32")
    // Inlaid end-zone lettering.
    box(0, back, W, line - back, deep)
    for (let y = back; y < line; y++) {
      let q = (y - back) / (line - back)
      for (let i = -14; i <= 14; i++) {
        box(mid + (i * 24 - 22 * q) * (1 + 0.2 * q), y, 12, 1, band)
      }
    }
    box(0, back, W, 2, "#fcf1cc")
    box(0, back + 3, W, 2, accent)
    if (line - back >= 12) {
      let sy = clamp(r((line - back) / 24), 1, 5),
        wy = r((back + line - 7 * sy) / 2) - 2
      let sx = line - back > 138 ? 4 : line - back > 61 ? 3 : 2
      for (let j = 5; j >= 1; j--)
        word("BREAKAWAY", mid - j * 0.4, wy + j, sx, sy, j > 2 ? ink : accent, 1)
      word("BREAKAWAY", mid, wy, sx, sy, "#fff0bd", 1)
      for (let side of [-1, 1]) {
        bolt(mid + side * (sx * 27 + 17), wy + sy * 3.7, 2, detail)
        for (let j = 0; j < 3; j++)
          stroke(
            mid + side * (sx * 27 + 34 + j * 7) - 4,
            wy + sy * 5,
            mid + side * (sx * 27 + 34 + j * 7) + 3,
            wy + sy * 2.3,
            3,
            accent,
          )
      }
    }
    box(0, line - 3, W, 2, accent)
    box(0, line, W, 3, "#fffcdd")
    // Uprights. The padded support stays behind the play.
    let x = X(0, 22),
      w = r(62 * vscale(22)),
      base = back
    box(x - 3, base - 21, 7, 22, "#14263d")
    box(x - 2, base - 20, 4, 21, "#395790")
    box(x - 1, base - 38, 3, 20, gold)
    box(x - w, base - 40, w * 2 + 2, 3, "#ffbe28")
    const top = base - Math.max(51, r(116 * vscale(22)))
    for (let k of [-1, 1]) {
      box(x + w * k - 1, top, 3, base - top - 38, "#ffc52c")
      box(x + w * k - 1, top, 1, base - top - 39, "#fff5a6")
      box(x + w * k - 1, top, 7, 3, "#ff5d32")
    }
    precipitation(weather, tm, line)
  }
  // One pixel grid per pose. The silhouettes are drawn at native resolution and scaled with nearest-neighbor sampling.
  const spriteCache = new Map()
  const cold = ["#141936", "#1b2861", "#204698", "#2966bf", "#45c4fc", "#a7f5ff"]
  const away = ["#491731", "#902439", "#c53737", "#f5643a", "#ffb960", "#ffe2a5"]
  function makeSprite(
    num,
    frame,
    lean,
    front,
    held,
    dive,
    lift,
    kit,
    attack = true,
    extension = 0,
    tuck = 0,
  ) {
    const key = [
      num,
      frame,
      lean,
      +front,
      extension,
      tuck,
      +held,
      +dive,
      lift,
      attack ? kit.cacheKey || kit.name : kit.awayRed ? "red" : "blue",
    ].join("/")
    if (spriteCache.has(key)) return spriteCache.get(key)
    let ox = c
    c = tile(70, 72)
    let hero = num === 28,
      pal = attack ? kit.jersey : kit.awayRed ? away : cold,
      trim = attack ? kit.trim : kit.awayRed ? "#ffe562" : "#48f9df",
      glove = attack ? kit.trim : kit.awayRed ? "#ffd558" : "#48f9eb"
    let skin =
      num === 28
        ? ["#552435", "#80312c", "#c96838", "#ffba69"]
        : ["#482038", "#72333a", "#a95138", "#ef8752"]
    let helmet = attack
      ? kit.helmet
      : ["#375084", "#597aa6", "#80bfdf", "#c2e6ea", "#f5f5ed", "#ffffff"]
    let ph = (frame * PI) / 4,
      bob = [0, -1, -2, -1, 0, -1, -2, -1][frame]
    c.translate(35, 63)
    // Knees, striped socks and cleats
    for (let side of [-1, 1]) {
      const stride = cos(ph) * side,
        a = held ? 0.23 : 1
      let k = side * (4 + (held ? 2 : 0)),
        foot = k + side * (held ? 5 : 2) - lean * 2
      let y = -2 - r(a * (2.9 + stride * 3.4)) + bob
      if (dive) y = -3 + side * 2
      let ky = -12 - r(a * stride * 2) + bob
      if (tuck) {
        ky -= tuck
        foot += side * tuck
        y = -4 - tuck * (side > 0 ? 2 : 1)
      }
      stroke(k, -18, k + side, ky, 9, ink)
      stroke(k + side, ky, foot, y, 7, ink)
      stroke(k + side, ky, foot, y, 5, "#79a2c5")
      stroke(k, ky, foot - 1, y, 3, "#f2f3dd")
      stroke(k, -17, k + side, ky, 7, attack ? kit.pants[0] : kit.awayRed ? "#5c1b37" : "#09849d")
      stroke(
        k - 1,
        -17,
        k + side - 1,
        ky,
        3,
        attack ? kit.pants[1] : kit.awayRed ? "#db4739" : "#31d5cb",
      )
      box(k + side * 3 - 1, ky - 5, 2, 6, attack ? pal[3] : trim)
      box(k + side - 2, ky + 2, 5, 2, attack ? "#0e224c" : "#095979")
      box(foot - 3, y - 1, 7, 4, ink)
      box(foot - 2, y - 2, 5, 6, ink)
      box(foot - 2, y - 1, 5, 3, trim)
      if (stride > 0.1 && !held) {
        box(foot - 2, y + 1, 5, 2, "#313f64")
        box(foot - 2, y + 1, 1, 1, paper)
        box(foot + 2, y + 1, 1, 1, paper)
      } else box(foot - 2, y - 1, 4, 1, paper)
    }
    c.translate((lean * 1.5) | 0, bob)
    box(-8, -23, 16, 7, ink)
    box(-7, -20, 14, 4, attack ? kit.pants[0] : kit.awayRed ? "#7d183e" : "#1398ad")
    box(-6, -17, 12, 2, ink)
    box(-7, -22, 14, 2, "#c6e3df")
    box(-1, -22, 3, 2, "#435279")
    // Shoulder pads, arms and gloves
    for (let k of [-1, 1]) {
      let swing = r(k * 4 * cos(ph)),
        ax = k * 13,
        ay = -25 + swing,
        wx = k * 12,
        wy = -21 + swing
      if (hero && k > 0) {
        wx = 13
        wy = -22
        ay = -22
      }
      if (extension && k < 0) {
        ax = -13 - extension
        ay = -31
        wx = -13 - 2 * extension
        wy = -30 - r(extension / 2)
      }
      if (lift) {
        ax = k * (14 + lift)
        ay = -26 - lift * 3
        wx = k * (14 + lift)
        wy = -21 - lift * 7
      }
      if (held) {
        ay = -34
        ax = k * 15
        wx = 13 * k
        wy = -38
      }
      if (dive) {
        ay = -38
        ax = k * 11
        wx = 14 * k
        wy = -45
      }
      stroke(k * 10, -32, ax, ay, 9, ink)
      stroke(ax, ay, wx, wy, 8, ink)
      stroke(k * 10, -32, ax, ay, 7, skin[1])
      stroke(k * 10 - 1, -31, ax - 1, ay, 4, skin[2])
      stroke(ax, ay, wx, wy, 6, ink)
      stroke(ax - 1, ay, wx - 1, wy, 3, "#36466a")
      box(wx - 3, wy - 2, 7, 2, paper)
      box(wx - 3, wy, 7, 4, ink)
      box(wx - 2, wy, 5, 3, glove)
      box(wx - 2, wy, 4, 1, "#fffacc")
    }
    c.translate(lean * 2, 0)
    box(-10, -35, 20, 11, ink)
    box(-9, -33, 18, 11, ink)
    box(-8, -34, 16, 12, pal[0])
    box(-8, -34, 15, 10, pal[1])
    box(-7, -34, 14, 8, pal[2])
    box(-7, -34, 12, 2, pal[3])
    box(-7, -31, 1, 7, pal[3])
    for (let k of [-1, 1]) {
      const u = k * 10
      oval(u, -33, 6, 5, ink)
      box(u - 5, -34, 11, 6, ink)
      oval(u, -33, 5, 4, pal[1])
      oval(u - 1, -34, 4, 3, pal[2])
      box(u - 3, -37, 7, 2, pal[3])
      box(u - 3, -37, 4, 1, pal[4])
      box(u - 5, -35, 2, 3, pal[3])
      box(u - 4, -31, 9, 2, trim)
      box(u - 4, -29, 8, 1, pal[0])
      box(u - 4, -28, 8, 1, paper)
    }
    let oy = front ? -29 : -30
    word(String(num), 0, oy + 1, 1, 1, pal[0])
    word(String(num), 0, oy, 1, 1, "#fff5d7")
    if (hero) {
      c.save()
      c.translate(lift ? 1 + lift : 0, -lift * 7)
      oval(13, -24, 5, 7, ink)
      oval(13, -24, 4, 6, "#84312a")
      oval(12, -25, 3, 4, "#b95227")
      box(10, -28, 6, 1, "#ffcc8f")
      box(10, -20, 6, 1, "#ffcc8f")
      box(12, -26, 1, 5, "#fff5c2")
      box(11, -25, 3, 1, paper)
      box(11, -23, 3, 1, paper)
      box(14, -21, 4, 3, "#ffa12d")
      box(15, -22, 3, 1, "#ffe780")
      c.restore()
    }
    // Helmet has a stepped colour ramp and a crown stripe that turns with the runner.
    c.translate(lean, -41)
    let off = lean * 2
    oval(0, 0, 11, 10, ink)
    oval(0, 0, 10, 9, helmet[0])
    oval(0, -1, 10, 8, helmet[1])
    oval(-1, -2, 9, 7, helmet[2])
    oval(-1, -3, 8, 6, helmet[3])
    oval(-2, -5, 7, 4, helmet[4])
    box(-6, -7, 5, 2, helmet[5])
    box(-8, -4, 3, 2, helmet[5])
    for (let y = -9; y <= (front ? 0 : 7); y++) {
      let x = r(off * (front ? (y + 10) / 10 : -(y + 1) / 11))
      box(x - 2, y, 5, 1, attack ? kit.trim : kit.awayRed ? "#92182d" : "#20448f")
      box(x - 1, y, 3, 1, attack ? kit.stripe : kit.awayRed ? "#ffb425" : "#13cdd4")
    }
    for (let k of [-1, 1]) {
      let x = 9 * k
      box(x - 2, 1, 5, 6, ink)
      box(x - 1, 2, 3, 4, helmet[2])
      box(x - 1, 3, 2, 2, helmet[0])
    }
    if (front) {
      c.translate(lean, 0)
      box(-9, -2, 18, 7, ink)
      box(-8, -1, 16, 4, "#152648")
      box(-7, -1, 8, 1, "#77faff")
      box(1, 0, 5, 1, "#1885ce")
      box(-8, 4, 16, 4, "#17213e")
      box(-6, 8, 12, 2, ink)
      box(-7, 4, 14, 1, "#49759a")
      box(-6, 7, 12, 1, "#5c729b")
      box(-4, 3, 1, 5, "#a1d2e9")
      box(3, 3, 1, 5, "#7eaac7")
      box(-2, 8, 5, 2, helmet[2])
    } else {
      box(-6, 6, 12, 3, helmet[0])
      box(-5, 6, 10, 1, ink)
      box(-3, 7, 6, 2, "#fcf1cd")
      box(-9, 0, 4, 2, helmet[4])
    }
    const img = c.canvas
    c = ox
    if (spriteCache.size >= 480) spriteCache.delete(spriteCache.keys().next().value)
    spriteCache.set(key, img)
    return img
  }

  function details(a, i, tm, s) {
    const z = a.z + 12 - s.length,
      x = X(a.x, z),
      y = Y(z),
      k = clamp(vscale(z), 0.52, 1.12) * (i === 0 ? 1 : 0.8)
    const step = tm * (i === 0 ? 0.43 : 0.34) + i * 2
    const frame = a.down ? 5 : !s.tick || a.held ? 0 : floor(step) % 8
    const lean = a.down ? a.sign : abs(a.vx) > 0.75 ? Math.sign(a.vx) : 0
    const facing = !a.attack && (!a.passed || a.down)
    return { a, x, y, k, i, step, frame, lean, facing }
  }
  function base(v, tm) {
    let { a, x, y, k, i } = v
    c.save()
    c.globalAlpha = 0.29
    for (let j = 0; j < 14; j++)
      box(x - 10 * k - j * 0.91 * k, y + j * k * 0.66, 22 * k, 2, "#081334")
    c.globalAlpha = 0.58
    oval(x, y, r(k * (a.down ? 23 : 14)), r(k * 4), "#082344")
    c.restore()
    if (a.locked && !a.passed) {
      if (a.pursuing) {
        // The tip points to the side the hunter has already committed to.
        const dx = a.sign * 6
        for (let j = 0; j < 5; j++) box(x + dx - j, y + 14 - j, 1 + 2 * j, 1, j < 2 ? gold : flame)
      }
      // The red chevrons appear when this defender can no longer change his target.
      for (let side of [-1, 1]) {
        let ex = x + side * 12 * k
        stroke(ex + side * 4, y + 3, ex, y + 6, 3, "#641c39")
        stroke(ex, y + 6, ex - side * 5, y + 6, 3, "#641c39")
        stroke(ex + side * 4, y + 2, ex, y + 5, 2, "#ff5432")
        stroke(ex, y + 5, ex - side * 5, y + 5, 2, "#ffcc4b")
      }
    }
    if (i === 0) {
      for (let h = 0; h < 2; h++)
        for (let b = 0; b < 150; b++) {
          let u = (2 * PI * b) / 150
          if (Math.cos(u * 4 + tm * 0.047) > 0.95) continue
          box(x + cos(u) * (21 - h), y + sin(u) * (7.7 - h), 2, 1, h ? gold : "#493e28")
        }
      const cy = y + 12 + r(1.4 * sin(tm * 0.09))
      for (let n = 0; n < 5; n++) box(x - n, cy + n, 1 + 2 * n, 1, n === 0 ? paper : gold)
    }
  }
  function kickUp(x, y, age, dir, weather) {
    const wet = weather === "rain",
      snow = weather === "snow"
    for (let j = 0; j < 13; j++) {
      const t = (age - (j % 4)) / 12
      if (t < 0 || t > 1) continue
      const px = x - dir * (7 + t * (9 + j * 2)),
        py = y + 17 * t - sin(t * PI) * (wet ? 12 : 6) * (1 + (j % 4) * 0.22)
      const color = snow
        ? "#edffff"
        : wet
          ? j % 2
            ? "#b1f5ff"
            : "#65c2ff"
          : j % 2
            ? "#c3df6b"
            : "#6cbd4d"
      box(px, py, (j % 3) + 1, wet ? 3 : 2, color)
    }
  }
  function person(v, s, tm, style) {
    const { a, x, y, k, i, frame, lean, facing } = v
    let hold = a.held
    let win = i === 0 && s.outcome === "td",
      age = tm - s.tick
    let lift = win ? clamp(floor(age / 3), 0, 4) : 0
    let hop = win ? r(sin(PI * clamp((age - 7) / 26)) * 12) : 0
    if (win && (style.double || s.score % 2 === 0)) {
      const jump = clamp(age / 52)
      hop = r(14 * abs(sin(2 * PI * jump)))
      lift = r(4 * abs(sin(2 * PI * jump)))
    }
    const caught = s.tackler && (i === 0 || a.num === s.tackler)
    const skill = i === 0 && !s.done ? s.skill : null
    const t = skill ? (s.tick - skill.start) / skill.duration : 0
    const arc = sin(PI * t)
    const turn = skill?.kind === "spin" ? t * 2 * PI * skill.side : 0
    const extension = skill?.kind === "arm" ? r(8 * Math.min(1, 2 * arc)) : 0
    const tuck = skill?.kind === "hurdle" ? r(7 * arc) : 0
    if (tuck) hop = r(32 * 4 * t * (1 - t))
    const diving = a.low && !a.passed && !caught && a.z - s.actors[0].z < 2.6
    const dive = diving || a.down || a.num === s.tackler
    const visitor = !a.attack && style.visitor
    const img = makeSprite(
      a.num,
      win ? 2 : frame,
      win ? 0 : turn ? r(sin(turn)) : lean,
      facing || cos(turn) < 0,
      hold,
      dive,
      lift,
      visitor || style.kit,
      a.attack || !!visitor,
      extension,
      tuck,
    )
    const cutting = i === 0 && !skill && !s.done && s.tick - a.cutAt < 16 && lean !== 0
    if (cutting) kickUp(x, y, s.tick - a.cutAt, lean, style.weather)
    if (i === 0 && !s.done && s.tick > 0 && style.weather !== "clear") {
      for (let foot of [-1, 1]) {
        const z = (tm + (foot === 1 ? 7 : 0)) % 14
        if (z < 7)
          box(
            x + 6 * foot - z * a.vx * 0.21 - 3,
            y + 3 + z * 2,
            5,
            2,
            style.weather === "rain" ? "#8fdceda1" : "#e1ffffb8",
          )
      }
    }
    const stride = !a.down && s.tick > 1 && !hold && !s.done
    if (stride) {
      for (let j = 0; j < 6; j++) {
        let f = ((tm + i * 3 + 5 * j) % 22) / 22,
          dx = sin((j + 1) * 151 + i) * 9
        let tx = x - f * a.vx * 5 + dx,
          ty = y - (facing ? 1 : -1) * f * 23
        box(
          tx,
          ty,
          1 + (j % 2),
          1,
          style.weather === "rain"
            ? "#8cd4fa"
            : style.weather === "snow"
              ? "#efffff"
              : j % 2
                ? "#a4d563"
                : "#3eaa55",
        )
      }
    }
    const runner = s.actors[0]
    let over =
      !s.done && i !== 0 && a.z < runner.z && runner.z - a.z < 2.25 && abs(a.x - runner.x) < 1.35
    if (over) c.globalAlpha = 0.65
    // Plant the outside foot on a cut. A missed dive tips about the hips and
    // follows a short arc before landing, independent of the collision model.
    if (skill) {
      c.save()
      c.translate(x, y - hop)
      if (turn) {
        for (let j = 0; j < 24; j++) {
          const angle = turn - j * 0.09 * skill.side
          box(r(23 * cos(angle)), -19 + r(6 * sin(angle)), 3, 2, j < 9 ? paper : gold)
        }
        c.scale(0.56 + 0.44 * abs(cos(turn)), 1)
        c.rotate(0.13 * sin(turn))
      }
      if (extension && skill.side > 0) c.scale(-1, 1)
      c.drawImage(img, -35, -63)
      c.restore()
    } else if (diving) {
      c.save()
      c.translate(x, y)
      c.rotate((a.sign || 1) * clamp((2.6 - a.z + runner.z) / 2) * 1.25)
      c.drawImage(img, -r(35 * k), -r(63 * k), r(70 * k), r(70 * k))
      c.restore()
    } else if (caught || a.down || cutting) {
      const fallen = caught || a.down
      const direction = caught
        ? s.actors.find((d) => d.num === s.tackler).x > runner.x
          ? -1
          : 1
        : a.sign
      const t = clamp(
        (caught ? age : a.down ? tm - a.passedAt : s.tick - a.cutAt) / (fallen ? 11 : 12),
      )
      const pivot = r(20 * k)
      const pitch = fallen ? direction * PI * 0.5 * t : lean * 0.17 * sin(PI * t)
      const dx = fallen ? direction * t * (i === 0 ? 12 : 4) : 0
      const dy = fallen ? t * (pivot - 8) - sin(t * PI) * (caught ? 2 : 5) : sin(t * PI) * 2
      c.save()
      c.translate(r(x + dx), r(y - pivot + dy))
      c.rotate(pitch)
      c.drawImage(img, -r(35 * k), pivot - r(63 * k), r(70 * k), r(70 * k))
      c.restore()
    } else c.drawImage(img, x - r(35 * k), y - r(63 * k) - hop, r(70 * k), r(70 * k))
    if (i === 0 && !caught && !skill && !cutting) {
      // Scuffs accumulate over the course of a match.
      for (let n = 0; n < min(12, s.stats.carries * 2); n++) {
        box(x + ((n * 11) % 17) - 8, y - hop - 20 - ((n * 7) % 6), (n % 3) + 1, 2, "#8d5429ab")
      }
    }
    if (over) c.globalAlpha = 1
    if (a.low && !a.passed && !s.done) {
      const top = y - r(57 * k) - 13 + r(2 * sin(tm * 0.45))
      for (const color of [ink, "#60f6ff"]) {
        const width = color === ink ? 5 : 3
        stroke(x, top, x, top + 10, width, color)
        for (const side of [-1, 1]) stroke(x, top, x + side * 5, top + 5, width, color)
      }
    }
  }

  function paint(s, tm, style, ghostX = null) {
    cameraLift = s.phase === "run" && !s.play ? 49 : 0
    pitch(s, tm, style.venue, style.weather)
    const runner = s.actors[0]
    const free = s.openAt === null ? -1 : s.tick - s.openAt
    const excitement = s.outcome === "td" ? 3 : free >= 0 ? 2 : s.crossed !== null ? 1 : 0
    if (excitement) {
      for (let n = 0; n < excitement * 12; n++) {
        const x = (n * 59 + 7) % W,
          y = Y(22) - 6 - ((n * 7) % 21)
        const lift = r(2 * sin(tm * 0.24 + n))
        box(x, y + lift, 3, 3, n % 2 ? paper : style.venue.seats[2])
        if ((floor(tm / 5) + n) % 11 === 0) {
          box(x - 2, y, 6, 1, paper)
          box(x, y - 2, 1, 5, paper)
        }
      }
    }
    for (const [i, mark] of s.trail.entries()) {
      const z = mark.z + 12 - s.length
      if (z < ground - 4) continue
      const side = ((s.tick / 4 - s.trail.length + i) | 0) % 2 ? 1 : -1
      const x = X(mark.x, z) + side * 6,
        y = Y(z)
      if (style.weather === "snow") box(x, y, 5, 8, "#345a83b5")
      if (style.weather === "rain") {
        const span = runner.z - mark.z
        for (const dir of [-1, 1]) box(x + dir * span * 4, y - span * 2, 3, 2, "#b8ebffcc")
      }
      if (style.ice) box(x, y, 4, 4, ice)
    }
    if (free >= 0 && free < 48) {
      for (let n = 0; n < 16; n++) {
        const x = n % 2 ? W - 1 - ((n * 13) % 47) : (n * 13) % 47
        const y = (tm * 9 + n * 41) % H
        box(x, y, 2, 10 + (n % 8), "#ffef9880")
      }
    }
    if (ghostX !== null) {
      const x = X(ghostX, ground)
      c.save()
      c.globalAlpha = 0.43
      c.drawImage(
        makeSprite(28, floor(s.tick * 0.43) % 8, 0, false, false, false, 0, Kits[2]),
        x - 35,
        271 - cameraLift,
      )
      c.restore()
      if (abs(ghostX - runner.x) > 1.2) word("RIVAL", x, 263 - cameraLift, 1, 1, ice)
    }
    const actors = s.actors
      .map((a, i) => details(a, i, s.tick, s))
      .filter((v) => v.y < 453 && v.y > -5)
      .sort((a, b) => b.a.z - a.a.z)
    for (const p of actors) base(p, tm)
    for (const p of actors) person(p, s, tm, style)
    const t = s.actors[0].z - 1.6
    if (t >= 0 && t < 1.6) {
      const q = t / 1.6,
        o = actors.find((v) => v.a === s.help.blocker)
      for (let k = 0; k < 8; k++) {
        let a = (k * PI) / 4
        box(o.x + cos(a) * 22 * q, o.y - 33 + sin(a) * 17 * q, 3, 2, k % 2 ? paper : gold)
      }
    }
    if (s.tackler && tm - s.tick < 14) {
      const p = actors.find((a) => a.i === 0),
        d = actors.find((a) => a.a.num === s.tackler)
      let x = (p.x + d.x) / 2,
        y = (p.y + d.y) / 2 - 24
      for (let j = 0; j < 10; j++) {
        let t = (j * PI) / 5
        stroke(
          x + cos(t) * 23,
          y + sin(t) * 22,
          x + cos(t) * (j % 2 ? 28 : 33),
          y + sin(t) * (j % 2 ? 28 : 33),
          2,
          j % 2 ? gold : paper,
        )
      }
    }
    if (s.outcome === "td") {
      let u = tm - s.tick
      if (style.gold)
        for (let i = 0; i < 66; i++) box((i * 53) % W, (i * 83 + u * 4) % H, 3, 6, gold)
      for (let side of [-1, 1]) {
        const phase = clamp((u - (side > 0 ? 7 : 1)) / 27)
        if (phase === 0 || phase === 1) continue
        for (let i = 0; i < 18; i++) {
          const angle = (i * PI) / 9,
            radius = (1 - (1 - phase) ** 2) * (i % 2 ? 30 : 40)
          const fx = W / 2 + side * 91 + cos(angle) * radius,
            fy = 51 + sin(angle) * radius + phase * phase * 18
          stroke(
            fx,
            fy,
            fx + cos(angle) * 5,
            fy + sin(angle) * 5,
            phase < 0.7 ? 2 : 1,
            i % 2 ? paper : style.venue.zone[3],
          )
        }
      }
      for (let i = 0; i < 92; i++) {
        let t = (u * 1.9 + sin(i * 2) * 262 + 225) % 396
        if (t < 0 || t > u * 12) continue
        box((i * 131 + sin(i * 0.3 + u * 0.11) * 11) % W, t, 2, 3, [gold, flame, paper, ice][i % 4])
      }
    }
  }
  const preview = (kit) => makeSprite(28, 1, 0, true, false, false, 0, kit)
  return { paint, preview }
}
