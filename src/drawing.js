import { CONFIG } from './config.js'
import { dom } from './dom.js'
import { state } from './state.js'
import { distance } from './canvas.js'
import { scatterAllButterflies, spawnTrailButterflies } from './butterflies.js'

const { brush, gesture } = CONFIG

export function syncControls() {
  const hasDrawing = state.stamps.length > 0
  dom.undo.disabled = !hasDrawing
  dom.clear.disabled = !hasDrawing
}

export function refreshInstructions() {
  dom.instructions.textContent = state.stream
    ? 'Point with one or both hands to draw · Hold up five fingers to clear'
    : 'Click, touch or drag to paint · Arrow keys + Space also work'
}

export function move(point, paint, source = 'pointer') {
  const now = performance.now()
  const isCamera = source.startsWith('camera')

  if (!isCamera) {
    const cursor = state.cursor
    const continuous = cursor?.source === source
    const still = continuous && distance(cursor.anchor, point) < gesture.stillRadius
    state.cursor = {
      ...point,
      source,
      anchor: still ? cursor.anchor : point,
      since: still ? cursor.since : now
    }
  }

  if (!paint) return

  const previous = state.lastStampsBySource[source] ?? null
  const gap = previous ? distance(previous, point) : 0
  const size = Number(dom.cloudSize.value)
  const spacing = Math.max(brush.minSpacing, size * brush.spacingRatio)
  if (previous && gap < spacing) return
  if (!previous) state.strokeId++

  const steps = previous ? Math.max(1, Math.ceil(gap / spacing)) : 1
  for (let step = 1; step <= steps; step++) {
    const amount = step / steps
    const stampPoint = {
      x: previous ? previous.x + (point.x - previous.x) * amount : point.x,
      y: previous ? previous.y + (point.y - previous.y) * amount : point.y
    }
    state.stamps.push({
      ...stampPoint,
      color: state.color,
      size: size * (1 - brush.jitter / 2 + Math.random() * brush.jitter),
      stroke: state.strokeId
    })
  }
  state.lastStampsBySource[source] = point
  state.lastStamp = point

  spawnTrailButterflies(point, now, source)
  syncControls()
}

export function resetStrokeSource(source) {
  delete state.lastStampsBySource[source]
  delete state.lastButterflySpawnBySource[source]
}

export function clearDrawing() {
  if (state.stamps.length > 0) {
    const existing = state.fadingStamps.map(s => ({ ...s, alpha: s.alpha * state.clearAlpha }))
    const incoming = state.stamps.map(s => ({ ...s, alpha: 1 }))
    state.fadingStamps = [...existing, ...incoming]
    state.clearAlpha = 1
  }
  scatterAllButterflies()
  state.stamps = []
  state.lastStamp = null
  state.lastStampsBySource = {}
  state.lastButterflySpawnBySource = {}
  state.cursor = null
  state.handCursors = []
  syncControls()
}

export function undo() {
  const last = state.stamps.at(-1)
  if (!last) return
  state.stamps = state.stamps.filter(stamp => stamp.stroke !== last.stroke)
  state.lastStamp = null
  state.lastStampsBySource = {}
  state.lastButterflySpawnBySource = {}
  if (state.stamps.length) syncControls()
  else clearDrawing()
}

export function endHandStroke(index = null) {
  if (index === null) {
    resetStrokeSource('camera-0')
    resetStrokeSource('camera-1')
    state.hands = [null, null]
    state.handCursors = []
  } else {
    resetStrokeSource(`camera-${index}`)
    state.hands[index] = null
  }
}
