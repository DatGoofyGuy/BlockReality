# BlockReality Studio

(Formerly BlockVR Studio. The folder, the `.bvr` extension, `data-bvr` and `dist/blockvr-single.html` keep the old name.)

A browser-based, Scratch-3.0-style block editor for making WebXR VR games. It is modelled on
**TurboWarp, not Scratch**: no accounts, no cloud, no public sharing. Users build games locally and
export them as a `.bvr` project or a standalone `.html` game. Desktop apps are planned, not built.

Plain JavaScript, no framework, no bundler, no npm. Libraries come from cdnjs: three.js r128 and
JSZip 3.10.1 at startup, lamejs 1.2.1 only when exporting MP3, cannon.js 0.6.2 (physics) only when
playing a project that has a rigid body. The header logo's font, Cascadia Code (OFL), comes from jsDelivr
(`@fontsource/cascadia-code@5.3.1`) unless it is installed; the logo text stays hidden until it loads, or 3 s pass. So the editor needs internet, and so do exported games (they
load three.js, and cannon.js if they use physics, from the CDN).

## Build and run

    python3 build.py        # on Windows, if python3 opens the Microsoft Store: py build.py

This inlines the CSS and the four scripts into `dist/blockvr-single.html`. Run it after every change.
`dist/` is git-ignored, so a fresh clone has no build until you run it.

To run the app, open `index.html` or the built file directly in a browser, or serve the folder:

    python3 -m http.server  # then http://localhost:8000

A headset needs HTTPS. There is no test suite; check changes in a browser (see the checklist below).

## Files

Scripts are classic (non-module) and share one global scope. Load order matters:
three, jszip, `engine.js`, `editor.js`, `sounds.js`, `tutorials.js`.

| File | Owns |
| --- | --- |
| `index.html` | Page shell. Header: `#logo` (inline SVG, coloured by `--lgo`/`--lgt`/`--pn` so it follows the theme), `#nm` name, the Project menu `#bM` (`#bN` New, `#bO` Open, `#bS` Save, `#bJ` Project JSON), the Tutorial menu `#bT` (`#bTu` Tutorials, `#bK` Shortcuts), `#bP` Preferences, and `#bE` Package project (export) on the far right. Menus are `.menu` > `.mbtn` + `.mlist`; `<i class="ic" data-i="name">` placeholders become icons from `ICO`. `#tb` editor tabs (drawn by `tbUI()`, grouped as object / scene / project), `#pane` editor, `#stage` 3D stage, `#sp` panel under the stage, `#fl`/`#st`/`#fs` play/stop/full screen, `#toast`, `#snap` (block drop marker) |
| `styles.css` | Theme variables (`--mb`, `--ac`, `--pn`, ...; light and dark), layout, the motion section, sound-editor styles |
| `engine.js` | The runtime `Game(P, el, assets)`, physics (`PhysWorld`), model parsers (`objParse`, `glbParse`, `parseModel`), mesh helpers (`geoOf`, `impGeo`, `makeObj`, `place`, `setupScene`), `b64buf`. Copied into every exported game |
| `editor.js` | Everything else in the editor: presets, migrations, `View()` (3D view with gizmo), stage, Engine/Project/Scene panel, block tables and dragging, Model tab, model exporter (`modelExportUI`), UI tab (`uiUI`) and SVG drawing dialog (`svgEditUI`), settings pages (`configUI`), right-click menus (`ctxMenu`), shortcuts, Add object dialog, assets, save/open, play, export, `load()` |
| `sounds.js` | Sounds tab: `soundsUI`, waveform editing, EQ, pitch/speed (`wsola`), undo/redo, WAV/MP3 export |
| `tutorials.js` | Tutorial dialog (`tutorialUI`) and the starter projects (`TUT`, built with `tproj`) |
| `build.py` | Single-file build. It matches the exact `<link>`/`<script src>` tags in `index.html`; a new script must also be added to its list. Source files must not contain `</script` (it asserts this for JS) |
| `picker-draft.js` | Old draft of the Add object dialog. Not loaded; ignore it |
| `CLAUDE_CODE_PROMPT.md` | An earlier, finished task brief. History only |

## Main globals

- `P`: the open project. `P.objects` is a non-enumerable getter/setter (added by `installP`) for the
  current scene's objects, so it is never saved. `load()` replaces `P`; don't hold on to old references.
