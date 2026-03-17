import { Graphics } from 'pixi.js';
import { Shape } from './Shape';

export class PentagonShape extends Shape {
  area(): number {
    const side = this.width;
    return (side * side / 4) * Math.sqrt(25 + 10 * Math.sqrt(5));
  }

  draw(graphics: Graphics): void {
    this.applyStyle(graphics);
    graphics.drawPolygon(this.regularPolygon(5, this.width / 2));
    graphics.endFill();
  }
}

