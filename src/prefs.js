import { CONFIG } from './config.js'

const fallback = () => ({ color: CONFIG.colors[0].value, size: CONFIG.brush.defaultSize })

export function loadPrefs() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG.storageKey) ?? '{}')
    const color = CONFIG.colors.some(c => c.value === saved.color) ? saved.color : fallback().color
    const size = Number.isFinite(saved.size)
      ? Math.min(CONFIG.brush.max, Math.max(CONFIG.brush.min, saved.size))
      : fallback().size
    return { color, size }
  } catch {
    return fallback()
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(CONFIG.storageKey, JSON.stringify(prefs))
  } catch {
    /* storage unavailable (private mode) – preferences just won't persist */
  }
}
