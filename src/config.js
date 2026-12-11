const MEDIAPIPE_VERSION = '0.10.32'

export const CONFIG = {
  storageKey: 'butterfly-skies:prefs',

  colors: [
    { name: 'Peach', value: '#ffe8d7' },
    { name: 'Rose', value: '#ffc5db' },
    { name: 'Lilac', value: '#ded1ff' },
    { name: 'Ice blue', value: '#d5f4ff' }
  ],

  butterflyStyles: [
    {
      name: 'Blush monarch',
      top: '#f8b9c4',
      bottom: '#fde2e7',
      edge: '#2d1c2b',
      vein: '#7d4455',
      spots: '#fff5f7',
      monarch: true
    },
    {
      name: 'Lavender mist',
      top: '#c9b4ec',
      bottom: '#ede4fb',
      edge: '#332248',
      vein: '#6f5596',
      spots: '#fff8ff',
      monarch: true
    },
    {
      name: 'Sky swallowtail',
      top: '#a9cde9',
      bottom: '#e3f1fc',
      edge: '#263a52',
      vein: '#55799b',
      spots: '#f4fbff',
      swallowtail: true
    },
    {
      name: 'Cream pearl',
      top: '#f4e6d8',
      bottom: '#fffaf4',
      edge: '#5c463c',
      vein: '#9c8272',
      spots: '#fffdf9',
      monarch: false
    },
    {
      name: 'Rose quartz',
      top: '#f5c2d1',
      bottom: '#fce7ee',
      edge: '#683b4a',
      vein: '#a4697b',
      spots: '#fff5f8',
      monarch: false
    },
    {
      name: 'Periwinkle',
      top: '#b3c4eb',
      bottom: '#e4ebfb',
      edge: '#354368',
      vein: '#6375a6',
      spots: '#f5f8ff',
      monarch: false
    }
  ],

  butterflies: {
    maxTrailCount: 180,
    spawnIntervalMs: 75,
    scatterLifeMs: 2600,
    clearDurationMs: 1200,
    minScale: 0.42,
    maxScale: 0.68
  },

  sparkles: {
    maxCount: 200,
    lifeMs: 1400,
    colors: ['#fff9e6', '#ffe4f2', '#efe3ff', '#e0f7ff']
  },

  brush: {
    min: 36,
    max: 160,
    defaultSize: 94,
    minSpacing: 7,
    spacingRatio: 0.19,
    jitter: 0.2,
    clearDurationMs: 1200
  },

  gesture: {
    scanIntervalMs: 50,
    palmHoldMs: 420,
    smoothing: 0.45,
    pointGraceMs: 140,
    stillRadius: 16
  },

  camera: {
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
  },

  mediapipe: {
    wasmUrl: `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`,
    modelUrl:
      'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
  }
}
