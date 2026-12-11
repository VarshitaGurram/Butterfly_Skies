const $ = selector => document.querySelector(selector)

export const dom = {
  welcome: $('#welcome'),
  welcomeStatus: $('#welcome-status'),
  startCamera: $('#start-camera'),
  startDraw: $('#start-draw'),
  cameraHelp: $('#camera-help'),
  cameraHelpLink: $('#camera-help a'),

  studio: $('#studio'),
  sky: $('#sky'),
  video: $('#video'),
  preview: $('#camera-view'),
  status: $('#status'),
  instructions: $('#instructions'),

  camera: $('#camera'),
  undo: $('#undo'),
  clear: $('#clear'),
  save: $('#save'),
  swatches: $('#swatches'),
  cloudSize: $('#cloud-size')
}
