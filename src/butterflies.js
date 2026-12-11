import { CONFIG } from './config.js'
import { ctx } from './canvas.js'
import { state } from './state.js'

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
const { butterflyStyles, butterflies: cfg, sparkles: sparkleCfg } = CONFIG

function pickStyle(index) {
  return butterflyStyles[index % butterflyStyles.length]
}

function createButterfly(point, index) {
  const angle = Math.random() * Math.PI * 2
  const driftSpeed = 0.018 + Math.random() * 0.028
  return {
    style: pickStyle(index),
    x: point.x + (Math.random() - 0.5) * 0.024,
    y: point.y + (Math.random() - 0.5) * 0.024,
    vx: Math.cos(angle) * driftSpeed,
    vy: Math.sin(angle) * driftSpeed - 0.012,
    phase: Math.random() * Math.PI * 2,
    scale: cfg.minScale + Math.random() * (cfg.maxScale - cfg.minScale),
    age: 0,
    life: cfg.scatterLifeMs * (0.8 + Math.random() * 0.45),
    alpha: 1,
    clearing: false
  }
}

function createSparkle(point) {
  const angle = Math.random() * Math.PI * 2
  const speed = 0.01 + Math.random() * 0.022
  return {
    x: point.x + (Math.random() - 0.5) * 0.032,
    y: point.y + (Math.random() - 0.5) * 0.032,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 0.008,
    size: 2.2 + Math.random() * 2.8,
    color: sparkleCfg.colors[Math.floor(Math.random() * sparkleCfg.colors.length)],
    age: 0,
    life: sparkleCfg.lifeMs * (0.75 + Math.random() * 0.5),
    phase: Math.random() * Math.PI * 2
  }
}

export function spawnTrailButterflies(point, now, source = 'default') {
  const lastSpawn = state.lastButterflySpawnBySource[source] ?? 0
  if (now - lastSpawn < cfg.spawnIntervalMs) return
  state.lastButterflySpawnBySource[source] = now

  const burst = Math.random() < 0.45 ? 2 : 1
  for (let i = 0; i < burst; i++) {
    const idx = Math.floor(Math.random() * butterflyStyles.length)
    state.butterflies.push(createButterfly(point, idx))
  }

  for (let i = 0; i < 2; i++) {
    state.sparkles.push(createSparkle(point))
  }

  if (state.butterflies.length > cfg.maxTrailCount) {
    state.butterflies.splice(0, state.butterflies.length - cfg.maxTrailCount)
  }
  if (state.sparkles.length > sparkleCfg.maxCount) {
    state.sparkles.splice(0, state.sparkles.length - sparkleCfg.maxCount)
  }
  state.butterfliesVisible = true
}

export function scatterAllButterflies() {
  for (const b of state.butterflies) {
    if (!b.clearing) {
      const angle = Math.random() * Math.PI * 2
      const speed = 0.03 + Math.random() * 0.035
      b.vx = Math.cos(angle) * speed
      b.vy = Math.sin(angle) * speed - 0.015
      b.clearing = true
    }
  }
}

export function updateAndDrawSparkles(time, delta) {
  const dtSec = delta / 1000
  for (let i = state.sparkles.length - 1; i >= 0; i--) {
    const s = state.sparkles[i]
    s.age += delta
    const progress = s.age / s.life
    if (progress >= 1) {
      state.sparkles.splice(i, 1)
      continue
    }

    s.x += s.vx * dtSec
    s.y += s.vy * dtSec

    const fade = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8
    const twinkle = reducedMotion.matches ? 1 : 0.65 + Math.abs(Math.sin(time * 0.008 + s.phase)) * 0.35
    const alpha = Math.max(0, fade * twinkle)
    const r = s.size * (0.7 + 0.3 * twinkle)

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.fillStyle = s.color
    ctx.translate(s.x * state.width, s.y * state.height)
    ctx.beginPath()
    ctx.moveTo(0, -r)
    ctx.quadraticCurveTo(0, 0, r, 0)
    ctx.quadraticCurveTo(0, 0, 0, r)
    ctx.quadraticCurveTo(0, 0, -r, 0)
    ctx.quadraticCurveTo(0, 0, 0, -r)
    ctx.fill()
    ctx.restore()
  }
}

