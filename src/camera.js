import { CONFIG } from './config.js'
import { dom } from './dom.js'
import { state } from './state.js'
import { resize } from './canvas.js'
import { handGesture } from './gestures.js'
import { createTracker } from './handTracker.js'
import { clearDrawing, endHandStroke, move, refreshInstructions } from './drawing.js'
import { say, showStudio, syncCameraButtons } from './view.js'

const { gesture } = CONFIG

function cameraError(error) {
  switch (error.name) {
    case 'NotAllowedError':
      return 'Camera access is blocked. Use the site controls beside the address bar to allow Camera, then select Start camera again.'
    case 'NotFoundError':
      return 'No camera was detected. Connect a camera and try again.'
    case 'NotReadableError':
    case 'AbortError':
      return 'The browser could not open the camera. Close other apps or tabs using it and try again.'
    default:
      return 'The camera could not start. Check your browser and device camera settings, then try again.'
  }
}

export function stopCamera(message = '', { sticky = false } = {}) {
  state.cameraRequest++
  state.cameraStarting = false
  for (const track of state.stream?.getTracks() ?? []) track.stop()
  state.stream = null
  dom.video.srcObject = null
  dom.preview.hidden = true
  state.palmSince = null
  state.palmProgress = 0
  state.palmCleared = false
  state.lastFrame = -1
  endHandStroke()
  syncCameraButtons()
  refreshInstructions()
  if (message) say(message, { sticky })
}

export async function toggleCamera() {
  if (state.stream || state.cameraStarting) {
    stopCamera('Camera off.')
    return
  }

  dom.cameraHelp.hidden = true
  const embedded = window.self !== window.top
  const policy = document.permissionsPolicy ?? document.featurePolicy
  if (policy && !policy.allowsFeature('camera')) {
    dom.cameraHelp.hidden = !embedded
    say(
      embedded
        ? 'This preview blocks the camera. Open the app in a new tab, then select Start camera.'
        : 'This browser or site policy blocks camera access. Check your browser camera settings.',
      { sticky: true }
    )
    return
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    dom.cameraHelp.hidden = !embedded
    say(
      window.isSecureContext
        ? 'Camera access is unavailable in this browser.'
        : 'Camera access needs a secure page. Open the app on localhost or over HTTPS.',
      { sticky: true }
    )
    return
  }

  const request = ++state.cameraRequest
  state.cameraStarting = true
  syncCameraButtons()
  say('Waiting for camera permission…', { sticky: true })
  let cameraPlaying = false

  try {
    const media = await navigator.mediaDevices.getUserMedia({ audio: false, video: CONFIG.camera.video })
    if (request !== state.cameraRequest) {
      for (const track of media.getTracks()) track.stop()
      return
    }
    state.stream = media
    for (const track of media.getVideoTracks()) {
      track.addEventListener('ended', () => {
        if (state.stream === media) stopCamera('Camera disconnected. Select Start camera to reconnect.', { sticky: true })
      })
    }
    dom.video.srcObject = media
    dom.preview.hidden = false
    showStudio()
    resize()
    await dom.video.play()
    if (request !== state.cameraRequest) return
    cameraPlaying = true
    syncCameraButtons()
    say('Loading hand tracking…', { sticky: true })

    state.trackerTask ??= createTracker().catch(error => {
      state.trackerTask = null
      throw error
    })
    const tracker = await state.trackerTask
    if (request !== state.cameraRequest) return
    state.tracker = tracker
    state.cameraStarting = false
    syncCameraButtons()
    refreshInstructions()
    say('')
  } catch (error) {
    if (request !== state.cameraRequest) return
    stopCamera(
      cameraPlaying
        ? 'The camera connected, but hand tracking could not load. Check your connection and try again.'
        : cameraError(error),
      { sticky: true }
    )
    dom.cameraHelp.hidden = !embedded
  }
}

function mapTipToCanvas(tip, video) {
  const { width, height } = state
  const scale = Math.max(width / video.videoWidth, height / video.videoHeight)
  const shownWidth = video.videoWidth * scale
  const shownHeight = video.videoHeight * scale
  return {
    x: Math.max(0, Math.min(1, ((1 - tip.x) * shownWidth - (shownWidth - width) / 2) / width)),
    y: Math.max(0, Math.min(1, (tip.y * shownHeight - (shownHeight - height) / 2) / height))
  }
}

