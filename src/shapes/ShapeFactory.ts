import { Shape } from './Shape';
import { CircleShape } from './CircleShape';
import { EllipseShape } from './EllipseShape';
import { RectangleShape } from './RectangleShape';
import { TriangleShape } from './TriangleShape';
import { PentagonShape } from './PentagonShape';
import { HexagonShape } from './HexagonShape';
import { EllipseCloudShape } from './EllipseCloudShape';
import { FigureShape } from '../models/FigureModel';

/**
 * ShapeFactory.
 * shape construction logic.
 */
export class ShapeFactory {
  static create(type: FigureShape, width: number, height: number, color: number): Shape {
    switch (type) {
      case FigureShape.Circle:       return new CircleShape(width, height, color);
      case FigureShape.Ellipse:      return new EllipseShape(width, height, color);
      case FigureShape.Rectangle:    return new RectangleShape(width, height, color);
      case FigureShape.Triangle:     return new TriangleShape(width, height, color);
      case FigureShape.Pentagon:     return new PentagonShape(width, height, color);
      case FigureShape.Hexagon:      return new HexagonShape(width, height, color);
      case FigureShape.EllipseCloud: return new EllipseCloudShape(width, height, color);
      default:                       return new CircleShape(width, height, color);
    }
  }

  static readonly TYPES: FigureShape[] = [
    FigureShape.Circle,
    FigureShape.Ellipse,
    FigureShape.Rectangle,
    FigureShape.Triangle,
    FigureShape.Pentagon,
    FigureShape.Hexagon,
    FigureShape.EllipseCloud,
  ];

  static getFigureShape(): FigureShape {
    return ShapeFactory.TYPES[Math.floor(Math.random() * ShapeFactory.TYPES.length)];
  }
}