- `sel`: selected object id, possibly `head`, `lhand`, `rhand` or `bg`. `cur()` returns that object;
  it can be undefined in an empty scene. `isEng(id)` tells engine objects apart.
- `tab`: editor tab, `'code'|'model'|'ui'|'sounds'`, or a settings page opened by the gear beside each tab group: `'oset'` (selected object), `'sset'` (open scene), `'pset'` (project). `/set$/.test(tab)` tells them apart. `btab`: lower panel tab, `'engine'|'project'|'scene'`.
- `BIN`: asset id -> original file bytes (ArrayBuffer). `MODELS`: asset id -> parsed mesh (declared in `engine.js`).
- `OBJ`: object presets (Cube, Ball, Cone, Cylinder, Tree, Ground, Coin). `OBJD` holds their descriptions.
- `mkO(name, pos, stacks)`: make an object from a preset. It does not add it to the scene.
- `selo(id)`: select an object and redraw what depends on it. Adding one is `P.objects.push(o); selo(o.id)`.
- `showTab(anim)`: re-render the editor tab. `spUI(anim)`: re-render the lower panel. `ssync()`: rebuild the stage.
- `h(tag, props, ...children)`: DOM helper. Props are assigned as element *properties* (`className`,
  `textContent`, `onclick`), so use `setAttribute` for `role`/`aria-*`. `$` is `querySelector`.
- `toast(msg)`: brief message. `uid()`, `cl(x)` (JSON deep clone), `esc(s)` (strips `<&>"`).
- `pickFile(accept, (file, buffer) => ...)`: file chooser. Call it synchronously from a user gesture.
- `saveFile(name, blob, isZip)`: async; returns `'saved'|'zipped'|'declined'|'error'`.
- `walk`, `prune`, `eachObj`, `eachRep`: visit blocks, objects and reporters across the project.

## Project format (ver 8)

    { ver: 8, name, sky,                      // sky: background colour
      assets: [{id, kind: 'sound'|'model'|'image', name, ext, d3?}],   // image ext: png, jpg or svg; d3: 3D sound
      vars:   ['score', ...],                 // names only; every variable starts at 0
      engine: {head, lhand, rhand, bg},       // fixed ids; bg has no p/r/s/m
      scenes: [{id, name, objects: [object], ui: [screen], bg?}],   // bg {c, img?}: the scene's own sky
      start, cur,                             // scene ids: game start, open in the editor
      phys?,                                  // {g}: world gravity, default 9.81
      vr?,                                    // laser pointers: {laser:0} start off, lc color, ll length in m (`lasOf`)
      cl?,                                    // clone limit: {inf:1} = none, {max:n}; absent = 300
      lit?,                                   // 3D lighting: {on, amb, ac, o: sun object}; absent = off
      pkg?,                                   // Package project options, only changed values (`pkgOf()` adds `PKGD`)
      skyimg? }                               // image asset id: a 360° equirectangular skybox

- Object: `{id, name, p, r, s, m, stacks, loose?, phys?, pv?}`. `pv` is the pivot: the point of the model that sits at `p`; absent = 0,0,0. `phys` holds only the physics settings the
  user changed (`rb, mass, grav, kin, col, cvx, bounce, fric, drag, adrag, fp, fr`); `physOf(o)` adds the defaults. `p` position, `r` rotation in degrees, `s` scale;
  `m = {v: [[x,y,z]], f: [[a,b,c,'#colour', slot?]], sm?, tex?, tm?, ts?, tn?}`. Imported models have `imp: <asset id>` instead of `m`.
  `sm` 0..1 is Roundness (`smoothMesh` in engine.js, two Loop-subdivision passes; the points stay as edited). `tex` is an image
  asset id; `tm` is `'paint'` (each face has a `slot` in an `tn`×`tn` atlas, `atlasUV`) or `'wrap'` (projected, repeated `ts` times).
- Stack: `{x, y, b: [block]}`. Block: `{t, a: [args], k?, k2?}`, where `k` is the body and `k2` the else branch.
- Reporter (sits in an arg): `{r, a}`, e.g. `{r:'var', a:['score']}`. An empty boolean slot is `null`.
  `loose` holds reporters lying on the workspace: `{x, y, r: reporter}`.
