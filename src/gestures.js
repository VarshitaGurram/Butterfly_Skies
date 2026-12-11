const length = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)

/** Classify 21 hand landmarks as 'palm' (all five up), 'point' (index only) or 'none'. */
export function handGesture(points) {
  const wrist = points[0]
  const palm = Math.max(length(wrist, points[9]), 0.00001)

  const extended = [5, 9, 13, 17].map(base => {
    const knuckle = points[base]
    const pip = points[base + 1]
    const dip = points[base + 2]
    const tip = points[base + 3]
    const straight = length(knuckle, tip) > 1.35 * length(knuckle, pip)
    const farFromWrist = length(wrist, tip) > length(wrist, dip) + palm * 0.08
    return straight && farFromWrist
  })

  const thumbExtended =
    length(points[4], points[5]) > palm * 0.45 &&
    length(points[4], points[2]) > 1.4 * length(points[3], points[2])

  if (extended.every(Boolean) && thumbExtended) return 'palm'
  if (extended[0] && !extended[1] && !extended[2] && !extended[3]) return 'point'
  return 'none'
}
