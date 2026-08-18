# js13k 2026 — Unicorn Noir

**Unicorn Noir** is a detective game across 7 locations. A unicorn questions
witnesses and works out from their statements who stole a color; every solved
case brings one color of the rainbow back to the world. Unity-style canvas
engine (GameObject + script components), camera, sprites, minimal physics; the
build is packed into a single HTML file under the 13,312-byte limit.

## Commands

```bash
npm i
npm run dev        # webpack-dev-server on :1313, hot reload
npm run build      # dist/index.html + dist/game.zip (+ size report)
npm run build:raw  # same, but without roadroller (handy for debugging the prod build)
npm test           # runs the engine and levels in a mock DOM, no browser
PROPS=1 npm run build   # + property mangling (~4% extra, test the game afterwards!)
```

Current size: **12,696 B of 13,312 B** — about 616 B to spare. The budget is
nearly spent: any new content has to be paid for by cutting something else.
`PROPS=1` frees up another ~200 B if needed.

## How it is packed

1. `webpack` → a single IIFE bundle `dist/b.js`, terser with `passes:5`, `unsafe`, `toplevel`.
2. `roadroller` compresses the JS into a self-extracting `<script>` (38.2 KiB → 15.7 KiB).
3. `scripts/pack.js` inlines the minified CSS and the script into a minimal HTML with no extra tags.
4. `zip -9`, then `advzip -z -4` or `ect -9 -zip` if installed
   (`brew install advancecomp` gains another 2–5%).

## Structure

| File | What it is |
|---|---|
| [src/index.js](src/index.js) | entry point: create the scene and start the engine |
| [src/engine/core.js](src/engine/core.js) | `GameObject`, `Scene`, `Engine` (fixed 1/60 step loop) |
| [src/engine/component.js](src/engine/component.js) | `Component` — the MonoBehaviour equivalent |
| [src/engine/physics.js](src/engine/physics.js) | `Body` (rigidbody + AABB collider), `Physics` |
| [src/engine/camera.js](src/engine/camera.js) | follow, zoom, level bounds |
| [src/engine/input.js](src/engine/input.js) | keyboard: `down/press`, `axisX()`, `axisY()` |
| [src/game/state.js](src/game/state.js) | counter of recovered colors + the game's single palette |
| [src/game/scenes.js](src/game/scenes.js) | all 7 locations: decor, dialog trees, `LevelScene` |
| [src/game/dialog.js](src/game/dialog.js) | interrogation window, reply choice, accusation |
| [src/game/topdown.js](src/game/topdown.js) | unicorn controls (top-down view) |
| [test/smoke.js](test/smoke.js) | checks on the case data and on rendering every level |
| [test/shot.js](test/shot.js) | dev harness: renders a single level by `#N` for screenshots |

## The API in 30 seconds

```js
const scene = new Scene();

const go = scene.add(new GameObject(16, 16));
go.add(new Body(6, 6, { ox: -3, oy: -3 }));    // 6x6 collider, offset to the center

class MyScript extends Component {
  start() { this.b = this.go.get(Body); }      // get() = GetComponent
  update(dt) { this.b.vx = Input.axisX() * 90; }
  draw(ctx) { ctx.fillRect(-3, -3, 6, 6); }    // already in object coordinates
}
go.add(new MyScript());

scene.camera.follow(go, 10);
scene.camera.limit = { x: 0, y: 0, w: 240, h: 150 };
new Engine(scene, 'c').run();
```

Draw order follows `go.layer` (lower = drawn below). A component draws in the
already-translated coordinate system of its own object.

### Body

`kind`: `'dyn'` — moves with velocity `vx/vy`, `'solid'` — an immovable obstacle.
Movement is resolved per axis (X first, then Y), so nothing gets stuck in corners.
There is no gravity: the game is top-down.

## Locations, colors, palette

Every level is drawn in gray plus the colors the unicorn has already brought
back: level 1 has no color at all, level 2 has red, level 3 adds orange, and so
on up to 7. There is one palette for the whole game —
[src/game/state.js](src/game/state.js): indices 0–9 are grays from dark to
light, 10–16 are the seven rainbow colors. Decor refers to it by number
(`F(5, x, y, w, h)`) instead of a hex string — that is both more compact and
keeps the tones consistent.

| # | Location | Color in the scene | Thief |
|---|---|---|---|
| 1 | BAR | — | Jazz |
| 2 | MOTEL | red | Hank |
| 3 | GAS STATION | orange | Rusty |
| 4 | BRIDGE | yellow | Hugo Crane |
| 5 | DINER | green | Peg Flynn |
| 6 | FOREST | blue | Gus Thorn |
| 7 | POLICE | indigo | Chief Ward |

## How an interrogation works

Each location has five witnesses and one repeating pattern:

- the **thief** denies what the others saw and shifts the blame onto someone else;
- the **scapegoat** — the person the thief accuses;
- the **mistaken witness** honestly points at the scapegoat, but explains
  themselves why their statement is unreliable (fog, rain, a dark corridor, no glasses);
- the **witness who clears them** — has a firm observation that rules the scapegoat out;
- the **physical evidence** — destroys the thief's alibi (no fresh marks on the
  fences, no berry delivery for three weeks, only rangers have the hatch key).

So the accusation is always derived from contradictions rather than guessed.
`npm test` checks this mechanically: one thief per level, every transition in a
dialog tree leads to an existing node, every node is reachable, and no line
mentions a witness who is not present at that location.

The dialog text is written at a B1–B2 English level, so the case can be solved
by players who are not native speakers.

## Where to save more bytes

- The most expensive part right now is the interrogation text (~13,200 characters).
  Shortening lines pays off more than any code optimization.
- `PROPS=1` — property mangling, another ~200 B (terser reserves DOM names
  itself; the only risk is string access such as `obj['x']`).
- Decor refers to the palette by index, not by a hex string — stick to that:
  `F(5, x, y, w, h)` instead of `F('#383838', ...)`.
- Sound — generate it procedurally, do not ship samples.
- Do not add runtime dependencies: everything in `devDependencies` stays out of the zip.
