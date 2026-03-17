import { Graphics } from 'pixi.js';
import { Shape, FILL_ALPHA } from './Shape';

/**
 * EllipseCloudShape — a fluffy cloud built from 4–8 overlapping
 * circles arranged in elliptical area.
 */
export class EllipseCloudShape extends Shape {
  private readonly blobs: Array<{ x: number; y: number; r: number }>;

  constructor(width: number, height: number, color: number) {
    super(width, height, color);
    this.blobs = EllipseCloudShape.buildBlobs(width / 2, height / 2);
  }

  /** random distance from center. */
  private static randomDistance(): number {
    return 0.2 + Math.random() * 0.75;
  }

  /** random angle offset. */
  private static randomAngleOffset(): number {
    return (Math.random() - 0.5) * 0.8;
  }

  /** random blob radius. */
  private static randomBlobRadius(): number {
    return 0.3 + Math.random() * 0.65;
  }

  /** center blob radius. */
  private static randomCenterBlobRadius(): number {
    return 0.35 + Math.random() * 0.4;
  }

  private static buildBlobs(
    radiusX: number,
    radiusY: number,
  ): Array<{ x: number; y: number; r: number }> {
    const count = 4 + Math.floor(Math.random() * 5);
    const blobs: Array<{ x: number; y: number; r: number }> = [];

    for (let index = 0; index < count; index++) {
      const baseAngle = (Math.PI * 2 / count) * index;
      const angle = baseAngle + EllipseCloudShape.randomAngleOffset();
      const distance = EllipseCloudShape.randomDistance();

      blobs.push({
        x: Math.cos(angle) * radiusX * distance,
        y: Math.sin(angle) * radiusY * distance,
        r: radiusX * EllipseCloudShape.randomBlobRadius(),
      });
    }

    blobs.push({ x: 0, y: 0, r: radiusX * EllipseCloudShape.randomCenterBlobRadius() });
    return blobs;
  }

  area(): number {
    return Math.PI * (this.width / 2) * (this.height / 2);
  }

  draw(graphics: Graphics): void {
    this.blobs.forEach(({ x, y, r }) => {
      graphics.beginFill(this.color, FILL_ALPHA);
      graphics.lineStyle(0);
      graphics.drawCircle(x, y, r);
      graphics.endFill();
    });
  }
}
