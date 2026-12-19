# Prompt for Claude Code: BlockVR Studio

Paste everything below the line into Claude Code, run from the unzipped `blockvr` folder.

---

You're picking up work on **BlockVR Studio**, a browser-based, Scratch 3.0 style editor for making WebXR VR games. It's plain JavaScript with no framework and no bundler. It uses three.js r128 and JSZip 3.10.1 from cdnjs, and loads lamejs 1.2.1 from cdnjs only when exporting MP3.

## Files
- `index.html`: page shell. The header has the project name `#nm`, plus `#bT` Tutorial, `#bN` New, `#bS` Save, `#bO` Open, `#bJ` Project JSON and `#bE` Export game. Scripts load in this order: three, jszip, engine.js, editor.js, sounds.js, tutorials.js.
- `styles.css`: green and dark-green theme (`--mb:#14532d`, `--ac:#16a34a`), motion/animation section, sound-editor styles.
- `engine.js`: the game runtime `Game(P, el, assets)`, plus model parsers (`objParse`, `glbParse`, `parseModel`) and `makeObj`/`geoOf`/`place`. Exported games embed these functions by stringifying them.
- `editor.js`: the editor. It holds the Code tab (pointer-based drag of blocks and reporters, hexagon boolean slots, a category rail), the Model tab (point/face editor), the HUD tab (SVG editor), the stage (`View()` with move/rotate/scale gizmo, orbit, WASD fly), and the Engine/Project/Scene panel under the stage (`spUI()`). It also covers save/open as a zip (`.bvr` = `project.json` + `assets/<id>.<ext>`), export to HTML, and asset import (`importModel`, `uploadSound`, `pickFile`).
- `sounds.js`: the Sounds tab. Waveform editor, 5-band EQ, volume/pitch/speed (WSOLA), cut/trim/fade/reverse/normalize, undo/redo, and WAV/MP3 export.
- `tutorials.js`: the Tutorial dialog with 6 starter projects. Its `.ov > .card` dialog is the style to imitate.
- `build.py`: inlines everything into `dist/blockvr-single.html`. Run `python3 build.py` after every change.

Key data: project `P` (ver 5) is `{assets, name, sky, vars, hud, engine:{head,lhand,rhand,bg}, scenes:[{id,name,objects}], start, cur}`. `P.objects` is a getter over the current scene. Object presets are in `OBJ` (Cube, Ball, Cone, Cylinder, Tree, Ground, Coin). `mkO(name)` creates an object, and `selo(id)` selects it and redraws. `tab` holds the current editor tab; `showTab(anim)` re-renders it (`'code'|'model'|'hud'|'sounds'`). `h(tag, props, ...children)` is the DOM helper.

## Task
1. **Replace the "Add object" dropdown** in the Scene panel (inside `spUI()`, `btab==='scene'`, currently a `<select>` with "＋ Add object" plus an "Import 3D model" option) with an **"＋ Add object" button**. The button opens a **full-screen option list** styled like the Tutorial dialog (`.ov` overlay + card, same open animation).
   - The list has one button per entry in `OBJ`. Each button shows a **2D picture of that shape**, its name and a one-line description, plus a final **"Import 3D model (.glb, .obj)"** button that calls `pickFile('.glb,.obj', importModel)`.
   - **On hover (and keyboard focus)**, the picture on that button becomes a **3D model of the shape, slowly rotating** (about 0.7 rad/s), so the user can preview it. On leave or blur it stops and goes back to the still picture. Only the hovered card animates.
   - Clicking a shape closes the dialog, adds `mkO(name)` to `P.objects` and calls `selo(o.id)`. Esc, a Close button and clicking the backdrop all close the dialog. Cancel every animation frame on close.
   - Suggested approach: one shared offscreen `THREE.WebGLRenderer` (alpha, about 240px), build the mesh with `makeObj(mkO(name))`, center it with `Box3`, frame the camera from the bounding radius, then `drawImage` each frame into the card's 2D `<canvas>`. Using one renderer avoids too many WebGL contexts. The still "2D picture" can be a single render at a fixed angle. If WebGL fails, draw a simple fallback (a letter in a circle) and don't throw.
2. **"Upload Sound" in the Code tab's Sound category** (palette button, currently `onclick:uploadSound`) should **switch to the Sounds tab first** (`tab='sounds'; showTab(1)`) **and then open the file browser** (`uploadSound()`). Call `uploadSound()` synchronously in the click handler so browsers still treat it as a user gesture.
3. Run `python3 build.py`, then open `dist/blockvr-single.html` (or `index.html` via a local server, e.g. `python3 -m http.server`) and check:
   - pictures appear
   - hover spins and leave stops
   - click adds an object
   - Esc and backdrop close the dialog
   - import works
   - Upload Sound lands on the Sounds tab with the file chooser open
   - nothing else regressed: block drag, scenes, Save/Open, the Sounds tab and the Tutorial dialog

Keep the existing code style: compact, `var`/arrow functions, the `h()` helper, and new CSS appended near the related rules. Respect `prefers-reduced-motion`, which already disables animations globally. `picker-draft.js` (if included) is an earlier untested draft of this feature you may reuse or ignore.
