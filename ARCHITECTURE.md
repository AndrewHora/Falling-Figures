# FallingFigures — Architecture & Patterns Overview

## Project Summary

A browser game built with **TypeScript + PixiJS** where coloured geometric shapes fall from the top of the screen. The player can click shapes to remove them, spawn shapes by clicking empty canvas, and tune *shapes/sec* and *gravity* in real time.

---

## Architecture — MVC

```
┌─────────────────────────────────────────────────────────┐
│                     index.ts (entry)                    │
└──────────────────────┬──────────────────────────────────┘
                       │ creates
          ┌────────────▼────────────┐
          │    GameController       │  controllers/GameController.ts
          │  (orchestrates M + V)   │
          └──────┬──────────┬───────┘
         reads/  │          │  calls
         mutates │          │  render
                 ▼          ▼
        ┌────────────┐  ┌──────────────┐
        │ GameModel  │  │   GameView   │  views/GameView.ts
        │  (state)   │  │  (PixiJS UI) │
        └────────────┘  └──────┬───────┘
                               │ creates
                        ┌──────▼───────┐
                        │  FigureView  │  views/FigureView.ts
                        │ (one sprite) │
                        └──────┬───────┘
                               │ delegates drawing to
                        ┌──────▼───────┐
                        │ Shape (OOP)  │  shapes/*
                        └──────────────┘
```

| Layer | File(s) | Role |
|---|---|---|
| **Model** | `models/GameModel.ts`, `models/FigureModel.ts` | Game state, physics update, spawn logic |
| **View** | `views/GameView.ts`, `views/FigureView.ts` | PixiJS rendering, HTML stats/controls |
| **Controller** | `controllers/GameController.ts` | Tick loop, input, wires M ↔ V |
| **Shapes** | `shapes/*` | OOP shape hierarchy + factory |

---

## OOP Principles

### 1. Abstraction
**File:** `shapes/Shape.ts`

`Shape` is an **abstract class** that defines the contract (`area()`, `draw()`) without implementing shape-specific details. Consumers never need to know which concrete subclass they hold.

```
Shape (abstract)
 ├── CircleShape
 ├── EllipseShape
 ├── RectangleShape
 ├── TriangleShape
 ├── PentagonShape
 ├── HexagonShape
 ├── RandomShape      ← random irregular polygon (5–10 vertices, Shoelace area)
 └── CloudShape       ← cloud blob: 4–8 overlapping circles in an ellipse layout
```

### 2. Encapsulation
**Files:** `models/GameModel.ts`, `shapes/Shape.ts`

- `GameModel` keeps `figures`, `config`, `idCounter`, `status` **private**. Outside code only accesses state through public methods.
- `Shape` keeps `width`, `height`, `color` **protected** — accessible to subclasses but not to external callers.
- Helper methods (`regularPolygon`, `applyStyle`) are `protected`, shared across the hierarchy without leaking to consumers.

### 3. Inheritance
**Files:** `shapes/*.ts`, `views/FigureView.ts`

- Every concrete shape **extends** `Shape`, reusing `regularPolygon()` and `applyStyle()` without duplication.
- `FigureView` **extends** `Graphics` (PixiJS) — it *is-a* display object and gets the full PixiJS node API for free.

### 4. Polymorphism
**Files:** `shapes/ShapeFactory.ts`, `views/FigureView.ts`, `models/FigureModel.ts`

- `ShapeFactory.create()` returns `Shape`. All call sites use `shape.area()` or `shape.draw(g)` with no knowledge of which subclass it is.
- `FigureView.redraw()` calls `ShapeFactory.create(...).draw(this)` — **zero switch statements** in the view layer; adding a 7th shape type requires zero edits to `FigureView`.

---

## SOLID Principles

### S — Single Responsibility Principle
| Class | Single Responsibility |
|---|---|
| `CircleShape` | Circle geometry & rendering only |
| `GameModel` | Game state & physics update only |
| `GameView` | PixiJS scene management only |
| `GameController` | Input handling & game loop only |
| `ShapeFactory` | Shape object construction only |
| `FigureData` | Pure data carrier (DTO), no logic |

### O — Open/Closed Principle
**To add a new shape (e.g. `StarShape`):**
1. Create `shapes/StarShape.ts` ← new file only
2. Add one `case` to `ShapeFactory.create()` ← one line
3. Add `'star'` to `FigureShape` union ← one line

`FigureView`, `GameModel`, `GameView`, `GameController` — **untouched**.

