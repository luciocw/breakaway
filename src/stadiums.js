// Panoramas are painted once on a small pixel grid. No image downloads or game RNG.
const Stadiums = (() => {
  const list = [
    {
      name: "Ponte de Aço",
      sign: "PONTE DE ACO",
      weather: "clear",
      sky: ["#443674", "#df5779", "#ff9751", "#ffe592"],
      seats: ["#192955", "#ce5330", "#ffab2f", "#ffe376"],
      zone: ["#12264b", "#1d3357", "#ff6928", "#ffc831"],
      grass: [
        "#10815b",
        "#178c5c",
        "#1a9460",
        "#168c5d",
        "#12865d",
        "#107753",
        "#107958",
        "#107c59",
        "#107e58",
        "#127f58",
      ],
    },
    {
      name: "Porto Neon",
      sign: "PORTO NEON",
      weather: "rain",
      sky: ["#10113b", "#2f2977", "#753797", "#ff6fb2"],
      seats: ["#171240", "#5937b3", "#fb49b8", "#3efffe"],
      zone: ["#27135c", "#391971", "#fc409e", "#4effed"],
      grass: [
        "#06665e",
        "#0b6b65",
        "#10716a",
        "#0b7065",
        "#0e6d63",
        "#0b5956",
        "#075c5a",
        "#075c5b",
        "#095f5e",
        "#09635c",
      ],
    },
    {
      name: "Pico Norte",
      sign: "PICO NORTE",
      weather: "snow",
      sky: ["#151c56", "#32548c", "#3aa9b8", "#d7f6e2"],
      seats: ["#102653", "#2563a1", "#42bdde", "#efffff"],
      zone: ["#123e6a", "#154977", "#64dded", "#cdfcfe"],
      grass: [
        "#287a74",
        "#31867f",
        "#348a83",
        "#308680",
        "#2e847b",
        "#206f6d",
        "#217570",
        "#247974",
        "#287973",
        "#2a7b76",
      ],
    },
  ]
  const aurora = {
    ...list[2],
    name: "Arena Aurora",
    sign: "ARENA AURORA",
    sky: ["#291658", "#6151bb", "#16e4b8", "#93ffe9"],
    seats: ["#221847", "#4458b3", "#44edac", "#ffcc4b"],
    zone: ["#15174b", "#542983", "#3cffbe", "#f7d74d"],
  }
  const skies = new Map()
  function panorama(venue) {
    if (skies.has(venue)) return skies.get(venue)
    const canvas = document.createElement("canvas")
    canvas.width = 320
    canvas.height = 80
    const g = canvas.getContext("2d")
    let seed = 1825
    const rand = (n) => Math.floor(((seed = (seed * 16807) % 2147483647) / 2147483647) * n)
    function rect(x, y, w, h, color) {
      g.fillStyle = color
      g.fillRect(Math.round(x), Math.round(y), w, h)
    }
    function disc(x, y, r, color) {
      for (let i = -r; i <= r; i++) {
        const w = Math.round(Math.sqrt(r * r - i * i))
        rect(x - w, y + i, 2 * w + 1, 1, color)
      }
    }
    const gradient = g.createLinearGradient(0, 0, 0, 80)
    venue.sky.forEach((color, i) => gradient.addColorStop(i / 3, color))
    rect(0, 0, 320, 80, gradient)
    function skyline(height, base, shade, lit) {
      for (let x = -5; x < 320; ) {
        const w = 5 + rand(14),
          y = base - 4 - rand(height)
        rect(x, y, w, 80, shade)
        rect(x + 2, y - 2, w - 4, 2, shade)
        if (rand(3) === 1) rect(x + 3, y - 7, 1, 8, shade)
        if (lit) {
          rect(x, y, 2, 80, lit + "55")
          for (let row = y + 2; row < 80; row += 4) {
            for (let col = x + 2; col < x + w - 2; col += 3) {
              if (rand(3)) rect(col, row, rand(2) + 1, 1, rand(4) ? lit : "#fff1b0")
            }
          }
        }
        x += w + rand(3)
      }
    }
    function bridge() {
      disc(116, 36, 31, "#ffbf4520")
      disc(116, 36, 24, "#ffcb453d")
      disc(116, 36, 18, "#fff2a0")
      for (let i = 0; i < 25; i++) {
        const x = rand(345) - 26,
          y = rand(36) + 6
        const color = i % 2 ? "#ffe29499" : "#e6646caa"
        rect(x, y, rand(39) + 6, 1, color)
        rect(x + 6, y - 2, rand(17) + 4, 2, color)
      }
      skyline(17, 66, "#bd5268")
      skyline(23, 74, "#63365e")
      // Steel mills and the downtown towers.
      for (const [x, h, w] of [
        [31, 27, 9],
        [51, 18, 14],
        [73, 37, 9],
        [224, 29, 12],
        [260, 19, 11],
        [275, 32, 16],
      ]) {
        rect(x, h, w, 73, "#302952")
        rect(x + 2, h - 3, w - 4, 3, "#453059")
        rect(x + 4, h - 10, 1, 8, "#352747")
        rect(x + w - 3, h, 3, 56, "#ed7350")
        for (let y = h + 3; y <= 68; y += 4)
          rect(x + 2, y, w - 7, 1, rand(3) ? "#ffb44c" : "#ec6b62")
      }
      skyline(13, 76, "#252246", "#ff9956")
      // Suspension cables, towers and traffic.
      for (let x = 0; x < 320; x++) {
        const dx = ((x + 45) % 122) - 61
        const y = 54 - Math.pow(dx / 61, 2) * 32
        if (x % 6 === 0) rect(x, y, 1, Math.ceil(62 - y), "#f4a22c")
        rect(x, y, 1, 3, "#6d3644")
        rect(x, y, 1, 1, "#ffe376")
      }
      for (let x = 77; x < 320; x += 122) {
        rect(x - 4, 14, 10, 65, "#613043")
        rect(x - 2, 14, 6, 64, "#ffa625")
        rect(x - 2, 14, 2, 62, "#ffe374")
        rect(x - 6, 17, 14, 3, "#ffca31")
        for (let y = 25; y < 59; y += 8) rect(x, y, 2, 6, "#763047")
      }
      rect(0, 61, 320, 5, "#442242")
      rect(0, 61, 320, 2, "#ffd347")
      rect(0, 71, 320, 9, "#b34b58")
      for (let i = 0; i < 108; i++)
        rect(rand(320), 71 + rand(9), rand(14) + 1, 1, rand(2) ? "#ffb743" : "#643258")
    }
    function harbor() {
      for (let i = 0; i < 75; i++) rect(rand(320), rand(42), 1, 1, "#d4bcf1")
      disc(209, 25, 22, "#f357ca25")
      disc(209, 25, 16, "#ff77cb")
      for (let y = 25; y < 43; y += 4) rect(192, y, 34, 1 + (y > 34 ? 1 : 0), "#603882")
      skyline(22, 62, "#4c3686")
      skyline(23, 70, "#25205c", "#ba6bf0")
      for (const [x, y, w, c] of [
        [22, 21, 14, "#8748fa"],
        [72, 15, 16, "#42e7ff"],
        [90, 27, 9, "#e77ef3"],
        [136, 31, 12, "#fd6ab7"],
        [231, 23, 17, "#68d3f5"],
        [264, 11, 13, "#ff4baf"],
      ]) {
        rect(x - 3, y - 1, w + 6, 66, c + "33")
        rect(x, y, w, 65, "#150f38")
        rect(x + 2, y - 4, w - 4, 6, "#211246")
        rect(x + 4, y - 10, 1, 6, c)
        rect(x, y, w, 2, c)
        rect(x + w - 2, y, 2, 62, c)
        for (let row = y + 4; row < 63; row += 3) rect(x + 2, row, w - 6, 1, rand(4) ? c + "a8" : c)
      }
      // Illuminated observation tower.
      rect(171, 9, 2, 55, "#58e6ff")
      rect(169, 30, 6, 37, "#221645")
      for (let y = 18; y <= 28; y++) {
        const w = 12 - Math.abs(y - 23) * 2
        rect(172 - w, y, w * 2, 1, y === 21 || y === 25 ? "#fc99f0" : "#251b52")
      }
      skyline(12, 72, "#151334", "#24dff4")
      rect(0, 67, 320, 13, "#182853")
      for (let i = 0; i < 225; i++)
        rect(rand(320), 68 + rand(12), rand(10) + 1, 1, rand(2) ? "#e65bb1" : "#368cdb")
    }
    function mountains() {
      for (let x = 0; x < 320; x++) {
        const y = 22 + 12 * Math.sin(x * 0.044) + 6 * Math.cos(x * 0.08)
        for (let i = 0; i < 12; i++) rect(x, y - i * 2, 1, 2, i > 5 ? "#51fad00e" : "#45f7cc44")
        rect(x, y, 1, 2, "#66f9be66")
      }
      disc(101, 18, 12, "#9bfde444")
      disc(101, 18, 8, "#e0fff2")
      for (let i = 0; i < 108; i++) rect(rand(320), rand(50), 1, 1, "#ffffff")
      function peak(x, y, w, base, light, dark) {
        for (let dx = -w; dx <= w; dx++) {
          const height = Math.round(y + (Math.abs(dx) * (base - y)) / w) + rand(3)
          const lit = dx < 0
          rect(x + dx, height, 1, 80, lit ? light : dark)
          const cap = Math.round((1 - Math.abs(dx) / w) * (9 + 6 * Math.sin(dx * 0.34))) + rand(4)
          rect(x + dx, height, 1, cap, lit ? "#f6f5ff" : "#88c3e4")
          if (dx % 4 === 0) rect(x + dx, height + cap, 1, rand(7), "#83afd0")
        }
      }
      for (let x = 0; x < 358; x += 31) peak(x, 23 + rand(17), 44, 64, "#7fabc9", "#5186bb")
      for (const [x, y, w] of [
        [45, 13, 62],
        [125, 29, 44],
        [194, 9, 68],
        [281, 21, 64],
      ])
        peak(x, y, w, 68, "#417aa8", "#24477d")
      for (let i = 0; i < 155; i++) {
        const x = rand(320),
          h = rand(25) + 7
        for (let j = 0; j < h; j++) {
          const w = Math.floor(j / 5) - (j % 4) * 0.55
          if (w >= 0)
            rect(
              x - Math.floor(w),
              80 - h + j,
              1 + 2 * Math.floor(w),
              1,
              j % 5 === 0 ? "#accdec" : "#143460",
            )
        }
      }
      for (let x of [69, 86, 135, 225, 242]) {
        rect(x, 65, 16, 16, "#412f53")
        for (let i = 0; i < 9; i++)
          rect(x + 8 - i, 58 + i, i * 2 + 1, 2, i < 6 ? "#f7f6fe" : "#c5dcfc")
        rect(x + 3, 69, 4, 5, "#ffb62f")
        rect(x + 10, 69, 3, 5, "#ffce5a")
      }
    }
    const landscapes = [bridge, harbor, mountains]
    if (venue === aurora) {
      mountains()
      for (let x = 0; x < 320; x++) {
        const y = 28 + Math.sin(x * 0.056) * 10 + Math.sin(x * 0.11) * 3
        for (let h = 0; h < 20; h++) rect(x, y - h, 1, 1, h < 4 ? "#a5ffd5cc" : "#28ffb944")
      }
    } else landscapes[list.indexOf(venue)]()
    skies.set(venue, canvas)
    return canvas
  }
  return { list, panorama, aurora }
})()
