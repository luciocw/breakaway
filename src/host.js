// The standalone game has no parent contract. In the sandbox, only the four
// game preferences cross the boundary. No account data enters the document.
const host = window.__breakaway
const gameStore = host ? {
  getItem(key) {
    return host.saved[key] ?? null
  },
  setItem(key, value) {
    host.saved[key] = value
    parent.postMessage({ type: "breakaway.save", key, value }, host.origin)
  },
} : {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
}
