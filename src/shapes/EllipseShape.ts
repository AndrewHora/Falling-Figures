import { Graphics } from 'pixi.js';
import { Shape } from './Shape';

export class EllipseShape extends Shape {
  area(): number {
    return Math.PI * (this.width / 2) * (this.height / 2);
  }

  draw(graphics: Graphics): void {
    this.applyStyle(graphics);
    graphics.drawEllipse(0, 0, this.width / 2, this.height / 2);
    graphics.endFill();
  }
}

