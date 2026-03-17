import { Graphics } from 'pixi.js';
import { Shape } from './Shape';

/**
 * TriangleShape — equilateral triangle
 */
export class TriangleShape extends Shape {
  area(): number {
    return (Math.sqrt(3) / 4) * this.width * this.width;
  }

  draw(graphics: Graphics): void {
    const halfWidth = this.width / 2;
    const height = this.width * (Math.sqrt(3) / 2);
    const top = -height * (2 / 3);
    const bottom = height / 3;

    this.applyStyle(graphics);
    graphics.drawPolygon([0, top, halfWidth, bottom, -halfWidth, bottom]);
    graphics.endFill();
  }
}

