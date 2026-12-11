# Butterfly Skies

Paint unlimited pastel clouds in the air with one or both index fingers and watch delicate butterflies and sparkles scatter along your trail.
Hand tracking runs locally in the browser with MediaPipe. Nothing is uploaded.

## Run it

Requires Node 18+.

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build:

```bash
npm run build      # outputs to dist/
npm run preview    # http://localhost:4173
```

The camera only works on `localhost` or HTTPS. Opening `dist/index.html` directly from disk will not work.

## Controls

| Action | Camera | Mouse / touch / keyboard |
|---|---|---|
| Paint clouds & spawn butterflies | Point with one or both index fingers | Drag, or arrow keys + Space |
| Clear sky (smooth fade-out) | Hold up five fingers (open palm) | Clear button or `C` |
| Undo last stroke | | Undo button or `Ctrl/Cmd+Z` |
| Save photo (PNG) | | Save photo button or `S` |

Cloud colour and size are remembered between visits.

## Project structure

```
butterfly-skies/
├── .openai/
│   └── hosting.json        # static hosting config (serves dist/)
├── public/
│   └── favicon.svg
├── src/
│   ├── main.js             # entry point, wires everything together
│   ├── config.js           # colours, butterfly styles, brush, gesture and MediaPipe settings
│   ├── state.js            # shared app state
│   ├── dom.js              # element references
│   ├── prefs.js            # localStorage preferences
│   ├── canvas.js           # canvas sizing and distance helper
│   ├── brushes.js          # tinted cloud stamps
│   ├── butterflies.js      # pastel butterfly + sparkle trail rendering and fade-out
│   ├── drawing.js          # unlimited painting, undo, smooth clear
│   ├── gestures.js         # palm / point classification
│   ├── handTracker.js      # lazy two-hand MediaPipe loader
│   ├── camera.js           # camera lifecycle and dual-hand per-frame tracking
│   ├── input.js            # pointer, keyboard and shortcuts
│   ├── snapshot.js         # clean PNG photo export
│   ├── ui.js               # buttons, swatches, slider
│   ├── view.js             # screen switching and status messages
│   ├── render.js           # animation loop
│   └── styles/             # base.css, welcome.css, studio.css
├── index.html
├── vite.config.js
└── package.json
```

## Notes

- The hand model (`hand_landmarker.task`) and the MediaPipe WASM files load from a CDN the first time you start the camera, so that step needs internet.
- Run `npm run build` before deploying so `dist/` is generated from the latest source.