- A light is an object with `lt: {k: 'point'|'spot'|'sun', c, i, rg, an, so, sh, vis}` instead of `m`/`imp`; only changed
  values are stored, `ltOf(o)` adds the defaults (brightness `i` in %, range `rg` in m, full cone angle `an`, softness `so` 0..1).
- UI screen (each scene has its own, shown in the UI tab like Scratch costumes):
  `{id, name, mode: 'hud'|'panel', vis, w, h, els, p?, ry?, pw?}`. A HUD sits 1 m in front of the camera
  (512 px = 1.2 m); a panel stands in the world at `p`, turned `ry` degrees, `pw` metres wide. `vis` 0 hides it at start.
- UI element: `{id, name, k: 'text'|'button'|'img'|'rect'|'circle', x, y, w, h, c, o, hid?}` in canvas pixels,
  plus `t` and `z` (font size) for text and buttons, `tc` and `rr` (label colour, corner radius) for buttons,
  `a` (image asset id) for images. `{name}` in `t` shows a variable. Element names are unique within a scene;
  blocks store element and screen ids, so they work in any scene that has an element with that id.
- Typed-in args become strings, so the runtime must coerce numbers (`n(i)` in `run`).

A `.bvr` file is a zip: `project.json` (which is `P`) plus `assets/<id>.<ext>`. `openFile` also accepts
`.zip` and bare JSON.

### Migrations

`load(p, bin)` is the single way in for opened files, pasted JSON, New and tutorials. It upgrades in place:

1. Oldest format, inline in `load`: `scripts` -> `stacks`
2. `migrate` -> ver 3: collects `vars`, drops `color` blocks, converts `size` to percent
3. `migrate4` -> ver 4: wraps `objects` in `scenes`, adds `engine`
4. `migrate5` -> ver 5: boolean slots; old hats (`click`, `near`, `key`, `ctl`) become `whenb`
5. `migrate6` -> ver 6: the project-wide `hud` becomes a screen named HUD in every scene (same ids)
6. `migrate7` -> ver 7: the comparison reporters `gt lt eq ge le ne` become `compare` (operator dropdown). They are
   gone from the palette, but `RP` and `opVal` keep them so older exported games and pasted blocks still work
7. `migrate8` -> ver 8: `vel` gets a second argument, the object (`_self` for old blocks)

Steps 1-3 run only when the project has `objects` and no `scenes`; `migrate5` to `migrate8` always run. `load` then
validates and throws on a bad project before replacing `P`.

The default project `dp()` starts from a ver 3 literal (`dp0`) and runs through `migrate4` to `migrate8`.
`tproj()` (`tutorials.js`) still builds ver 5 projects with a `hud`; `load()` upgrades them.
To change the format: add `migrate9` guarded by `if(p.ver>=9)return`, call it in **both `load()` and
`dp()`**, and update the literal `ver:8` in `blank()`. Never edit an
old migration in a way that changes its result.

## Exported games

`exportHTML()` builds a page from `RT()`, which turns engine functions into source with `String(fn)`,
plus the project JSON and the assets as base64. So:

- Anything the runtime needs must live in `engine.js` and must not use editor globals (`P`, `h`, `$`,
  `toast`, `BIN`, `OBJ`, ...). `Game` gets the project and assets as parameters; its own `P` is that parameter.
- **A new top-level function in `engine.js` must be added to the list in `RT()` in `editor.js`.** Only
  listed functions are exported. Otherwise Play works in the editor and the exported game breaks.
- `D` and `MODELS` are the only top-level variables, and `RT()` declares them by hand. Prefer keeping
  new state inside `Game`.
- Play runs the same `Game` with `cl(P)` and `BIN` (raw buffers); exports pass base64 strings. `Game` handles both.
- `#bE` opens `packageUI()`. `exportHTML(x)` stays synchronous and reads `pkgOf()`; what must be fetched or drawn first (library
  source for "Works offline", the icon) is passed in `x` by `pkgHTML()`. With no options set the page must stay as it was.
  The page nests `#g` (the game) in `#w`, which the aspect ratio lock sizes with CSS; the page options never touch `Game`.
- Windows app (experimental, `pkgWin`): unpacks the official Electron zip with JSZip, renames `electron.exe` and adds `resources/app`
  (`package.json`, `main.js` from `elecMain`, `index.html`, `icon.png`). Unchanged entries keep their compressed data, so it is fast.
  GitHub blocks cross-origin downloads, so the zip comes from the npmmirror.com CDN and **must** pass the SHA-256 in `ELEC`, copied from
  the release's `SHASUMS256.txt`; never skip that check. Change `v` and `sha` together. The exe icon cannot be changed yet.
