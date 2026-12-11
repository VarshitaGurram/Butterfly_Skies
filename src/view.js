import { dom } from './dom.js'
import { state } from './state.js'
import { resize } from './canvas.js'
import { refreshInstructions } from './drawing.js'

let timer

/** Show a status message in whichever screen is visible. Non-sticky messages fade after 4s. */
export function say(message, { sticky = false } = {}) {
  const target = state.view === 'welcome' ? dom.welcomeStatus : dom.status
  target.textContent = message
  clearTimeout(timer)
  if (message && !sticky) {
    timer = setTimeout(() => {
      if (target.textContent === message) target.textContent = ''
    }, 4000)
  }
}

export function showStudio() {
  state.view = 'studio'
  dom.welcome.hidden = true
  dom.studio.hidden = false
  dom.welcomeStatus.textContent = ''
  resize()
  refreshInstructions()
}

export function syncCameraButtons() {
  const live = Boolean(state.stream) && !state.cameraStarting
  dom.startCamera.textContent = state.cameraStarting || state.stream ? 'Cancel camera' : 'Start camera'
  dom.camera.textContent = state.cameraStarting ? 'Cancel camera' : live ? 'Stop camera' : 'Start camera'
  dom.camera.setAttribute('aria-pressed', String(live))
}
