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
      box(x + ((x1 - x) * n) / len - thick / 2, y + ((y1 - y) * n) / len - thick / 2, thick, thick, col)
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
    const arr = ["   ####", "  #### ", " ####  ", "#######", "  #### ", "  ###  ", " ##    ", " #     "]
    arr.forEach((row, i) => {
      for (let j = 0; j < 7; j++) if (row[j] === "#") box(x + (j - 3) * s, y + (i - 4) * s, s, s, col)
    })
  }
  let seed = 92
  function rnd() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const noise = Array.from({ length: 2750 }, () => [rnd() * 32 - 16, 12 - rnd() * 47, rnd()])
  // Grandstand with individual supporters, banners and a strip of floodlights.
  const terrace = tile(504, 183)
  c = terrace
  box(0, 0, 504, 183, "#101733")
  for (let i = 0; i < 6; i++) {
    let y = i * 26 - 4
    box(0, y, 504, 4, "#263659")
    box(0, y + 1, 504, 1, "#566985")
    for (let j = -1; j < 63; j++) {
      let x = j * 8 + (i % 2) * 3,
        oy = y + r(6 * rnd())
      let col = [
        "#d34b3a",
        "#ff983a",
        "#3b74ab",
        "#6486bc",
        "#243d7c",
        "#fadb8c",
        "#0d5976",
        "#5872ae",
      ][floor(rnd() * 8)]
      box(x, oy, 5, 4, rnd() > 0.4 ? "#edac76" : "#b76d52")
      box(x - 1, oy - 1, 6, 2, ink)
      box(x - 1, oy + 4, 7, 6, col)
      box(x + 1, oy + 5, 2, 3, "#f4eadb70")
      if (rnd() < 0.3) box(x - 2, oy + 2, 2, 5, col)
      if (rnd() > 0.7) box(x + 5, oy + 1, 2, 6, col)
      if (rnd() < 0.15) box(x - 1, oy - 2, 5, 2, paper)
    }
    for (let x = 0; x < 600; x += 88) {
      for (let jj = 0; jj < 6; jj++) {
        box(x, y + jj * 4, 8, 4, jj % 2 ? "#2d385f" : "#1e2845")
        box(x, y + 3 + jj * 4, 8, 1, "#486281")
      }
    }
  }
  for (let y of [19, 72, 126]) {
    box(0, y, 504, 5, "#090d27")
    box(0, y, 504, 2, "#4a6385")
    for (let x = 0; x < 504; x += 6) box(x, y, 3, 1, ice)
  }
  for (let x of [32, 404]) {
    box(x, 59, 64, 34, "#1b4696")
    box(x + 2, 61, 60, 30, "#0c224b")
    word("28", x + 33, 66, 3, 3, paper)
  }
  for (let x = 0; x < 504; x += 3) {
    box(x, 154, 1, 27, "#233665")
  }
  box(0, 152, 504, 3, "#070e27")
  box(0, 154, 504, 1, "#6e9ab6")
  for (let x = 0; x < 504; x += 82) {
    box(x, 157, 80, 16, "#101d43")
    for (let i = 0; i < 12; i++) stroke(x + 1 + i * 6, 172, x + 7 + i * 6, 157, 2, "#232b50")
    bolt(x + 10, 166, 1, "#ff7128")
    word("BREAKAWAY", x + 47, 162, 1, 1, "#fcb356", 0.3)
    box(x, 175, 78, 2, "#ff582d")
  }
  box(0, 179, 504, 4, "#0b303d")
  c = ctx

  let ground, camX
  function vscale(z) {
    return 1 / (1 + 0.031 * (z - ground))
  }
  function Y(z) {
    const dz = z - ground
    return r(302 - (dz * 21) / (1 + 0.0505 * dz))
  }
  function X(x, z) {
    return r(144 + (x - camX) * 21 * vscale(z))
  }
  function pitch(s, tm) {
    const p = s.actors[0]
    ground = 12 - s.length + p.z
    camX = p.x * 0.16
    let back = Y(22),
      line = Y(12),
      mid = X(0, 17)
    box(0, 0, W, H, ink)
    c.drawImage(terrace.canvas, r(-108 - camX * 4), back - 183)
    for (let j = 0; j < 17; j++) {
      let a = (j * 93 + floor(tm / 42) * 47) % 551,
        b = back - 34 - j * 6
      if ((j * 11 + floor(tm / 17)) % 6 === 0) {
        box(a - 1, b, 3, 1, paper)
        box(a, b - 1, 1, 3, paper)
      }
    }
    // Painted turf and alternating mowing bands.
    box(0, line, W, H, "#188460")
    for (let z = floor(ground) - 4; z < 12; z++) {
      let a = Y(z + 1),
        b = Y(z)
      if (a >= H || b < 0) continue
      box(
        0,
        a,
        W,
        b - a,
        [
          "#16825c",
          "#168460",
          "#178b61",
          "#198d63",
          "#1a9166",
          "#13825b",
          "#107b5b",
          "#117c59",
          "#127d5b",
          "#137e5b",
        ][(z + 33) % 10],
      )
      for (let side of [-1, 1]) {
        let l = X(side * 8.1, z),
          ll = X(side * 8.1, z + 1)
        for (let j = 0; j < b - a; j++) {
          let u = r(ll + ((l - ll) * j) / (b - a))
          box(side > 0 ? u : 0, a + j, side > 0 ? W - u : u, 1, "#082a45a8")
          box(u - 1, a + j, 3, 1, "#d1e6c9")
          box(u + side * 5 - 1, a + j, 2, 1, (z + 100) % 2 === 0 ? "#fb723d" : "#fdefba")
        }
      }
    }
    for (let pt of noise) {
      let [xx, z, n] = pt,
        y = Y(z),
        x = X(xx, z)
      if (z > 12 || x < -4 || x > W || y > H) continue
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
      if ((z + 8) % 5 === 0) {
        box(0, y, W, 2, "#b7e4bd")
        box(0, y + 2, W, 1, "#cefacc55")
      }
      for (let a of [-6.5, -2.8, 2.8, 6.5]) {
        box(X(a, z) - 5 * u, y, 10 * u, 2, "#a1d9b2")
      }
    }

    for (let number = 10; number <= 40; number += 10) {
      const z = 12 - number,
        y = Y(z)
      if (y > 424 || y < 4) continue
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
    // Inlaid end-zone lettering.
    box(0, back, W, line - back, "#143669")
    for (let y = back; y < line; y++) {
      let q = (y - back) / (line - back)
      for (let i = -14; i <= 14; i++) {
        box(mid + (i * 24 - 22 * q) * (1 + 0.2 * q), y, 12, 1, "#183c71")
      }
    }
    box(0, back, W, 2, "#fcf1cc")
    box(0, back + 3, W, 2, "#ff7229")
    let sy = clamp(r((line - back) / 24), 1, 5),
      wy = r((back + line - 7 * sy) / 2) - 2
    let sx = line - back > 138 ? 4 : line - back > 61 ? 3 : 2
    for (let j = 5; j >= 1; j--)
      word("BREAKAWAY", mid - j * 0.4, wy + j, sx, sy, j > 2 ? "#091e43" : "#ff6831", 1)
    word("BREAKAWAY", mid, wy, sx, sy, "#fff0bd", 1)
    for (let side of [-1, 1]) {
      bolt(mid + side * (sx * 27 + 17), wy + sy * 3.7, 2, gold)
      for (let j = 0; j < 3; j++)
        stroke(
          mid + side * (sx * 27 + 34 + j * 7) - 4,
          wy + sy * 5,
          mid + side * (sx * 27 + 34 + j * 7) + 3,
          wy + sy * 2.3,
          3,
          "#ff8648",
        )
    }
    box(0, line - 3, W, 2, "#ff7934")
    box(0, line, W, 3, "#fffcdd")
    // Uprights. The padded support stays behind the play.
    let x = X(0, 22),
      w = r(62 * vscale(22)),
      base = back
    box(x - 3, base - 21, 7, 22, "#14263d")
    box(x - 2, base - 20, 4, 21, "#395790")
    box(x - 1, base - 38, 3, 20, gold)
    box(x - w, base - 40, w * 2 + 2, 3, "#ffbe28")
    for (let k of [-1, 1]) {
      box(x + w * k - 1, base - 93, 3, 56, "#ffc52c")
      box(x + w * k - 1, base - 93, 1, 55, "#fff5a6")
      box(x + w * k - 1, base - 92, 7, 3, "#ff5d32")
    }
  }
  // One pixel grid per pose. The silhouettes are drawn at native resolution and scaled with nearest-neighbor sampling.
  const spriteCache = new Map()
  const warm = ["#852735", "#c23726", "#f25719", "#ff8423", "#ffc94a", "#ffed98"]
  const cold = ["#141936", "#1b2861", "#204698", "#2966bf", "#45c4fc", "#a7f5ff"]
  function makeSprite(num, frame, lean, front, held, dive, lift) {
    const key = [num, frame, lean, +front, +held, +dive, lift].join("/")
    if (spriteCache.has(key)) return spriteCache.get(key)
    let ox = c
    c = tile(70, 72)
    let attack = num === 28 || num === 66,
      hero = num === 28,
      pal = attack ? warm : cold,
      trim = attack ? gold : "#48f9df",
      glove = attack ? "#ffb820" : "#48f9eb"
    let skin =
      num === 28
        ? ["#552435", "#80312c", "#c96838", "#ffba69"]
        : ["#482038", "#72333a", "#a95138", "#ef8752"]
    let helmet = attack
      ? ["#992e2c", "#d94316", "#ff6914", "#ff921f", "#ffd454", "#fff49e"]
      : ["#375084", "#597aa6", "#80bfdf", "#c2e6ea", "#f5f5ed", "#ffffff"]
    let ph = (frame * PI) / 4,
      bob = [0, -1, -2, -1, 0, -1, -2, -1][frame]
    c.translate(35, 63)
    if (dive) {
      c.translate(19 * lean, -3)
      c.rotate((-lean * PI) / 2)
    }
    // Knees, striped socks and cleats
    for (let side of [-1, 1]) {
      const stride = cos(ph) * side,
        a = held ? 0.23 : 1
      let k = side * (4 + (held ? 2 : 0)),
        foot = k + side * (held ? 5 : 2) - lean * 2
      let y = -2 - r(a * (2.9 + stride * 3.4)) + bob
      if (dive) y = -3 + side * 2
      let ky = -12 - r(a * stride * 2) + bob
      stroke(k, -18, k + side, ky, 9, ink)
      stroke(k + side, ky, foot, y, 7, ink)
      stroke(k + side, ky, foot, y, 5, "#79a2c5")
      stroke(k, ky, foot - 1, y, 3, "#f2f3dd")
      stroke(k, -17, k + side, ky, 7, attack ? "#21325b" : "#09849d")
      stroke(k - 1, -17, k + side - 1, ky, 3, attack ? "#3c4974" : "#31d5cb")
      box(k + side * 3 - 1, ky - 5, 2, 6, attack ? pal[3] : ice)
      box(k + side - 2, ky + 2, 5, 2, attack ? "#0e224c" : "#095979")
      box(foot - 3, y - 1, 7, 4, ink)
      box(foot - 2, y - 2, 5, 6, ink)
      box(foot - 2, y - 1, 5, 3, attack ? pal[2] : ice)
      if (stride > 0.1 && !held) {
        box(foot - 2, y + 1, 5, 2, "#313f64")
        box(foot - 2, y + 1, 1, 1, paper)
        box(foot + 2, y + 1, 1, 1, paper)
      } else box(foot - 2, y - 1, 4, 1, paper)
    }
    c.translate((lean * 1.5) | 0, bob)
    box(-8, -23, 16, 7, ink)
    box(-7, -20, 14, 4, attack ? "#273866" : "#1398ad")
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
      box(x - 2, y, 5, 1, attack ? "#ffe576" : "#20448f")
      box(x - 1, y, 3, 1, attack ? "#162348" : "#13cdd4")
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
    spriteCache.set(key, img)
    return img
  }

  function details(a, i, tm, s) {
    const z = a.z + 12 - s.length,
      x = X(a.x, z),
      y = Y(z),
      k = clamp(vscale(z), 0.52, 1.12) * (s.block.includes(a) ? 1.06 : 1)
    const step = tm * (i === 0 ? 0.43 : 0.34) + i * 2
    const frame = a.down ? 5 : floor(step) % 8
    const lean = a.down ? -a.sign : abs(a.vx) > 0.75 ? Math.sign(a.vx) : 0
    const facing = a.num !== 66 && i !== 0 && !a.passed
    return { a, x, y, k, i, step, frame, lean, facing }
  }
  function base(v, tm) {
    let { a, x, y, k, i } = v
    c.save()
    c.globalAlpha = 0.29
    for (let j = 0; j < 14; j++) box(x - 10 * k - j * 0.91 * k, y + j * k * 0.66, 22 * k, 2, "#081334")
    c.globalAlpha = 0.58
    oval(x, y, r(k * (a.down ? 23 : 14)), r(k * 4), "#082344")
    c.restore()
    if (a.locked && !a.passed) {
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
  function person(v, s, tm) {
    const { a, x, y, k, i, step, frame, lean, facing } = v
    let hold = a.held
    let win = i === 0 && s.outcome === "td",
      age = tm - s.tick
    let lift = win ? clamp(floor(age / 3), 0, 4) : 0
    let hop = win ? r(sin(PI * clamp((age - 7) / 26)) * 12) : 0
    let img = makeSprite(a.num, win ? 2 : frame, win ? 0 : lean, facing, hold, a.down, lift)
    const stride = !a.down && s.tick > 1 && !hold && !s.done
    if (stride) {
      for (let j = 0; j < 6; j++) {
        let f = ((tm + i * 3 + 5 * j) % 22) / 22,
          dx = sin((j + 1) * 151 + i) * 9
        let tx = x - f * a.vx * 5 + dx,
          ty = y - (facing ? 1 : -1) * f * 23
        box(tx, ty, 1 + (j % 2), 1, j % 2 ? "#a4d563" : "#3eaa55")
      }
    }
    const runner = s.actors[0]
    let over =
      !s.done && i !== 0 && a.z < runner.z && runner.z - a.z < 2.25 && abs(a.x - runner.x) < 1.35
    if (over) c.globalAlpha = 0.65
    c.drawImage(img, x - r(35 * k), y - r(63 * k) - hop, r(70 * k), r(70 * k))
    if (over) c.globalAlpha = 1
  }

  return function paint(s, tm) {
    pitch(s, tm)
    const actors = s.actors
      .map((a, i) => details(a, i, s.tick, s))
      .filter((v) => v.y < 453 && v.y > -5)
      .sort((a, b) => b.a.z - a.a.z)
    for (const p of actors) base(p, tm)
    for (const p of actors) person(p, s, tm)
    const t = s.actors[0].z - 4.6
    if (t >= 0 && t < 1.6) {
      const q = t / 1.6,
        o = actors.find((v) => v.a.num === 66)
      for (let k = 0; k < 8; k++) {
        let a = (k * PI) / 4
        box(o.x + cos(a) * 22 * q, o.y - 33 + sin(a) * 17 * q, 3, 2, k % 2 ? paper : gold)
      }
    }
    if (s.tackler) {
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
      for (let i = 0; i < 92; i++) {
        let t = (u * 1.9 + sin(i * 2) * 262 + 225) % 396
        if (t < 0 || t > u * 12) continue
        box((i * 131 + sin(i * 0.3 + u * 0.11) * 11) % W, t, 2, 3, [gold, flame, paper, ice][i % 4])
      }
    }
  }
}