### L — Liskov Substitution Principle
Every `Shape` subclass honours the full abstract contract. `ShapeFactory.create()` returns `Shape`, and any consumer can call `.area()` or `.draw()` on it without caring about the runtime type. Swapping one subclass for another never breaks behaviour.

### I — Interface Segregation Principle
- `FigureData` is a lean interface (data only). Views never receive a `GameModel` instance — they only get the DTO slices they need.
- `GameView` exposes only what the controller needs: `addFigure`, `removeFigure`, `updateFigures`, `clearAllFigures`, `onCanvasClick`, `getApp`.

### D — Dependency Inversion Principle
- `FigureView` depends on the **abstract** `Shape`, not on `CircleShape` etc.
- `GameModel` depends on `ShapeFactory` (the factory abstraction), not on concrete shape classes.
- `GameController` depends on `GameModel` and `GameView` interfaces, not on PixiJS internals.

---

## DRY — Don't Repeat Yourself

| Duplication eliminated | Where |
|---|---|
| Area formula per shape | Each `Shape` subclass owns exactly one formula |
| Draw commands per shape | Each `Shape` subclass owns exactly one `draw()` |
| Regular polygon vertex generation | `Shape.regularPolygon()` — shared by Pentagon & Hexagon |
| Fill + stroke style application | `Shape.applyStyle()` — called by every subclass |
| Shape type list | `ShapeFactory.TYPES[]` — single source of truth, used for both spawning and factory dispatch |

---

## Design Patterns

### Factory Method
**File:** `shapes/ShapeFactory.ts`

`ShapeFactory.create(type, w, h, color)` centralises object construction. Consumers request a shape by *name* and receive a fully constructed `Shape` instance — decoupled from the `new` operator and concrete class names.

### Value Object / DTO
**File:** `models/FigureModel.ts` — `FigureData`

`FigureData` is an immutable-by-convention value object that flows from `GameModel` → `GameController` → `GameView`. It carries data across MVC layer boundaries without coupling layers to each other.

### Observer (lightweight)
**File:** `controllers/GameController.ts`

PixiJS `Ticker` acts as the observable game clock. `GameController.onTick` is the observer, fired every frame. UI button events (`click`) and keyboard events (`keydown`) are also observer registrations.

### Façade
**File:** `views/GameView.ts`

`GameView` wraps the complexity of the PixiJS `Application`, `Container` hierarchy, and event plumbing behind a small, clean API. The controller never touches `app.stage`, `app.ticker`, or `PIXI.Container` directly.

---

## File Map

```
src/
├── index.ts                   Entry point — imports CSS, boots GameController
├── index.html                 HTML shell — stats bar, canvas wrapper, controls
├── styles.css                 All layout & UI styling
│
├── models/
│   ├── FigureModel.ts         FigureData DTO + computeArea() helper
│   └── GameModel.ts           Game state, spawn logic, physics tick
│
├── views/
│   ├── GameView.ts            PixiJS scene, background, figure management
│   └── FigureView.ts         Single figure sprite — delegates draw to Shape
│
├── controllers/
│   └── GameController.ts      Game loop, input, HTML control bindings
│
└── shapes/
    ├── Shape.ts               Abstract base — area() + draw() contract
    ├── CircleShape.ts         Circle geometry & rendering
    ├── EllipseShape.ts        Ellipse geometry & rendering
    ├── RectangleShape.ts      Rectangle geometry & rendering
    ├── TriangleShape.ts       Triangle geometry & rendering
    ├── PentagonShape.ts       Pentagon geometry & rendering
    ├── HexagonShape.ts        Hexagon geometry & rendering
    ├── RandomShape.ts         Irregular random polygon (5–10 vertices, Shoelace area)
    ├── CloudShape.ts          Cloud blob: 4–8 overlapping circles, ellipse-bounded
    ├── ShapeFactory.ts        Factory — constructs Shape by type name
    └── index.ts               Barrel export
```

---

## How to extend

**Add a new shape in 3 steps — no existing file needs logic changes:**

```typescript
// 1. shapes/StarShape.ts
export class StarShape extends Shape {
  area() { /* formula */ }
  draw(g: Graphics) { /* draw commands */ }
}

// 2. shapes/ShapeFactory.ts  — add one case
case 'star': return new StarShape(width, height, color);

// 3. models/FigureModel.ts  — extend the union
export type FigureShape = ... | 'star';
```

