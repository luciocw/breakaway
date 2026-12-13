// Build a portable HTML file. The original index.html also runs directly.
import { mkdir, readFile, writeFile } from "node:fs/promises"
const root = new URL("../", import.meta.url)
const read = (name, encoding = "utf8") => readFile(new URL(name, root), encoding)
const font = await read("assets/teko.woff2", "base64")
const license = await read("assets/OFL.txt")
const css = (await read("src/style.css")).replace(
  "../assets/teko.woff2",
  "data:font/woff2;base64," + font,
)
let html = (await read("index.html")).replace(
  /<link rel="stylesheet" href="src\/style.css"\s*\/?>/,
  () => "<style>" + css + "</style>",
)
for (const match of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  const js = await read(match[1])
  html = html.replace(match[0], () => "<script>" + js + "</script>")
}
html += "\n<!--" + license.replaceAll("--", "—") + "-->"
// The portable file contains the complete initial game, including the font
// and its license. Enforce the budget before writing even without HTTP compression.
const bytes = Buffer.byteLength(html)
if (bytes >= 1_000_000) throw new Error("O jogo atingiu o limite de 1 MB")
console.log(`HTML portátil sem compressão: ${bytes} bytes`)
await mkdir(new URL("dist/", root), { recursive: true })
await writeFile(new URL("dist/Breakaway.html", root), html)
