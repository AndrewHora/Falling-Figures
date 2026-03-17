# PIXI Graphics — How Drawing Works & How Centering Is Achieved

---

## 1. What Is a `Graphics` Object?

`Graphics` is a PIXI.js class that acts like a **blank sheet of paper with a pen**.  
You call methods on it to draw shapes — fill color, border, polygon points, etc.  
It does **not** draw to the screen by itself. It only holds **instructions** for what to draw.

```
Graphics = a piece of paper you draw on
           (the paper has its own zero point — its own (0, 0))
```

---

## 2. What Object Actually Puts It on Screen?

The chain looks like this:

```
Graphics (the paper you draw on)
    └── FigureView extends Graphics   ← FigureView IS the paper AND the positioned object
            └── added to PIXI Stage (the root scene)
                    └── PIXI Application renders the Stage to a <canvas>
```

In this project, `FigureView extends Graphics` — meaning **`FigureView` is both the paper AND the thing positioned on screen at once**. There is no separate Container — the Graphics object itself has `.x` and `.y`.

```typescript
// FigureView constructor:
data.shapeInstance.draw(this);        // draw on the paper (this = the Graphics/FigureView)
this.position.set(data.x, data.y);   // pin the paper's (0,0) to screen pixel (data.x, data.y)
```

---

## 3. The "Paper" Analogy — Step by Step with Real Code

### Step 1 — A fresh sheet of paper exists

When `new FigureView(data)` is created, a blank piece of paper appears.  
This paper has its own `(0, 0)` point — the **paper's zero dot**.

```
Paper's (0, 0) = the zero dot drawn on the paper itself.
At this moment the paper has NO position on screen yet.
(0, 0) is just a dot on the paper — it is NOT the center of anything yet.
```

---

### Step 2 — The shape is drawn onto the paper

```typescript
data.shapeInstance.draw(this);
```

For example, with `CircleShape` (size = 50):

```typescript
// Inside CircleShape.draw():
graphics.drawCircle(0, 0, 25);
//                  ↑  ↑
//             x=0, y=0 on the PAPER
//             This means: "draw the circle's center at the paper's zero dot"
```

After this step:
```
The paper now has a circle drawn on it.
The circle's CENTER is at the paper's (0, 0) dot.
(0, 0) is now the CENTER of the circle — on the paper.
But this paper is still floating in nowhere — no screen position yet.
```

---

### Step 3 — The paper is pinned to the screen

```typescript
this.position.set(data.x, data.y);
// Example: data.x = 400, data.y = 300
```

This line says:
> "Take the paper's `(0, 0)` dot and place it at screen pixel `(400, 300)`."

```
Paper's (0, 0) dot  ──────►  screen pixel (400, 300)

The circle's center was at the paper's (0, 0).
So the circle's center is now at screen pixel (400, 300).

(0, 0) on paper  =  center of circle on paper  =  screen pixel (400, 300)
```

Final result on screen:
```
circle center  = (400, 300)   ← where data.x, data.y pointed to
circle left    = (375, 300)   ← center - radius
circle right   = (425, 300)   ← center + radius
circle top     = (400, 275)   ← center - radius
circle bottom  = (400, 325)   ← center + radius
```

---

## 4. What Is `(0, 0)` at Each Moment?

| Moment | What is `(0, 0)`? | Is it the center? |
|---|---|---|
| Before `draw()` is called | Just the zero dot on a blank paper | No — nothing exists yet |
| After `draw(this)` | The center of the drawn shape (because we drew the circle AT `(0,0)`) | Yes — center of the shape on the paper |
| After `position.set(x, y)` | Paper's zero dot pinned to screen pixel `(x, y)` | Yes — center of the shape on screen |

> **Key rule:** `(0, 0)` becomes the center of the shape only because we deliberately drew the shape centered at `(0, 0)`. PIXI does not automatically center anything.

---

## 5. What Is `container.x = 400, container.y = 300`? Corner? Center?

**Neither automatically.**