/** Called every animation frame – runs hand detection at most every `scanIntervalMs`. */
export function trackHand(time) {
  const { video } = dom
  if (
    !state.stream || state.cameraStarting || !state.tracker || video.readyState < 2 ||
    video.currentTime === state.lastFrame || time - state.lastScan < gesture.scanIntervalMs
  ) return
  state.lastScan = time
  state.lastFrame = video.currentTime

  try {
    const result = state.tracker.detectForVideo(video, time)
    const allLandmarks = result.landmarks ?? []
    const allWorldLandmarks = result.worldLandmarks ?? []

    if (allLandmarks.length === 0) {
      state.palmSince = null
      state.palmProgress = 0
      state.palmCleared = false
      for (let slot = 0; slot < 2; slot++) {
        if (time - state.lastPointTimes[slot] > gesture.pointGraceMs) {
          endHandStroke(slot)
        }
      }
      state.handCursors = state.hands.filter(Boolean)
      return
    }

    const detected = allLandmarks.map((points, idx) => {
      const geometry =
        allWorldLandmarks[idx] ??
        points.map(point => ({ x: point.x, y: (point.y * video.videoHeight) / video.videoWidth, z: point.z }))
      return {
        points,
        kind: handGesture(geometry),
        rawPoint: mapTipToCanvas(points[8], video),
        palmCenter: mapTipToCanvas(points[9], video)
      }
    })

    // Check if either hand is holding up an open five-finger palm to clear
    const palmHand = detected.find(h => h.kind === 'palm')
    if (palmHand) {
      state.palmSince ??= time
      endHandStroke()
      const elapsed = time - state.palmSince
      state.palmProgress = Math.min(1, elapsed / gesture.palmHoldMs)
      state.palmCenter = palmHand.palmCenter

      if (!state.palmCleared && elapsed >= gesture.palmHoldMs) {
        clearDrawing()
        state.palmCleared = true
        state.palmProgress = 0
        say('Sky cleared.')
      }
      return
    }
    state.palmSince = null
    state.palmProgress = 0
    state.palmCleared = false

    // Assign detected hands to persistent slots [0, 1] by nearest previous position
    const slotAssignments = [null, null]
    const unassigned = [...detected]

    for (let slot = 0; slot < 2; slot++) {
      const prev = state.hands[slot]
      if (!prev || unassigned.length === 0) continue
      let bestIdx = 0
      let bestDist = Infinity
      unassigned.forEach((item, i) => {
        const d = Math.hypot(item.rawPoint.x - prev.x, item.rawPoint.y - prev.y)
        if (d < bestDist) {
          bestDist = d
          bestIdx = i
        }
      })
      if (bestDist < 0.35) {
        slotAssignments[slot] = unassigned.splice(bestIdx, 1)[0]
      }
    }

    for (let slot = 0; slot < 2; slot++) {
      if (!slotAssignments[slot] && unassigned.length > 0) {
        slotAssignments[slot] = unassigned.shift()
      }
    }

    const activeCursors = []
    const k = gesture.smoothing

    for (let slot = 0; slot < 2; slot++) {
      const handData = slotAssignments[slot]
      if (!handData || handData.kind !== 'point') {
        if (time - state.lastPointTimes[slot] > gesture.pointGraceMs) {
          endHandStroke(slot)
        } else if (state.hands[slot]) {
          activeCursors.push(state.hands[slot])
        }
        continue
      }

      state.lastPointTimes[slot] = time
      const prev = state.hands[slot]
      const smoothed = prev
        ? { x: prev.x * k + handData.rawPoint.x * (1 - k), y: prev.y * k + handData.rawPoint.y * (1 - k) }
        : handData.rawPoint
      state.hands[slot] = smoothed
      activeCursors.push(smoothed)

      if (state.activePointer === null) {
        move(smoothed, true, `camera-${slot}`)
      }
    }

    state.handCursors = activeCursors
  } catch {
    stopCamera('Hand tracking stopped. Select Start camera to try again.', { sticky: true })
  }
}
