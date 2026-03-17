import { Shape } from '../shapes/Shape';

export enum FigureShape {
  Triangle    = 'triangle',
  Rectangle   = 'rectangle',
  Pentagon    = 'pentagon',
  Hexagon     = 'hexagon',
  Circle      = 'circle',
  Ellipse     = 'ellipse',
  EllipseCloud = 'ellipse-cloud',
}

/**
 * FigureData — Value Object.
 */
export interface FigureData {
  id: string;
  x: number;
  y: number;
  color: number;
  shape: FigureShape;
  shapeInstance: Shape;
  width: number;
  height: number;
}

/**
 * Compute the geometric area of a figure using its Shape instance.
 */
export function computeArea(figure: FigureData): number {
  return figure.shapeInstance.area();
}
