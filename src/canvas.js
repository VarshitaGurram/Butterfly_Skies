import { dom } from './dom.js'
import { state } from './state.js'

export const ctx = dom.sky.getContext('2d')

export function resize() {
  const bounds = dom.sky.getBoundingClientRect()
  state.width = Math.max(1, bounds.width)
  state.height = Math.max(1, bounds.height)
  state.ratio = Math.min(devicePixelRatio || 1, 2)
  dom.sky.width = Math.round(state.width * state.ratio)
  dom.sky.height = Math.round(state.height * state.ratio)
  ctx.setTransform(state.ratio, 0, 0, state.ratio, 0, 0)
}

export function initCanvas() {
  new ResizeObserver(resize).observe(dom.sky)
  resize()
}

export function distance(a, b) {
  return Math.hypot((a.x - b.x) * state.width, (a.y - b.y) * state.height)
}
