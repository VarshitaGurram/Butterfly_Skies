import { dom } from './dom.js'
import { state } from './state.js'
import { brushes } from './brushes.js'
import { say } from './view.js'

/** Export the camera frame (if on) plus clouds as a clean PNG without cursor rings. */
export function savePhoto() {
  const { sky, video } = dom
  const out = document.createElement('canvas')
  out.width = sky.width
  out.height = sky.height
  const c = out.getContext('2d')

  if (state.stream && video.videoWidth) {
    const scale = Math.max(out.width / video.videoWidth, out.height / video.videoHeight)
    const w = video.videoWidth * scale
    const h = video.videoHeight * scale
    c.save()
    c.translate(out.width, 0)
    c.scale(-1, 1)
    c.drawImage(video, (out.width - w) / 2, (out.height - h) / 2, w, h)
    c.restore()
  } else {
    const g = c.createRadialGradient(out.width / 2, out.height * 0.3, 0, out.width / 2, out.height * 0.3, out.height)
    g.addColorStop(0, '#3a2a4a')
    g.addColorStop(0.5, '#1d1527')
    g.addColorStop(1, '#100d15')
    c.fillStyle = g
    c.fillRect(0, 0, out.width, out.height)
  }

  // Draw clean cloud stamps + butterflies from sky canvas (temporarily hiding cursor rings)
  const savedCursors = state.handCursors
  const savedCursor = state.cursor
  const savedPalm = state.palmProgress
  state.handCursors = []
  state.cursor = null
  state.palmProgress = 0

  c.save()
  c.scale(state.ratio, state.ratio)
  for (const stamp of state.stamps) {
    c.drawImage(
      brushes.get(stamp.color),
      stamp.x * state.width - stamp.size / 2,
      stamp.y * state.height - stamp.size / 2,
      stamp.size,
      stamp.size
    )
  }
  c.restore()

  state.handCursors = savedCursors
  state.cursor = savedCursor
  state.palmProgress = savedPalm

  out.toBlob(blob => {
    if (!blob) return say('Could not save the photo.')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `butterfly-skies-${new Date().toISOString().replace(/[:.]/g, '-')}.png`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    say('Photo saved.')
  }, 'image/png')
}
