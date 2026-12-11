import './styles/base.css'
import './styles/welcome.css'
import './styles/studio.css'

import { initCanvas } from './canvas.js'
import { initUI } from './ui.js'
import { initInput } from './input.js'
import { startRenderLoop } from './render.js'
import { stopCamera } from './camera.js'

initCanvas()
initUI()
initInput()
startRenderLoop()

window.addEventListener('pagehide', () => stopCamera())
