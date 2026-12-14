// Build a dependency-free release. Never publish account code in this package.
import "./standalone.mjs"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdir, writeFile, readFile, mkdtemp } from "node:fs/promises"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL("../", import.meta.url))
process.chdir(root)
const version = process.argv[2]
if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error("Use node scripts/package.mjs X.Y.Z")
await mkdir("dist", { recursive: true })
const dir = await mkdtemp("dist/package-")
const write = (file, data) => writeFile(dir + "/" + file, data)
const read = (file) => readFile(file, "utf8")
const html = await read("dist/Breakaway.html")
await write("client.mjs", (await read("src/client.mjs")) +
  "\nexport const mount = createClient(" + JSON.stringify(html) + ")\n")
await write("client.d.ts", `export interface Options {
  challenge?: { day: string; seed: number }
  intelCard?: { logo?: string; icon?: string }
  team?: string
  opponent?: string
  mode?: 'daily' | 'free'
  onReady?: () => void
  onFinish?: (commands: string | null) => void
}
export declare function mount(container: HTMLElement, options?: Options): {
  pause(): void
  resume(): void
  destroy(): void
}
`)
await write("engine.mjs", (await read("src/game.js")).replace(/^if \(typeof module.*$/m, "export default Game"))
await write("replay.mjs", 'import engine from "./engine.mjs"\n' +
  (await read("src/replay.js")).replace(/^if \(typeof module.*$/m, "export default createReplayProtocol(engine)"))
await write("OFL.txt", await read("assets/OFL.txt"))
await write("package.json", JSON.stringify({
  name: "@luciocw/breakaway", version, type: "module", private: true,
  exports: { "./client": { types: "./client.d.ts", import: "./client.mjs" }, "./engine": "./engine.mjs", "./replay": "./replay.mjs" },
}, null, 2))
const file = execFileSync("npm", ["pack", "./" + dir, "--pack-destination", "dist", "--ignore-scripts", "--silent"], {encoding:"utf8"}).trim()
const sha256 = createHash("sha256").update(await readFile("dist/" + file)).digest("hex")
const revision = execFileSync("git", ["rev-parse", "HEAD"], {encoding:"utf8"}).trim()
await writeFile("dist/manifest.json", JSON.stringify({version, revision, sha256, file, rules: 2, protocol: 1}, null, 2))
console.log(file, sha256)
