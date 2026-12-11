import { CONFIG } from './config.js'
import { dom } from './dom.js'
import { state } from './state.js'
import { loadPrefs, savePrefs } from './prefs.js'
import { clearDrawing, refreshInstructions, syncControls, undo } from './drawing.js'
import { toggleCamera } from './camera.js'
import { savePhoto } from './snapshot.js'
import { say, showStudio, syncCameraButtons } from './view.js'

function selectColor(value) {
  state.color = value
  state.lastStamp = null
  state.lastStampsBySource = {}
  for (const swatch of dom.swatches.children) swatch.setAttribute('aria-pressed', String(swatch.dataset.color === value))
  savePrefs({ color: state.color, size: state.size })
}

function renderSwatches() {
  for (const { name, value } of CONFIG.colors) {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.color = value
    button.style.setProperty('--color', value)
    button.setAttribute('aria-label', name)
    button.setAttribute('aria-pressed', String(value === state.color))
    button.addEventListener('click', () => selectColor(value))
    dom.swatches.append(button)
  }
}

export function initUI() {
  const prefs = loadPrefs()
  state.color = prefs.color
  state.size = prefs.size

  dom.cloudSize.min = CONFIG.brush.min
  dom.cloudSize.max = CONFIG.brush.max
  dom.cloudSize.value = state.size
  dom.cloudSize.addEventListener('change', () => {
    state.size = Number(dom.cloudSize.value)
    savePrefs({ color: state.color, size: state.size })
  })

  dom.cameraHelpLink.href = location.href
  renderSwatches()

  dom.undo.addEventListener('click', undo)
  dom.clear.addEventListener('click', () => {
    clearDrawing()
    say('Sky cleared.')
  })
  dom.save.addEventListener('click', savePhoto)
  dom.camera.addEventListener('click', toggleCamera)
  dom.startCamera.addEventListener('click', toggleCamera)
  dom.startDraw.addEventListener('click', showStudio)

  syncControls()
  syncCameraButtons()
  refreshInstructions()
}