function renderButterflyWing(style, flap) {
  ctx.save()
  ctx.scale(flap, 1)

  const grad = ctx.createLinearGradient(0, -18, 26, 16)
  grad.addColorStop(0, style.top)
  grad.addColorStop(0.65, style.bottom)
  grad.addColorStop(1, style.top)

  ctx.beginPath()
  ctx.moveTo(0, -1)
  ctx.bezierCurveTo(9, -21, 29, -22, 26, -6)
  ctx.bezierCurveTo(25, 0, 16, 3, 2, 3)
  ctx.bezierCurveTo(18, 4, 21, 14, 13, 17)
  if (style.swallowtail) {
    ctx.lineTo(11, 22)
    ctx.lineTo(8, 17)
  }
  ctx.quadraticCurveTo(3, 16, 0, 5)
  ctx.closePath()

  ctx.fillStyle = grad
  ctx.fill()

  ctx.lineWidth = style.monarch ? 2.1 : 1.25
  ctx.strokeStyle = style.edge
  ctx.stroke()

  ctx.strokeStyle = style.vein
  ctx.lineWidth = 0.75
  ctx.globalAlpha *= 0.65
  ctx.beginPath()
  ctx.moveTo(1, -1)
  ctx.quadraticCurveTo(13, -11, 24, -12)
  ctx.moveTo(1, 0)
  ctx.quadraticCurveTo(13, -5, 24, -5)
  ctx.moveTo(1, 1)
  ctx.quadraticCurveTo(12, 1, 20, 1)
  ctx.moveTo(1, 4)
  ctx.quadraticCurveTo(11, 9, 14, 15)
  ctx.moveTo(1, 4)
  ctx.quadraticCurveTo(7, 11, 8, 15)
  ctx.stroke()
  ctx.globalAlpha /= 0.65

  ctx.fillStyle = style.spots
  const dots = style.monarch
    ? [
        [24, -13, 1.15],
        [25, -9, 1.05],
        [23, -5, 1.0],
        [17, 11, 1.0],
        [14, 14, 0.95]
      ]
    : [
        [24, -11, 0.85],
        [15, 13, 0.85]
      ]
  for (const [dx, dy, r] of dots) {
    ctx.beginPath()
    ctx.arc(dx, dy, r, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
}

export function updateAndDrawButterflies(time, delta) {
  const dtSec = delta / 1000
  const responsiveScale = Math.min(1.15, Math.max(0.75, state.width / 900))

  for (let i = state.butterflies.length - 1; i >= 0; i--) {
    const b = state.butterflies[i]
    b.age += delta

    if (b.clearing) {
      b.alpha = Math.max(0, b.alpha - delta / cfg.clearDurationMs)
    } else {
      const progress = b.age / b.life
      b.alpha = progress < 0.25 ? 1 : Math.max(0, 1 - (progress - 0.25) / 0.75)
    }

    if (b.alpha <= 0.005) {
      state.butterflies.splice(i, 1)
      continue
    }

    const phase = reducedMotion.matches ? b.phase : time * 0.0022 + b.phase
    b.x += (b.vx + Math.cos(phase * 1.4) * 0.014) * dtSec
    b.y += (b.vy + Math.sin(phase * 1.7) * 0.012) * dtSec

    const flap = reducedMotion.matches
      ? 0.85
      : 0.36 + Math.abs(Math.sin(time * 0.02 + b.phase)) * 0.64
    const finalScale = b.scale * responsiveScale

    ctx.save()
    ctx.globalAlpha = b.alpha
    ctx.translate(b.x * state.width, b.y * state.height)
    ctx.rotate(Math.sin(phase) * 0.35 + Math.atan2(b.vy, b.vx) * 0.15)
    ctx.scale(finalScale, finalScale)

    renderButterflyWing(b.style, -flap)
    renderButterflyWing(b.style, flap)

    ctx.fillStyle = b.style.edge
    ctx.beginPath()
    ctx.ellipse(0, 2, 1.3, 7.5, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = b.style.edge
    ctx.lineWidth = 0.9
    ctx.beginPath()
    ctx.moveTo(-0.4, -5)
    ctx.quadraticCurveTo(-2.5, -11, -5.5, -12.5)
    ctx.moveTo(0.4, -5)
    ctx.quadraticCurveTo(2.5, -11, 5.5, -12.5)
    ctx.stroke()

    ctx.restore()
  }

  state.butterfliesVisible = state.butterflies.length > 0
}
