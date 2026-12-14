// Same portrait format as the Fantasy Intel player cards. Assets are optional:
// an unavailable logo must never prevent the player from saving a result.
async function drawIntelCard(c, data, preview, brand) {
  async function decode(src) {
    if (!/^data:image\/(png|webp);base64,/.test(src)) return null
    const image = new Image()
    image.src = src
    try {
      await image.decode()
      return image
    } catch {
      return null
    }
  }
  const [logo, icon] = await Promise.all([decode(brand.logo), decode(brand.icon)])
  const white = "#f8fafc", muted = "#abb4c0", orange = "#f97316"
  const box = (x, y, w, h, color, radius = 0) => {
    c.fillStyle = color
    c.beginPath()
    c.roundRect(x, y, w, h, radius)
    c.fill()
  }
  const text = (value, x, y, size, color, max, align = "left", weight = 700) => {
    c.fillStyle = color
    c.font = weight + " " + size + "px system-ui, sans-serif"
    c.textAlign = align
    c.fillText(String(value), x, y, max)
  }
  c.imageSmoothingEnabled = true
  box(0, 0, 1080, 1350, "#1a1a2e")
  if (icon) c.drawImage(icon, 60, 56, 100, 100)
  text("Breakaway", icon ? 184 : 60, 132, 76, white, 600, "left", 800)
  text(data.kit.label || data.kit.name, 1020, 116, 32, muted, 355, "right")

  box(60, 200, 960, 370, "#2a2f38", 32)
  box(60, 262, 10, 246, orange, 5)
  text(data.score === 1 ? "TOUCHDOWN" : "TOUCHDOWNS", 110, 278, 36, muted, 530)
  text(data.score, 102, 462, 216, orange, 495, "left", 800)
  text(data.points + (data.points === 1 ? " ponto" : " pontos"), 110, 524, 42, white, 480)
  c.imageSmoothingEnabled = false
  c.drawImage(preview(data.kit), 628, 200, 360, 368)
  c.imageSmoothingEnabled = true

  const stats = [...data.rows, ["Nota", data.grade]]
  stats.forEach(([label, value], i) => {
    const x = 60 + (i % 2) * 490, y = 596 + Math.floor(i / 2) * 128
    box(x, y, 470, 112, "#2a2f38", 20)
    text(label, x + 26, y + 68, 32, muted, 296, "left", 600)
    text(value, x + 444, y + 72, 48, i === 7 ? orange : white, 132, "right")
  })
  text("Consegue me superar?", 60, 1177, 52, white, 960)
  box(60, 1217, 960, 2, "#3c4149")
  if (logo) c.drawImage(logo, 60, 1242, 220, 70)
  else text("Fantasy Intel", 60, 1288, 36, orange, 340)
  text("fantasyintel.app/games", 1020, 1288, 34, muted, 610, "right")
}
if (typeof module !== "undefined") module.exports = drawIntelCard
