import { Graphics } from 'pixi.js';
import { Shape } from './Shape';

export class RectangleShape extends Shape {
  area(): number {
    return this.width * this.height;
  }

  draw(graphics: Graphics): void {
    this.applyStyle(graphics);
    graphics.drawRoundedRect(-this.width / 2, -this.height / 2, this.width, this.height, 2);
    graphics.endFill();
  }
}

