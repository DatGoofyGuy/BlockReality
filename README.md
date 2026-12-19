# BlockVR Studio

A Scratch-style editor for making WebXR (VR) games in the browser: block coding, a 3D model editor,
an SVG HUD editor, scenes, and a one-click export to a standalone playable `.html` file.

## Run it
No install needed. Open `index.html` in a browser (it loads three.js from a CDN, so you need internet).
For VR, serve it over HTTPS (for example GitHub Pages) and open it in a headset browser.

## Files
| File | What it is |
| --- | --- |
| `index.html` | Page layout; loads the scripts below |
| `styles.css` | All styling and animations |
| `engine.js` | The game runtime (`Game`) used for Play and for exported games |
| `editor.js` | The editor: blocks, model editor, HUD editor, scenes, save/export |
| `sounds.js` | The Sounds tab: waveform editor, effects, WAV/MP3 export |
| `tutorials.js` | The Tutorial button and its starter projects |
| `build.py` | Joins everything into one file: `dist/blockvr-single.html` |

## Build a single-file version
    python3 build.py

## Notes
- `engine.js` is exported into every game, so keep it free of editor code.
- Projects are plain JSON (use **Project JSON** in the top bar).
