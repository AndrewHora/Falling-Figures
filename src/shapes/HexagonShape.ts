import { Graphics } from 'pixi.js';
import { Shape } from './Shape';

export class HexagonShape extends Shape {
  area(): number {
    const radius = this.width / 2;
    return (3 * Math.sqrt(3) / 2) * radius * radius;
  }

  draw(graphics: Graphics): void {
    this.applyStyle(graphics);
    graphics.drawPolygon(this.regularPolygon(6, this.width / 2));
    graphics.endFill();
  }
}

