# BlockVR Studio

A browser-based, Scratch-3.0-style block editor for making WebXR VR games. It is modelled on
**TurboWarp, not Scratch**: no accounts, no cloud, no public sharing. Users build games locally and
export them as a `.bvr` project or a standalone `.html` game. Desktop apps are planned, not built.

Plain JavaScript, no framework, no bundler, no npm. Libraries come from cdnjs: three.js r128 and
JSZip 3.10.1 at startup, lamejs 1.2.1 only when exporting MP3. So the editor needs internet, and so
do exported games (they load three.js from the CDN).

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
| `index.html` | Page shell. Header: `#nm` name, `#bT` Tutorial, `#bN` New, `#bS` Save, `#bO` Open, `#bJ` Project JSON, `#bE` Export. `#tb` editor tabs, `#pane` editor, `#stage` 3D stage, `#sp` panel under the stage, `#fl`/`#st`/`#fs` play/stop/full screen, `#toast`, `#snap` (block drop marker) |
| `styles.css` | Theme variables (`--mb`, `--ac`, `--pn`, ...; light and dark), layout, the motion section, sound-editor styles |
| `engine.js` | The runtime `Game(P, el, assets)`, model parsers (`objParse`, `glbParse`, `parseModel`), mesh helpers (`geoOf`, `impGeo`, `makeObj`, `place`, `setupScene`), `b64buf`. Copied into every exported game |
| `editor.js` | Everything else in the editor: presets, migrations, `View()` (3D view with gizmo), stage, Engine/Project/Scene panel, block tables and dragging, Model tab, model exporter (`modelExportUI`), HUD tab, shortcuts, Add object dialog, assets, save/open, play, export, `load()` |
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
- `tab`: editor tab, `'code'|'model'|'hud'|'sounds'`. `btab`: lower panel tab, `'engine'|'project'|'scene'`.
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

## Project format (ver 5)

    { ver: 5, name, sky,                      // sky: background colour
      assets: [{id, kind: 'sound'|'model', name, ext}],
      vars:   ['score', ...],                 // names only; every variable starts at 0
      hud:    [{id, k: 'rect'|'circle'|'text', x, y, w, h, z, c, o, t}],  // 512x256 canvas
      engine: {head, lhand, rhand, bg},       // fixed ids; bg has no p/r/s/m
      scenes: [{id, name, objects: [object]}],
      start, cur }                            // scene ids: game start, open in the editor

- Object: `{id, name, p, r, s, m, stacks, loose?}`. `p` position, `r` rotation in degrees, `s` scale;
  `m = {v: [[x,y,z]], f: [[a,b,c,'#colour']]}`. Imported models have `imp: <asset id>` instead of `m`.
- Stack: `{x, y, b: [block]}`. Block: `{t, a: [args], k?, k2?}`, where `k` is the body and `k2` the else branch.
- Reporter (sits in an arg): `{r, a}`, e.g. `{r:'var', a:['score']}`. An empty boolean slot is `null`.
  `loose` holds reporters lying on the workspace: `{x, y, r: reporter}`.
- HUD text: `z` is font size, `o` opacity, and `{name}` shows a variable.
- Typed-in args become strings, so the runtime must coerce numbers (`n(i)` in `run`).

A `.bvr` file is a zip: `project.json` (which is `P`) plus `assets/<id>.<ext>`. `openFile` also accepts
`.zip` and bare JSON.

### Migrations

`load(p, bin)` is the single way in for opened files, pasted JSON, New and tutorials. It upgrades in place:

1. Oldest format, inline in `load`: `scripts` -> `stacks`
2. `migrate` -> ver 3: collects `vars`, drops `color` blocks, converts `size` to percent
3. `migrate4` -> ver 4: wraps `objects` in `scenes`, adds `engine`
4. `migrate5` -> ver 5: boolean slots; old hats (`click`, `near`, `key`, `ctl`) become `whenb`

Steps 1-3 run only when the project has `objects` and no `scenes`; `migrate5` always runs. `load` then
validates and throws on a bad project before replacing `P`.

The default project `dp()` starts from a ver 3 literal (`dp0`) and runs through `migrate4`/`migrate5`.
To change the format: add `migrate6` guarded by `if(p.ver>=6)return`, call it in **both `load()` and
`dp()`**, and update the literal `ver:5` in `blank()` and in `tproj()` (`tutorials.js`). Never edit an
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
- Always test an actual exported file after touching `engine.js`.

### Adding a block

- Command or hat: add to `BL` (`[label with {} slots, defaults, isHat, hasBody, hasElse]`) and `CATS`
  in `editor.js`, and a `case` in `run()` in `engine.js`. A new hat also goes in `HATS`, and something must spawn it.
- Reporter: add to `RP` (`[label, defaults, isBoolean]`), the fourth item of its `CATS` row, and the
  `rcol` colour list. A pure calculation goes in `opVal()` (top level in `engine.js`, shared by the game
  and the editor); one that reads game state goes in `val()` inside `Game`, plus a stand-in case in
  `peekVal()` in `editor.js`. Clicking a reporter shows its value in a bubble: during Play the game
  answers through `game.peek()`, otherwise `peekVal()` gives the value at the start of the game.
- Special defaults: `@bool`, `@var`, `@sound`, `@scene`; an array makes a dropdown.
- A loop must `yield` every pass or the game freezes.
- If a block refers to a variable, sound or scene, update the code that renames or deletes those:
  `renVar`, `delVar`, `delSnd`, `delScene`.

## Rules

- **Keep the style**: compact plain JS, `var` and arrow functions, the `h()` helper, no framework, no
  TypeScript, no build step beyond `build.py`. `engine.js` uses `function` style. Put new CSS next to related rules.
- **Blocks are never JavaScript.** Never add a "run JS" block, or any block that evaluates user text as code.
- **Old projects must always open.** Never rename or repurpose a block/reporter id or a saved field
  without a migration.
- **`prefers-reduced-motion` must keep working.** A media query in `styles.css` covers CSS motion; motion
  driven by JS must check `matchMedia` itself, as `addObjectUI` does.
- **The single-file build must keep working**: `build.py` -> `dist/blockvr-single.html`.
- **`saveFile()` must keep both paths**: `claude.use('downloads')` (including the retry as `.zip` when an
  extension is rejected) when hosted as a Claude artifact, and the plain `<a download>` fallback elsewhere.
  Send every download through it.
- No accounts, cloud storage, telemetry or public sharing.

## Things to watch for

- Editor shortcuts are on `window`, so Backspace deletes the selected object. They are ignored while a
  text field has focus, during Play, or while any `.ov` dialog is open, so give every new dialog that class.
- Shortcuts go to the stage or the editor depending on which the pointer last entered (`hover`).
- Saving and exporting call `gcAssets()`, which drops models no object uses. Sounds are always kept.
- The model exporter (Model tab, Export…) writes the selected object's mesh, without its Scene-tab
  transform, as GLB, glTF, OBJ+MTL (zipped), STL (turned Z-up) or PLY. It lives in `editor.js`, not
  the runtime. glTF colours are written as linear sRGB, but `glbParse` reads them back with a 2.2 gamma,
  so a GLB re-imported into BlockVR can shift a colour by a few steps.
- Editing a sound replaces its bytes in `BIN` with WAV and sets `ext` to `wav`.
- Browsers limit WebGL contexts. Reuse a renderer (the Add object previews share one) instead of creating one per item.

## Check before finishing

Build, open the built file, and watch the console. Try what you changed, plus: drag a block, add an
object, switch scenes, Save then Open, load a tutorial, Play and Stop, and open an exported game.