- Always test an actual exported file after touching `engine.js`.

### Adding a block

- Command or hat: add to `BL` (`[label with {} slots, defaults, isHat, hasBody, hasElse]`) and `CATS`
  in `editor.js`, and a `case` in `run()` in `engine.js`. A new hat also goes in `HATS`, and something must spawn it.
- Reporter: add to `RP` (`[label, defaults, isBoolean]`), the fourth item of its `CATS` row, and the
  `rcol` colour list. A pure calculation goes in `opVal()` (top level in `engine.js`, shared by the game
  and the editor); one that reads game state goes in `val()` inside `Game`, plus a stand-in case in
  `peekVal()` in `editor.js`. Clicking a reporter shows its value in a bubble: during Play the game
  answers through `game.peek()`, otherwise `peekVal()` gives the value at the start of the game.
- Special defaults: `@bool`, `@var`, `@sound`, `@scene`, and for the Graphics blocks `@uiel`, `@uibtn`, `@uiimg`,
  `@uiscr`, `@image` (lists in `UIDD`, from the scene open in the editor); an array makes a dropdown.
- A loop must `yield` every pass or the game freezes.
- If a block refers to a variable, sound or scene, update the code that renames or deletes those:
  `renVar`, `delVar`, `delSnd`, `delScene`.

## Rules

- **Keep the style**: compact plain JS, `var` and arrow functions, the `h()` helper, no framework, no
  TypeScript, no build step beyond `build.py`. `engine.js` uses `function` style. Put new CSS next to related rules.
- **Blocks are never JavaScript.** Never add a "run JS" block, or any block that evaluates user text as code.
- **Old projects must always open.** Never rename or repurpose a block/reporter id or a saved field
  without a migration.
- **`prefers-reduced-motion` must keep working.** A media query in `styles.css` covers CSS motion (plus
  `data-motion` on `<html>` from Preferences); motion driven by JS must check `calmUI()`, as `addObjectUI` does.
- **The single-file build must keep working**: `build.py` -> `dist/blockvr-single.html`.
- **`saveFile()` must keep both paths**: `claude.use('downloads')` (including the retry as `.zip` when an
  extension is rejected) when hosted as a Claude artifact, and the plain `<a download>` fallback elsewhere.
  Send every download through it. On Windows, when the editor is a local file, the plain path starts in a sandboxed frame (`dlFrame`):
  otherwise the download can be marked `HostUrl=file:///`, Zone 4, and Explorer refuses to unzip it.
- No accounts, cloud storage, telemetry or public sharing.

## Things to watch for

- Editor shortcuts are on `window`, so Backspace deletes the selected object. They are ignored while a
  text field has focus, during Play, or while any `.ov` dialog is open, so give every new dialog that class.
- Shortcuts go to the stage or the editor depending on which the pointer last entered (`hover`).
- Shortcuts follow common editors: Ctrl (⌘ on Mac) + S/O/E/P/Z/Y/C/X/V/D, F2, arrows, `?`. Keep `SHORTS`
  (the help list) in step with the `keydown` handler. Undo/redo (`histCheck`, `histGo`) snapshots `P` as
  JSON after pointer, change and key events; any edit to `P` is picked up without extra calls, but code
  that changes `P` on a timer should call `histCheck()` itself. `load()` resets the history. The Sounds
  tab keeps its own audio undo, which takes Ctrl+Z first when a sound is open.
- Saving and exporting call `gcAssets()`, which drops models no object uses. Sounds and images are always kept.
- UI screens are drawn by `uiDraw` (engine.js) in the UI tab, its thumbnails, the stage (panels only, `panels()`)
  and the game, so they always match. Screens are drawn larger than their canvas size (`uiCanvas`: up to 4×, at most
  2048 px; the UI tab matches its on-screen pixels), so code that hit-tests or sizes screens must use `S.w`/`S.h`, never the canvas's.
  The editor's 3D views and the game render at up to 2× device pixels. The game copies the scene's screens on load, so blocks never change `P`.
  Buttons are hit by raycasting the mouse or a controller onto the screen's plane (`uiHit`).
  On the stage a panel can be dragged (`panelGrab`; Shift moves it up or down), and a click selects it. Panels are also
  listed after the objects in the Scene tab. The selected panel is `psel` (`pscr()` returns it, only while the Scene tab is
  open); `selo` clears it. With a panel selected, the gizmo moves it, turns it around y (`ry`) and scales its width (`pw`),
  `props()` shows its fields, and Delete removes it (`panelDel`).
