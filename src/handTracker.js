import { CONFIG } from './config.js'

/** Lazily loads MediaPipe so the welcome screen stays light. */
export async function createTracker() {
  const { FilesetResolver, HandLandmarker } = await import('@mediapipe/tasks-vision')
  const files = await FilesetResolver.forVisionTasks(CONFIG.mediapipe.wasmUrl)
  return HandLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: CONFIG.mediapipe.modelUrl },
    runningMode: 'VIDEO',
    numHands: 2
  })
}
