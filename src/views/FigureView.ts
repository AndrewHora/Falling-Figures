import { Graphics } from 'pixi.js';
import { FigureData } from '../models/FigureModel';

/**
 * FigureView — PIXI display object for a single figure.
 * rendering one figure.
 */
export class FigureView extends Graphics {
  public readonly figureId: string;

  constructor(data: FigureData) {
    super();
    this.figureId = data.id;
    this.redraw(data);
    this.position.set(data.x, data.y);
    this.eventMode = 'static';
    this.cursor = 'pointer';
  }

  public updateFromModel(data: FigureData): void {
    this.position.set(data.x, data.y);
  }

  private redraw(data: FigureData): void {
    this.clear();

    data.shapeInstance.draw(this);
  }
}