- Panels have their own scripts: a screen may carry `stacks` and `loose` like an object (added when it is first selected).
  The Code tab edits `cobj()` (the selected panel, else `cur()`), so Code-tab code must use `cobj()`, never `cur()`.
  `eachObj` also visits screens that have `stacks`, so renames and deletes reach them. In `Game`, `loadScene` makes an
  object for each panel (`ob.pnl`, `ob.g` is the panel mesh, `ob.o` the screen copy); show/hide/delete set the screen's
  `vis`, because `drawUI` sets the mesh's visibility from it every frame. Panels never join the physics world, and a
  screen's scripts run only while it is a panel.
  Undo skips snapshots while a stage or Model-view drag is in progress (`VDRAG`, `busy()` in `View`).
- The UI tab's view can be zoomed and dragged (`UV`, `uvUp`, `uvZoom`, `uvWrap`; view state only, never saved). Set a screen's size with `uSize`, which refits the view; presets are in `USZ`.
- SVGs drawn in the SVG dialog keep their shapes as JSON in a `data-bvr` attribute, so they can be edited
  again; other SVGs can only be replaced. The dialog is laid out like TurboWarp's costume editor, with the same
  shortcuts (listed in `SHORTS`). Shapes may carry `rot`, `sx`/`sy` (flips), `g` (group id) and `sm` (smoothed brush
  path); an `erase` stroke masks everything drawn before it. Inside `svgEditUI`, `D` is the drawing, not degrees.
- Model tab: Points/Faces modes (`mmode`, `msel`, `fsel`), face tools (`extrudeF`, `flipF`, `subdivF`, `delF`, `mergeV`)
  and texture painting (`mtool` brush/fill, `PCV` 1024 px canvases, `ETX` editor textures, `PUN` stroke undo). A painted
  texture is a PNG image asset; `texOwn` copies it before painting if another object shares it. Every mesh helper that
  rebuilds faces must keep `f[4]` and call `slotFill`. Imported GLB textures come through `glbParse` (`uv`, `grp`, `imgs`).
- A model's separate parts are its shapes (`shOf`, `shList` in `editor.js`), listed left of the Model view: `m.sh` = `[{id, n}]` and `m.vg` (shape id per point) are
  stored only after a shape is added, renamed, copied or reordered; before that the list comes from which points faces join. New points get their shape
  from their neighbours (`shOf`), but code that removes points must go through `vkeep`, or `m.vg` gets out of step. The runtime ignores both fields.
- Collider view of the Model tab (`colv`, `colBar`, `colDraw`; view state only) outlines the collider and shows the pivot. The outline must match `PhysWorld`, so both use `colFit` and `MeshPhys`.
  `makeObj` applies `o.pv` by moving the geometry; `m.v` and imported files never change. Set it with `pvSet`, which also moves `o.p` so the object stays put in the scene. `gravC` finds the
  center of gravity. Replacing an object's whole model deletes `pv`. The head has no pivot, because its place is where the player starts.
- The `laser` block and `P.vr.laser` toggle the controller laser pointers (`laserUp` in `Game`); `lascol`/`laslen` change their look per hand (`LQ`). The length is only visual.
- Blocks that name an object (`dist2`, `prop`, `setto`, `vel`, `velof`, `setvelto`) use the `@obj`/`@obj2` dropdowns (`objDD`): `_self` (the object running
  the block), `head`, `lhand`, `rhand`, scene object ids and panel ids. `tgt()` in `Game` resolves them; `dupScene` remaps ids
  inside the copied scene's blocks. `touchobj` (`touchOb`, `boxOf`) compares world-space bounding boxes, so it works without
  physics; the head is a 25 cm box at the camera, hidden or deleted objects touch nothing. `@objt` lists scene objects first. Face buttons (`facebtn`, `faceBtn`) read the WebXR gamepad (xr-standard: 4/5 are A/B or X/Y, 3 the stick).
