import { Application, Container, Graphics } from 'pixi.js';
import { FigureData } from '../models/FigureModel';
import { FigureView } from './FigureView';

export class GameView {
  private app: Application;
  private figureContainer: Container;
  private figureViews: Map<string, FigureView> = new Map();
  private background!: Graphics;

  constructor(container: HTMLElement, width: number, height: number) {
    this.app = new Application({
      width,
      height,
      backgroundColor: 0x16213e,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    container.appendChild(this.app.view as HTMLCanvasElement);

    this.figureContainer = new Container();
    this.app.stage.addChild(this.figureContainer);

    this.buildBackground(width, height);
  }

  private buildBackground(width: number, height: number): void {
    this.background = new Graphics();
    this.background.beginFill(0x16213e);
    this.background.drawRect(0, 0, width, height);
    this.background.endFill();

    this.background.lineStyle(1, 0x0f3460, 0.4);
    const step = 60;
    for (let x = 0; x <= width; x += step) {
      this.background.moveTo(x, 0);
      this.background.lineTo(x, height);
    }
    for (let y = 0; y <= height; y += step) {
      this.background.moveTo(0, y);
      this.background.lineTo(width, y);
    }

    this.app.stage.addChildAt(this.background, 0);
  }

  public getApp(): Application {
    return this.app;
  }

  /**
   * Register a callback for clicks on the canvas background (empty area).
   */
  public onCanvasClick(cb: (x: number, y: number) => void): void {
    this.background.eventMode = 'static';
    this.background.on('pointerdown', (e) => {
      cb(e.global.x, e.global.y);
    });
  }

  public addFigure(data: FigureData, onClick: (id: string) => void): void {
    const view = new FigureView(data);

    view.on('pointerdown', (e) => {
      e.stopPropagation();
      onClick(data.id);
    });
    this.figureContainer.addChild(view);
    this.figureViews.set(data.id, view);
  }

  public updateFigures(figures: FigureData[]): void {
    figures.forEach((fig) => {
      const view = this.figureViews.get(fig.id);
      if (view) view.updateFromModel(fig);
    });
  }

  /** Remove a figure view */
  public removeFigure(id: string): void {
    const view = this.figureViews.get(id);
    if (view) {
      this.figureContainer.removeChild(view);
      view.destroy();
      this.figureViews.delete(id);
    }
  }

  public clearAllFigures(): void {
    this.figureViews.forEach((view) => {
      this.figureContainer.removeChild(view);
      view.destroy();
    });
    this.figureViews.clear();
  }

  public destroy(): void {
    this.clearAllFigures();
    this.app.destroy(true);
  }
}
