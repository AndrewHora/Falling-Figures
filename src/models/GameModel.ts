import { FigureData, FigureShape, computeArea } from './FigureModel';
import { ShapeFactory } from '../shapes/ShapeFactory';

export interface GameConfig {
  width: number;
  height: number;
  shapesPerSecond: number;
  gravity: number;       // pixels per second (base speed multiplier)
  minSize: number;
  maxSize: number;
  maxFigures: number;
}

export type GameStatus = 'idle' | 'running' | 'paused';


const COLORS: number[] = [
  0xe74c3c, 0x3498db, 0x2ecc71, 0xf39c12, 0x9b59b6, 0x1abc9c, 0xe91e63,
];

export class GameModel {
  private figures: FigureData[] = [];
  private status: GameStatus = 'idle';
  private config: GameConfig;
  private idCounter: number = 0;

  constructor(config: GameConfig) {
    this.config = { ...config };
  }

  public getConfig(): GameConfig { return this.config; }
  public getFigures(): FigureData[] { return this.figures; }
  public getStatus(): GameStatus { return this.status; }
  public setStatus(s: GameStatus): void { this.status = s; }

  public get canvasWidth(): number { return this.config.width; }
  public get shapeMinSize(): number { return this.config.minSize; }
  public get shapeMaxSize(): number { return this.config.maxSize; }

  public getShapesPerSecond(): number { return this.config.shapesPerSecond; }
  public setShapesPerSecond(n: number): void {
    this.config.shapesPerSecond = Math.max(0.1, n);
  }

  public getGravity(): number { return this.config.gravity; }
  public setGravity(g: number): void {
    this.config.gravity = Math.max(0.1, g);
  }

  public getSpawnIntervalMs(): number {
    return 1000 / this.config.shapesPerSecond;
  }

  public getTotalArea(): number {
    return this.figures.reduce((sum, f) => sum + computeArea(f), 0);
  }

  public isAtCapacity(): boolean {
    return this.figures.length >= this.config.maxFigures;
  }

  /** Spawn a figure. If coordinates are omitted, spawns at a random x position at the top. */
  public spawnFigure(x?: number, y?: number): FigureData {
    const size = this.shapeMinSize + Math.random() * (this.shapeMaxSize - this.shapeMinSize);
    const spawnX = x ?? size / 2 + Math.random() * (this.canvasWidth - size);
    const spawnY = y ?? -size;
    return this._createFigure(spawnX, spawnY, size);
  }


  private isWideShape(shape: FigureShape): boolean {
    return shape === 'ellipse' || shape === 'ellipse-cloud';
  }

  private computeShapeHeight(shape: FigureShape, size: number): number {
    return this.isWideShape(shape) ? size * 0.6 : size;
  }

  private _createFigure(x: number, y: number, size: number): FigureData {
    const rawShape: FigureShape = ShapeFactory.getFigureShape();
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const height = this.computeShapeHeight(rawShape, size);

    const shapeInstance = ShapeFactory.create(rawShape, size, height, color);

    const figure: FigureData = {
      id: `fig_${++this.idCounter}`,
      x,
      y,
      width: size,
      height,
      color,
      shape: rawShape,
      shapeInstance,
    };

    this.figures.push(figure);
    return figure;
  }

  /** delta is normalised (~1 per frame at 60fps) */
  public updateFigures(delta: number): FigureData[] {
    const removed: FigureData[] = [];
    const gravity = this.config.gravity;

    const sizeRange = this.shapeMaxSize - this.shapeMinSize;

    this.figures = this.figures.filter((figure) => {
      const sizeFactor = 0.5 + ((figure.width - this.shapeMinSize) / sizeRange);
      figure.y += gravity * sizeFactor * delta;

      if (figure.y > this.config.height + figure.height) {
        removed.push(figure);
        return false;
      }
      return true;
    });

    return removed;
  }

  public removeFigureById(id: string): boolean {
    const index = this.figures.findIndex((f) => f.id === id);
    if (index !== -1) {
      this.figures.splice(index, 1);
      return true;
    }
    return false;
  }

  public reset(): void {
    this.figures = [];
    this.status = 'idle';
    this.idCounter = 0;
  }
}
