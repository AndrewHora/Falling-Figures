# Implementation Plan — PIXI Shapes (Digicode Test Task)

## What the task requires (PDF summary)

| Requirement | Status |
|---|---|
| Rectangular play area (canvas) | ✅ exists |
| Random shapes fall top → bottom | ✅ exists |
| Gravity value controls fall speed | ⚠️ speed exists, but no named "gravity" exposed to UI |
| Click **empty area** → spawn shape at cursor | ❌ missing |
| Click **shape** → remove it | ✅ exists |
| Shape types: 3 / 4 / 5 / 6 sides, circle, ellipse, random | ⚠️ current types: circle, rect, triangle, star — need ellipse, pentagon, hexagon, "random" meta-type |
| Top-left HTML: shape **count** field | ❌ missing |
| Top-left HTML: shape **surface area** (px²) field | ❌ missing |
| Bottom HTML controls: **-/+ shapes per second** | ❌ missing |
| Bottom HTML controls: **-/+ gravity value** | ❌ missing |
| OOP + MVC structure | ✅ skeleton exists |
| TypeScript | ✅ |
| Public git repo | ⚠️ not in scope here |
| Readme with build manual + screenshots | ⚠️ manual exists, screenshots missing |

---

## Architecture (keeping MVC simple)

```
src/
├── index.html          ← HTML shell + HTML UI controls (count, area, buttons)
├── index.ts            ← bootstrap: new GameController(container)
├── models/
│   ├── FigureModel.ts  ← FigureData interface, FigureShape union type
│   └── GameModel.ts    ← state: figures[], gravity, spawnRate, area calc
├── views/
│   ├── FigureView.ts   ← PIXI.Graphics for one figure (all 7 shape types)
│   └── GameView.ts     ← PIXI.Application + canvas; methods to add/remove/update figures
└── controllers/
    └── GameController.ts ← ticker loop, click handlers, bridges HTML UI ↔ Model ↔ View
```

**Rule:** Models own data & logic, Views own pixels & HTML strings, Controller owns event wiring.

---

## Step-by-step plan

### Step 1 — Extend `FigureModel.ts`
- Change `FigureShape` union to:
  `'triangle' | 'rectangle' | 'pentagon' | 'hexagon' | 'circle' | 'ellipse' | 'random'`
- Add `area` computed field (optional) or compute it in model at spawn.
- For `'random'` shape: model resolves it to one of the concrete shapes before storing.

### Step 2 — Refactor `GameModel.ts`
- Rename `spawnInterval` → keep it, but expose `shapesPerSecond` (= 1000 / spawnInterval).
- Rename `minSpeed/maxSpeed` → derive from a single **`gravity`** scalar (gravity × size factor = speed).
- Add helpers:
  - `getTotalArea(): number` — sum of each figure's geometric area in px².
  - `setGravity(g: number): void`
  - `setShapesPerSecond(n: number): void`
  - `spawnAt(x, y): FigureData` — spawn a figure at an explicit position (for canvas click).
- Keep `reset()`, `updateFigures(delta)`, `removeFigureById(id)`.

### Step 3 — Extend `FigureView.ts`
Add drawing for missing shapes:
- **pentagon** — `drawPolygon` with 5 vertices (regular).
- **hexagon** — `drawPolygon` with 6 vertices (regular).
- **ellipse** — `drawEllipse(0, 0, width, height * 0.6)` (different W/H).
- Keep circle, rectangle, triangle, star.

### Step 4 — Refactor `GameView.ts`
- **Remove** the PIXI score/status text overlay (replaced by HTML elements).
- Expose:
  - `onCanvasClick(cb: (x,y)=>void)` — wire `pointerdown` on the background/stage for empty-area clicks.
  - `addFigure`, `removeFigure`, `updateFigures` — keep as-is.
  - `destroy()` — cleanup.
- The PIXI canvas sits **inside** a wrapper `<div>` next to HTML UI elements (not on top of them).

