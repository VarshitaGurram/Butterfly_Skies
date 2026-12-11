import { CONFIG } from './config.js'

export const state = {
  view: 'welcome',

  width: 1,
  height: 1,
  ratio: 1,

  color: CONFIG.colors[0].value,
  size: CONFIG.brush.defaultSize,
  stamps: [],
  fadingStamps: [],
  clearAlpha: 1,
  strokeId: 0,
  lastStamp: null,
  lastStampsBySource: {},
  cursor: null,
  handCursors: [],
  activePointer: null,
  keyboardPoint: { x: 0.5, y: 0.5 },
  butterfliesVisible: false,
  butterflies: [],
  sparkles: [],
  lastButterflySpawnBySource: {},

  stream: null,
  tracker: null,
  trackerTask: null,
  cameraRequest: 0,
  cameraStarting: false,
  lastFrame: -1,
  lastScan: 0,
  hands: [null, null],
  lastPointTimes: [0, 0],
  palmSince: null,
  palmProgress: 0,
  palmCleared: false,

  previousTime: 0
}