- Graphic effects (`fx`, `chfx`, `clrfx`; `fxOf`/`fxSet`/`fxUp` in `Game`) live on the game object (`ob.fx`), never in `P`.
  `fxUp` recolours vertex colours from a saved copy (`userData.c0`) and sets material opacity; the head has no effects.
- Clones (`cstart`, `clone`, `delclone`; `mkClone`/`rmClone` in `Game`) work as in Scratch. A clone is another entry in `OB` with `cln` and the same `o` as its
  original, so `O[id]` and `tgt()` always mean the original; only "touching" (`insts`) also counts clones. Lights, panels and engine objects cannot be cloned.
  Clones share geometry and material (`userData.shr`), so code that changes either must call `ownMesh(ob)` first, as `fxUp` does.
- 3D lighting (`P.lit.on`, Project settings, `litSec`) is off by default, and then the look must stay exactly the old fixed one
  (`litEnv`). While it is off lights cannot be added, duplicated or pasted (`addLight`, `clipPut`, the disabled cards), and
  placed ones stay but are dark. `makeLight`/`lightUp` (engine.js) build and update a light for the stage and the game; it
  shines along its own -z. `ltEd`/`ltWire` refresh the stage's bulb and guide lines. Code that uses `o.m` must allow for lights.
  Hiding a light sets its intensity to 0 (`ob.off`), because changing the number of lights rebuilds every shader.
  `litCap` lets only 4 lights per scene cast shadows, or shaders run out of texture slots. In `Game`, the `ltset`/`ltchg`/`ltcol`
  blocks change the copy `ob.lt`. Lights never join the physics world.
- The sun is one object for the whole project, `P.lit.o` (id `sun`, `sunO()` in the editor), listed first in every scene's Scene tab.
  `sunFix` makes it when lighting is first turned on (and upgrades early projects that kept sun fields in `P.lit`); turning lighting
  off only hides it. It cannot be deleted, copied or duplicated. Its rotation aims the light (`sunRot`/`sunAng` convert to height and
  direction), its place does not matter, and `sunAim` fades it out below the horizon. In `Game` it is in `EO`, so its scripts go on
  across scenes. It is not in `P.objects`: code that looks an object up by id must also check `sunO()`. `k: 'dir'` lights still work
  but can no longer be added.
- Add object (`addObjectUI(tab)`, tabs `obj`/`lt`/`imp`). The Import tab (`importUI`) parses the file with `modelRead`, shows it with
  the shared `PV` renderer (`pvSize` switches its size) and keeps it in `MODELS._imp`; the project changes only when Import is pressed.
  `parseModel` always scales a model so its longest side is 1 m.