`container.x / container.y` (or `this.position.set(x, y)` in `FigureView`) tells PIXI:
> "Pin the paper's `(0, 0)` dot to screen pixel `(x, y)`."

What that dot **means visually** depends entirely on how you drew the shape:

```
Drew circle at (0, 0)   → paper's (0,0) = circle center   → container.x/y = circle center ✅
Drew rect from (0, 0)   → paper's (0,0) = rect top-left   → container.x/y = top-left corner ❌
Drew rect from (-w/2,-h/2) → paper's (0,0) = rect center  → container.x/y = rect center ✅
```

In this project **every shape is drawn centered at `(0, 0)` of the paper**, so `container.x / container.y` is always the visual center of the shape.

---

## 6. Concrete Full Example with FigureView Code

Assume a circle figure is spawned with `data.x = 400`, `data.y = 300`, `size = 50` (radius = 25).

```typescript
// --- FigureView constructor ---

// Step 1: blank paper created (this = FigureView = Graphics)
// Paper's (0,0) = just the zero dot on the paper. Not the center of anything yet.

// Step 2: draw the circle onto the paper
data.shapeInstance.draw(this);
// CircleShape.draw() calls:  graphics.drawCircle(0, 0, 25)
// Now the circle's center sits at the paper's (0,0) dot.
// (0,0) = center of the circle ON THE PAPER. Still no screen position.

// Step 3: pin the paper to the screen
this.position.set(400, 300);
// Paper's (0,0) dot → screen pixel (400, 300)
// Circle center was at paper's (0,0) → circle center is now at screen (400, 300)

// Final state on screen:
// circle center  = (400, 300)  ← exactly data.x, data.y
// circle left    = (375, 300)
// circle right   = (425, 300)
// circle top     = (400, 275)
// circle bottom  = (400, 325)
```

---

## 7. What If the Circle Were Drawn at (10, 20) Instead?

```typescript
graphics.drawCircle(10, 20, 25);
// Circle center is at paper's (10, 20) — NOT at paper's (0,0)
```

Then with `this.position.set(400, 300)`:
```
Paper's (0,0) → screen (400, 300)
Circle center is at paper's (10, 20) → screen (400+10, 300+20) = (410, 320)

The figure's data.x=400, data.y=300 but the circle appears at (410, 320) — WRONG.
```

This is why all shapes in this project draw at `(0, 0)` — so the shape center always lands exactly at `data.x, data.y`.

---

## 8. Does `FigureView` Have a Width/Height?

`FigureView` (which is a `Graphics`) does **not** have a manually set width or height.  
Its size is automatically computed from what was drawn inside it (the bounding box of all drawn pixels).

```
Circle drawn at (0,0) with radius 25:
  bounding box: x from -25 to +25, y from -25 to +25
  figureView.width  → 50  (computed automatically)
  figureView.height → 50  (computed automatically)
```

You never set `figureView.width = 50` — PIXI figures it out from the drawn content.

---

## 9. Why Draw Everything Centered at `(0, 0)`?

### Reason 1 — Position logic is simple

`figure.x / figure.y` IS the visual center of the shape, so placing it is straightforward:

```typescript
figure.x = canvas.width / 2;  // horizontally centered on canvas — correct
figure.y = 0;                  // starts at top of canvas — correct
```

Without centering you'd need to offset everywhere:
```typescript
figure.x = canvas.width / 2 - figure.width / 2;  // messy, error-prone
```

### Reason 2 — Rotation works correctly

