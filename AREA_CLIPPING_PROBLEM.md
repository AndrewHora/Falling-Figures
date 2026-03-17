# Area Clipping Problem — Shapes Outside the Visible Field

## What is the bug?

`GameModel.getTotalArea()` sums `fig.shapeInstance.area()` for **every figure in the `figures` array**, including figures that have been spawned but have not yet entered the visible canvas (i.e. their `y` position is still negative — they are above the top border).

```
y = -size   ← spawned here, fully above the canvas
y = 0       ← top border of the canvas
y = height  ← bottom border
```

A figure is spawned at `y = -size` (its centre is one full radius above the top edge) and falls downward each tick. During the time it takes to cross from `y = -size` to `y = 0` the shape is **100 % invisible**, yet its full geometric area is already being added to the counter.

---

## What needs to be done

Instead of using the full pre-computed `shapeInstance.area()`, we need to compute the **visible (clipped) area** — the intersection of the shape's bounding region with the canvas rectangle `[0, width] × [0, height]`.

The clipped area contribution of a figure would be:

```
visibleFraction = clamp( (fig.y + fig.height/2) / fig.height, 0, 1 )
visibleArea     = fullArea * visibleFraction
```

This is a linear approximation: when the bottom edge of the shape just touches `y = 0`, the fraction is 0; when the shape is fully inside the field, the fraction is 1.

For a precise implementation each `Shape` subclass would need a method such as:

```typescript
visibleArea(clipY: number): number
```

…that computes the actual geometric intersection of the shape with the half-plane `y >= clipY`.

---

## Why it is complicated

### 1. Every shape has a different clipping formula

Clipping a rectangle against a horizontal line is trivial — it is just `width × max(0, bottom - clipY)`.  
Clipping a circle requires integrating a circular segment:

```
A_segment = r² × arccos((r - h) / r) - (r - h) × sqrt(2rh - h²)
```

where `h` is the visible height of the circle.  
Each shape (ellipse, triangle, pentagon, hexagon, irregular polygon, blob cluster) needs its **own closed-form or numerical integration formula**, and some (RandomShape, EllipseCloudShape) have no clean closed form at all because their geometry is randomised and irregular.

### 2. Blob shapes (RandomShape, EllipseCloudShape) are not analytically defined

`RandomShape` and `EllipseCloudShape` are composed of **multiple overlapping circles** at random positions. Their total visible area under a clip line requires:
- Computing the visible circular segment for each individual blob.
- Subtracting the overlapping areas between blobs that are themselves partially clipped — **inclusion-exclusion** over an arbitrary set of circles, which is O(2ⁿ) in the number of blobs.

There is no single formula; a practical solution would be **rasterisation sampling** (Monte Carlo integration) — pick N random points inside the bounding box and count how many fall inside a visible blob.

### 3. Performance budget

`getTotalArea()` is called **every frame** (60 fps). Any per-shape clipping calculation must be cheap. Numerical integration or Monte Carlo sampling per shape per frame would be a measurable performance cost, especially with 80–120 shapes on screen simultaneously.

---

## Practical recommendation

A good balance between correctness and performance is the **linear fraction approximation** described above — it is O(1) per shape, requires no changes to the `Shape` class hierarchy, and is accurate enough for a stats display:

```typescript
// In GameModel.getTotalArea()
public getTotalArea(): number {
  return this.figures.reduce((sum, fig) => {
    const visibleBottom = fig.y + fig.height / 2;          // bottom edge of bounding box
    const visibleTop    = fig.y - fig.height / 2;          // top edge of bounding box
    if (visibleBottom <= 0) return sum;                    // fully above canvas — skip
    const visibleFraction = Math.min(1, visibleBottom / fig.height);
    return sum + fig.shapeInstance.area() * visibleFraction;
  }, 0);
}
```

A fully precise per-shape `visibleArea(clipY)` method could be added later to each `Shape` subclass individually, starting with the simple ones (circle, rectangle) and falling back to the linear approximation for complex/blob shapes.