- Colors: every `<input type=color>` opens our own picker (`colorUI` in `editor.js`), through one click listener, and still gets its usual `input`/`change` events.
  So use a plain color input for new color fields. Only the drawing dialog's Fill and Outline (`.csw` buttons) also allow opacity (`#rrggbbaa`), no color and
  gradients (`{g:'h'|'v'|'r', a, b}` in a shape's `f`/`s`, written by `svgGrad`). `CPK` closes the open picker; shortcuts are ignored while it is open.
- Sliders are styled in `styles.css` (not the vertical EQ ones). `rngFill` sets `--v`, the filled part of the track, on
  input and whenever a slider is added to the page, so code that sets a slider's value without an event should call it.
- Dropdowns are styled in `styles.css` too: a chevron drawn with gradients in `currentColor` (a rule that sets the
  `background` shorthand on a select wipes it, as `.blk select` shows). Where `appearance:base-select` is supported the
  open list (`::picker(select)`, `option`) is styled; other browsers show their own list.
- While a block is dragged, `ghost()` puts translucent copies (`_g`) into the target list and marks the
  block it attaches to `.snapto`. `unghost()` must run before the drop, and undo skips snapshots meanwhile.
- The model exporter (Model tab, Export…) writes the selected object's mesh, without its Scene-tab
  transform, as GLB, glTF, OBJ+MTL (zipped), STL (turned Z-up) or PLY. It lives in `editor.js`, not
  the runtime. glTF colours are written as linear sRGB, but `glbParse` reads them back with a 2.2 gamma,
  so a GLB re-imported into BlockVR can shift a colour by a few steps.
- Physics (`physOf`, `physUsed`, `PhysWorld` in `engine.js`) follows Unity's Rigidbody. When any object
  has a rigid body, `Game` builds a cannon.js world per scene: rigid bodies are dynamic, every other object
  with a collider is a kinematic body that follows its blocks, and the head and background never collide.
  Colliders are boxes or spheres fitted to the mesh's bounding box, or the mesh itself (`col: 'mesh'`, `MeshPhys`): its exact triangles, solid from the front
  only, or a convex hull (`cvx`, and always for bodies physics moves, as in Unity). `MeshPhys` replaces cannon's hull and trimesh contacts with its own; box and
  sphere pairs still use cannon's. Shapes are cached on the geometry (`_mb`). "touching" blocks for objects still compare bounding boxes. Every body turns around its object's pivot. A block that moves a rigid body
  teleports it. cannon has no per-axis locks, so Freeze position/rotation are applied after each step,
  and it multiplies the two materials' friction and bounciness, so the square roots are stored.
  It steps at 120 Hz with contact relaxation 6: at 60 Hz or the default relaxation, landing objects
  hop and "touching anything" flickers. Touching stays true for 6 steps after the last contact.
  The Physics blocks act only on the object's own dynamic rigid body; otherwise they do nothing.
- Preferences (`prefsUI`, `#bP`, Ctrl+,) are editor settings, not project data: `PREF` (defaults in `PREFD`) is
  stored in `localStorage` as `brs-prefs`, and `prefCls()` (run at startup, and by `prefApply()`) sets `data-theme`/`data-motion` and the `nopulse`/
  `noglow`/`icons` classes on `<html>`; `icons` folds `ib()` button labels until hover. `PREF.swave` picks the smooth waveform, and the grid on every `View`. Code reads `PREF.x` directly (ghost, bubble, keys1...).
  The leave warning compares `snapP()` with `SAVED`, set by `histReset()` (so by `load()`) and by a finished save.
- Settings pages (`configUI`, tabs `oset`/`sset`/`pset`) are built from `cfgSec` sections, `<details>` elements whose open state
  lives in `CFGO`. Object: physics, or the Model section for the head and hands (`engModelSec`, `engImport`: an engine part
  gets `imp` and keeps its built-in `m`; deleting `imp` brings it back; players never see the head model). Scene: name,
  starting scene, its own sky (`sceneSecs`, `skySec(S)`). Project: sky, world physics, VR. Add later settings as more sections.
- Skies: `skyOf(P, scene)` picks the scene's `bg` or the project's `sky`/`skyimg`. `skyTex` builds the panorama only after the
  image loads (three.js converts it to a cube map once). The game sets it in `loadScene` (`skyUp`), the stage in `edSky()`.
- Lists are reordered by dragging: wrap an entry in `dragIt(el, group, item, () => array, done)`. Objects, panels, scenes, UI screens, a screen's
  elements (`ulayers`, the row under the UI canvas; the order is the drawing order) and sounds use it; the sun and engine objects stay
  put. The array order changes on drop only, and the click that ends a drag is swallowed. Give new lists this too.
- Right-click menus: `ctxMenu(e, [[label, icon, action, disabled, danger], '-', ...])`, closed by `ctxClose()`. The shortcut
  handler ignores keys while a `.ctx` menu is open. Blocks, workspace, reporters, object and scene tiles, sounds, UI
  screens and UI elements have one; give new lists one too.
- Movement: "move" and "slide" in the same frame on one object add up to no more than the larger of the two (`stepMv`,
  frame counter `FRN`), so going diagonally is not faster. The stage fly does the same.
- 3D sounds: a sound asset may carry `d3 {on, o, far}` (`snd3UI` in `sounds.js`). `playSnd(id, ob)` then plays it through a panner at object `o`
  (`_self` = the object running the block), silent beyond `far` metres; `ears()` moves the listener and the panners every frame. If `o`
  is not in the running scene the sound plays flat. The Sounds tab always previews flat.
- Editing a sound replaces its bytes in `BIN` with WAV and sets `ext` to `wav`.
- Browsers limit WebGL contexts. Reuse a renderer (the Add object previews share one) instead of creating one per item.

## Check before finishing

Build, open the built file, and watch the console. Try what you changed, plus: drag a block, add an
object, switch scenes, Save then Open, load a tutorial, Play and Stop, and open an exported game.
