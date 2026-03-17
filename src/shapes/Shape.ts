import { Graphics } from 'pixi.js';

export const FILL_ALPHA   = 0.9;
export const STROKE_ALPHA = 0;
export const STROKE_WIDTH = 2;

/**
 * Abstract base class for all drawable game shapes.
 */
export abstract class Shape {
  protected readonly width: number;
  protected readonly height: number;
  protected readonly color: number;

  constructor(width: number, height: number, color: number) {
    this.width = width;
    this.height = height;
    this.color = color;
  }

  abstract area(): number;

  /**
   * Draw the shape onto the given PIXI Graphics object.
   */
  abstract draw(graphics: Graphics): void;


  protected regularPolygon(sides: number, radius: number): number[] {
    const points: number[] = [];
    for (let index = 0; index < sides; index++) {
      const angle = (Math.PI * 2 / sides) * index - Math.PI / 2;
      points.push(Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    return points;
  }

  /** Apply shared fill + stroke style. */
  protected applyStyle(graphics: Graphics): void {
    graphics.beginFill(this.color, FILL_ALPHA);
    graphics.lineStyle(STROKE_WIDTH, 0, STROKE_ALPHA);
  }
}

