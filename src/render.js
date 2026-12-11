import { CONFIG } from './config.js'
import { state } from './state.js'
import { ctx } from './canvas.js'
import { brushes } from './brushes.js'
import { updateAndDrawButterflies, updateAndDrawSparkles } from './butterflies.js'
import { trackHand } from './camera.js'

const { brush } = CONFIG

function drawCursorRing(cursor) {
  const x = cursor.x * state.width
  const y = cursor.y * state.height

  ctx.save()
  ctx.strokeStyle = state.color
  ctx.shadowColor = state.color
  ctx.shadowBlur = 10
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.arc(x, y, 9, 0, Math.PI * 2)
  ctx.stroke()

  ctx.fillStyle = '#fff8ef'
  ctx.beginPath()
  ctx.arc(x, y, 2.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawPalmClearRing(center, progress) {
  if (!center || progress <= 0) return
  const x = center.x * state.width
  const y = center.y * state.height

  ctx.save()
  ctx.strokeStyle = 'rgba(255, 248, 239, 0.25)'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(x, y, 24, 0, Math.PI * 2)
  ctx.stroke()

  ctx.strokeStyle = '#eedaf4'
  ctx.lineWidth = 3.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(x, y, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress)
  ctx.stroke()
  ctx.restore()
}

function drawStamp(stamp, alpha = 1) {
  if (alpha <= 0) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.drawImage(
    brushes.get(stamp.color),
    stamp.x * state.width - stamp.size / 2,
    stamp.y * state.height - stamp.size / 2,
    stamp.size,
    stamp.size
  )
  ctx.restore()
}

export function startRenderLoop() {
  const frame = time => {
    const delta = state.previousTime ? Math.min(50, time - state.previousTime) : 16
    state.previousTime = time
    trackHand(time)

    const { width, height, stamps, fadingStamps, cursor, handCursors, palmProgress, palmCenter } = state
    ctx.clearRect(0, 0, width, height)

    if (fadingStamps.length > 0) {
      state.clearAlpha = Math.max(0, state.clearAlpha - delta / brush.clearDurationMs)
      if (state.clearAlpha <= 0) {
        state.fadingStamps = []
        state.clearAlpha = 1
      } else {
        for (const stamp of fadingStamps) {
          drawStamp(stamp, (stamp.alpha ?? 1) * state.clearAlpha)
        }
      }
    }

    for (const stamp of stamps) {
      drawStamp(stamp, 1)
    }

    if (state.sparkles.length > 0) {
      updateAndDrawSparkles(time, delta)
    }

    if (state.butterflies.length > 0) {
      updateAndDrawButterflies(time, delta)
    }

    if (cursor && cursor.source === 'keyboard') drawCursorRing(cursor)
    for (const handCursor of handCursors) {
      drawCursorRing(handCursor)
    }

    if (palmProgress > 0 && !state.palmCleared) {
      drawPalmClearRing(palmCenter, palmProgress)
    }

    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
