import { dom } from './dom.js'
import { state } from './state.js'
import { clearDrawing, move, resetStrokeSource, undo } from './drawing.js'
import { savePhoto } from './snapshot.js'
import { say } from './view.js'

function pointFrom(event) {
  const box = dom.sky.getBoundingClientRect()
  const clamp = n => Math.max(0, Math.min(1, n))
  return { x: clamp((event.clientX - box.left) / state.width), y: clamp((event.clientY - box.top) / state.height) }
}

function initPointer() {
  const { sky } = dom

  sky.addEventListener('pointerdown', event => {
    if (state.activePointer !== null || event.button !== 0) return
    state.activePointer = event.pointerId
    sky.setPointerCapture(event.pointerId)
    resetStrokeSource('pointer')
    move(pointFrom(event), true, 'pointer')
  })

  sky.addEventListener('pointermove', event => {
    if (state.activePointer === event.pointerId) move(pointFrom(event), true, 'pointer')
    else if (state.activePointer === null && !state.stream && event.pointerType === 'mouse') move(pointFrom(event), false, 'pointer')
  })

  const endPointer = event => {
    if (state.activePointer !== event.pointerId) return
    state.activePointer = null
    resetStrokeSource('pointer')
    if (event.type === 'pointercancel' && state.cursor?.source === 'pointer') state.cursor = null
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) sky.addEventListener(type, endPointer)

  sky.addEventListener('pointerleave', () => {
    if (state.activePointer === null && state.cursor?.source === 'pointer') state.cursor = null
  })
}

function initKeyboard() {
  const { sky } = dom
  const directions = { ArrowLeft: [-0.035, 0], ArrowRight: [0.035, 0], ArrowUp: [0, -0.035], ArrowDown: [0, 0.035] }

  sky.addEventListener('keydown', event => {
    if (event.key === ' ') {
      event.preventDefault()
      resetStrokeSource('keyboard')
      move(state.keyboardPoint, true, 'keyboard')
    } else if (Object.hasOwn(directions, event.key)) {
      event.preventDefault()
      const [dx, dy] = directions[event.key]
      const p = state.keyboardPoint
      state.keyboardPoint = {
        x: Math.max(0.02, Math.min(0.98, p.x + dx)),
        y: Math.max(0.02, Math.min(0.98, p.y + dy))
      }
      move(state.keyboardPoint, false, 'keyboard')
    }
  })
  sky.addEventListener('blur', () => {
    if (state.cursor?.source === 'keyboard') state.cursor = null
  })
}

function initShortcuts() {
  window.addEventListener('keydown', event => {
    if (state.view !== 'studio' || event.target instanceof HTMLInputElement) return
    const key = event.key.toLowerCase()
    if ((event.ctrlKey || event.metaKey) && key === 'z' && !event.shiftKey) {
      event.preventDefault()
      undo()
    } else if (!event.ctrlKey && !event.metaKey && !event.altKey) {
      if (key === 'c') {
        clearDrawing()
        say('Sky cleared.')
      } else if (key === 's') savePhoto()
    }
  })
}

export function initInput() {
  initPointer()
  initKeyboard()
  initShortcuts()
}
