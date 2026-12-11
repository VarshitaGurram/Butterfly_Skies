import { CONFIG } from './config.js'

function createCloud() {
  const cloud = document.createElement('canvas')
  cloud.width = cloud.height = 128
  const brush = cloud.getContext('2d')
  for (const [x, y, radius] of [[39, 72, 30], [65, 53, 39], [90, 69, 29], [68, 83, 33]]) {
    const gradient = brush.createRadialGradient(x, y, 2, x, y, radius)
    gradient.addColorStop(0, 'rgba(255,255,255,.7)')
    gradient.addColorStop(0.57, 'rgba(255,255,255,.34)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    brush.fillStyle = gradient
    brush.fillRect(x - radius, y - radius, radius * 2, radius * 2)
  }
  return cloud
}

function createBrushes() {
  const cloud = createCloud()
  const brushes = new Map()
  for (const { value } of CONFIG.colors) {
    const stamp = document.createElement('canvas')
    stamp.width = stamp.height = 128
    const tint = stamp.getContext('2d')
    tint.drawImage(cloud, 0, 0)
    tint.globalCompositeOperation = 'source-in'
    tint.fillStyle = value
    tint.fillRect(0, 0, 128, 128)
    brushes.set(value, stamp)
  }
  return brushes
}

export const brushes = createBrushes()