### Step 5 — Build `index.html` + `src/styles.css`
Full layout with pure HTML. Styles go in a **separate `src/styles.css`** file (imported in `index.ts`), keeping `index.html` clean — only a tiny `<meta>` block stays inline:

```html
<body>
  <div id="stats">                        <!-- top-left, HTML -->
    <span>Shapes: <b id="count">0</b></span>
    <span>Area: <b id="area">0</b> px²</span>
  </div>

  <div id="canvas-wrapper"></div>         <!-- PIXI canvas injected here -->

  <div id="controls">                     <!-- bottom, HTML -->
    <label>Shapes/sec:
      <button id="sps-minus">−</button>
      <span id="sps-val">1</span>
      <button id="sps-plus">+</button>
    </label>
    <label>Gravity:
      <button id="grav-minus">−</button>
      <span id="grav-val">1.0</span>
      <button id="grav-plus">+</button>
    </label>
  </div>
</body>
```

### Step 6 — Refactor `GameController.ts`
- Constructor reads DOM elements by id and stores refs.
- `start()`: attach ticker, wire HTML button events, wire canvas-click.
- `onTick(delta)`:
  1. `model.updateFigures(delta)` → remove fallen figures from view.
  2. Spawn timer → `model.spawnFigure()` → `view.addFigure(...)`.
  3. Update HTML: `countEl.textContent`, `areaEl.textContent`.
- `onCanvasClick(x, y)` → check if click hit a figure (model lookup) → if not, `model.spawnAt(x, y)` → `view.addFigure(...)`.
- `onFigureClicked(id)` → `model.removeFigureById(id)` → `view.removeFigure(id)`.
- Button handlers: `±` for shapesPerSecond and gravity, update DOM spans.
- Remove keyboard score/status logic (Space/R optional, keep or drop).

### Step 7 — `index.ts`
```ts
import { GameController } from './controllers/GameController';
const wrapper = document.getElementById('canvas-wrapper')!;
const ctrl = new GameController(wrapper);
ctrl.start();
```

### Step 8 — `webpack.config.js` / `tsconfig.json`
No changes needed — existing config compiles everything in `src/`.

---

## Area calculation per shape (for `getTotalArea`)

| Shape | Formula |
|---|---|
| Circle | π × r² |
| Ellipse | π × a × b |
| Rectangle | w × h |
| Triangle (equilateral, side=s) | (√3/4) × s² |
| Pentagon (side≈s) | (s²/4) × √(25+10√5) |
| Hexagon (side=r) | (3√3/2) × r² |
| Star | approximate as pentagon inner area |

For simplicity all sizes are stored as `width` on the model; `height` is only different for ellipse.

---

## Click-on-figure destroy logic

When the user clicks **directly on a shape** (not empty canvas):

1. **`FigureView`** has `eventMode = 'static'` and emits a `'pointerdown'` event.
2. The event **stops propagation** (`event.stopPropagation()`) so the canvas background click handler does NOT fire as well.
3. **`GameView`** wires `view.on('pointerdown', (e) => { e.stopPropagation(); onClick(data.id); })` when adding a figure.
4. **`GameController.onFigureClicked(id)`**:
   - calls `model.removeFigureById(id)` → removes from `figures[]` array
   - calls `view.removeFigure(id)` → destroys the PIXI Graphics object and removes from container
5. Stats (count + area) are updated in the next tick automatically.

Canvas background click (empty area) handler fires only when no shape was hit, because shape events stop propagation.

---

| `src/controllers/GameController.ts` | Wire HTML controls, canvas click, gravity/sps logic |
- No score system (task doesn't mention it).
- **Pause/restart [Space]/[R] key bindings** — added as a **bonus** (pauses the ticker, overlay text shows "Paused").

- No external CSS framework — styles live in `src/styles.css` (one separate file, imported in `index.ts`).
