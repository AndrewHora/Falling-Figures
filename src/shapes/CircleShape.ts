import { Graphics } from 'pixi.js';
import { Shape } from './Shape';

export class CircleShape extends Shape {
  area(): number {
    const radius = this.width / 2;
    return Math.PI * radius * radius;
  }

  draw(graphics: Graphics): void {
    this.applyStyle(graphics);
    graphics.drawCircle(0, 0, this.width / 2);
    graphics.endFill();
  }
}