PIXI rotates a `Graphics` object around its `(0, 0)` point (the paper's zero dot).  
If the shape is centered at `(0, 0)`, it spins around its own center.  
If the shape is offset, it spins around the paper's corner — like a clock hand.

```
Shape centered at (0,0):    Shape offset from (0,0):
  ✅ spins in place            ❌ orbits around the corner
       [O]                            .
      / | \                          /|
                                   [O]|
```

### Reason 3 — Collision / area math is simple

`figure.x, figure.y` are the center, so distance between two figures is:
```typescript
const dx = figureA.x - figureB.x;
const dy = figureA.y - figureB.y;
// no need to add width/2 offsets
```

---

## 10. How Each PIXI Draw Method Handles `(x, y)`

Different PIXI draw methods define `x, y` differently — this is critical:

| Method | `x, y` meaning | How to center at paper's `(0,0)` |
|---|---|---|
| `drawCircle(x, y, r)` | **center** of circle | `drawCircle(0, 0, r)` |
| `drawEllipse(x, y, rx, ry)` | **center** of ellipse | `drawEllipse(0, 0, rx, ry)` |
| `drawRect(x, y, w, h)` | **top-left corner** | `drawRect(-w/2, -h/2, w, h)` |
| `drawRoundedRect(x, y, w, h, r)` | **top-left corner** | `drawRoundedRect(-w/2, -h/2, w, h, r)` |
| `drawPolygon([x1,y1, x2,y2, ...])` | **absolute points** | points must be symmetric around `(0,0)` |

---

## 11. Shape-by-Shape Audit — Is Each Shape Centered at `(0, 0)`?

### ✅ Circle
```typescript
graphics.drawCircle(0, 0, this.width / 2);
```
`drawCircle` x,y = **center of circle**.  
Drawn at `(0, 0)` → circle center is at paper's `(0, 0)` → **centered** ✅

---

### ✅ Ellipse
```typescript
graphics.drawEllipse(0, 0, this.width / 2, this.height / 2);
```
`drawEllipse` x,y = **center of ellipse**.  
Drawn at `(0, 0)` → ellipse center is at paper's `(0, 0)` → **centered** ✅

---

### ✅ Rectangle
```typescript
graphics.drawRoundedRect(-this.width / 2, -this.height / 2, this.width, this.height, 2);
```
`drawRoundedRect` x,y = **top-left corner**.  
By passing `-width/2, -height/2` the top-left is shifted left and up, so the center lands at `(0, 0)` → **centered** ✅

Proof for width=100, height=60:
```
top-left     = (-50, -30)
bottom-right = (-50+100, -30+60) = (50, 30)
center       = (0, 0) ✅
```

---

### ✅ Triangle
```typescript
const halfWidth = this.width / 2;
const height    = this.width * (Math.sqrt(3) / 2);
const top       = -height * (2 / 3);   // apex: 2/3 of height above (0,0)
const bottom    =  height / 3;         // base: 1/3 of height below (0,0)

graphics.drawPolygon([0, top, halfWidth, bottom, -halfWidth, bottom]);
```

An equilateral triangle's centroid (geometric center) divides the height as 2/3 above, 1/3 below.  
Vertices:
```
A = (0,          top)    ← apex, above paper's (0,0)
B = (+halfWidth, bottom) ← bottom-right
C = (-halfWidth, bottom) ← bottom-left

Centroid = ( (0 + halfWidth - halfWidth)/3 , (top + 2*bottom)/3 )
         = ( 0 , (top + 2*bottom)/3 )
         = ( 0 , (-2h/3 + 2*(h/3))/3 )
         = ( 0 , 0 ) ✅
```
→ Triangle centroid is at paper's `(0, 0)` → **centered** ✅

---

### ✅ Pentagon & Hexagon
```typescript
const angle = (Math.PI * 2 / sides) * index - Math.PI / 2;
points.push(Math.cos(angle) * radius, Math.sin(angle) * radius);
```
All vertices computed using `cos/sin` from `(0, 0)` at equal angular spacing.  
A regular polygon computed this way is always centered at `(0, 0)` → **centered** ✅

---

### ✅ EllipseCloud
```typescript
blobs.push({
  x: Math.cos(angle) * radiusX * distance,  // offset from paper's (0,0)
  y: Math.sin(angle) * radiusY * distance,
  r: ...,
});
blobs.push({ x: 0, y: 0, r: ... });  // center blob explicitly at paper's (0,0)
```
All blobs are positioned relative to `(0, 0)` using cos/sin, spread around the paper's zero dot.  
The center blob explicitly sits at `(0, 0)`.  
The whole cloud is balanced around paper's `(0, 0)` → **centered** ✅
