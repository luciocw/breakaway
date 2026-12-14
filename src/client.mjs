// The release builder supplies the portable document as a literal.
export function createClient(html) {
  const allowed = new Set(["breakaway.solo.best", "breakaway.day.v1", "breakaway.club.v1", "breakaway.style.v1"])
  return function mount(container, options = {}) {
    const frame = document.createElement("iframe")
    frame.setAttribute("sandbox", "allow-scripts allow-downloads")
    frame.title = "Breakaway"
    frame.referrerPolicy = "no-referrer"
    frame.style.cssText = "width:100%;height:100%;border:0;display:block"
    const saved = {}
    const prefix = "fi.beta."
    for (const key of allowed) {
      try {
        const value = localStorage.getItem(prefix + key)
        if (value && value.length <= 4096) saved[key] = value
      } catch { /* Private browsing. */ }
    }
    const { challenge } = options
    if (challenge && (!/^\d{4}-\d{2}-\d{2}$/.test(challenge.day) ||
      !Number.isInteger(challenge.seed) || challenge.seed < 0 || challenge.seed > 0xffffffff))
      throw new Error("Invalid challenge")
    const config = {
      challenge: challenge && { day: challenge.day, seed: challenge.seed },
      intelCard: options.intelCard,
      saved, origin: location.origin, url: location.origin + location.pathname,
      team: options.team, opponent: options.opponent, mode: challenge ? "daily" : options.mode,
      hash: !challenge && location.hash.length <= 300 ? location.hash : "",
    }
    const json = JSON.stringify(config).replaceAll("<", "\\u003c")
    frame.srcdoc = html.replace("<head>", () =>
      '<head><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; font-src data:; img-src data: blob:; base-uri \'none\'; form-action \'none\'">' +
      "<script>window.__breakaway=" + json + "</script>")
    function receive({ source, origin, data }) {
      if (!frame.contentWindow || source !== frame.contentWindow || origin !== "null") return
      if (data?.type === "breakaway.ready") options.onReady?.()
      if (data?.type === "breakaway.finished" &&
          (data.commands === null || (typeof data.commands === "string" && data.commands.length <= 54002))) {
        options.onFinish?.(data.commands)
      }
      if (data?.type !== "breakaway.save" || !allowed.has(data.key)) return
      if (typeof data.value !== "string" || data.value.length > 4096) return
      try { localStorage.setItem(prefix + data.key, data.value) } catch { /* Session only. */ }
    }
    window.addEventListener("message", receive)
    container.replaceChildren(frame)
    return {
      pause: () => frame.contentWindow?.postMessage("breakaway.pause", "*"),
      resume: () => frame.contentWindow?.postMessage("breakaway.resume", "*"),
      destroy() {
        window.removeEventListener("message", receive)
        frame.remove()
      },
    }
  }
}
