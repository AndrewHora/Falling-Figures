import { GameModel, GameConfig } from '../models/GameModel';
import { GameView } from '../views/GameView';
import { Ticker } from 'pixi.js';

const DEFAULT_CONFIG: GameConfig = {
  width: 800,
  height: 580,
  shapesPerSecond: 1,
  gravity: 3.0,
  minSize: 28,
  maxSize: 72,
  maxFigures: 120,
};

export class GameController {
  private model: GameModel;
  private view: GameView;
  private ticker!: Ticker;
  private spawnTimer: number = 0;

  private countEl!: HTMLElement;
  private areaEl!: HTMLElement;
  private shapesPerSecondValEl!: HTMLElement;
  private gravityValEl!: HTMLElement;

  constructor(container: HTMLElement, config: Partial<GameConfig> = {}) {
    const finalConfig: GameConfig = { ...DEFAULT_CONFIG, ...config };

    this.model = new GameModel(finalConfig);
    this.view = new GameView(container, finalConfig.width, finalConfig.height);
    this.grabDomRefs();
    this.bindControls();
    this.bindInput();
  }

  public start(): void {
    this.model.setStatus('running');
    this.ticker = this.view.getApp().ticker;
    this.ticker.add(this.onTick, this);

    this.view.onCanvasClick((x, y) => this.onCanvasClick(x, y));
  }

  private grabDomRefs(): void {
    this.countEl = document.getElementById('count')!;
    this.areaEl = document.getElementById('area')!;
    this.shapesPerSecondValEl = document.getElementById('shapes-per-second-value')!;
    this.gravityValEl = document.getElementById('gravity-value')!;
  }

  private bindControls(): void {
    document.getElementById('shapes-minus')!.addEventListener('click', () => {
      this.model.setShapesPerSecond(this.model.getShapesPerSecond() - 1);
      this.shapesPerSecondValEl.textContent = String(Math.round(this.model.getShapesPerSecond()));
    });
    document.getElementById('shapes-plus')!.addEventListener('click', () => {
      this.model.setShapesPerSecond(this.model.getShapesPerSecond() + 1);
      this.shapesPerSecondValEl.textContent = String(Math.round(this.model.getShapesPerSecond()));
    });
    document.getElementById('gravity-minus')!.addEventListener('click', () => {
      this.model.setGravity(this.model.getGravity() - 0.5);
      this.gravityValEl.textContent = this.model.getGravity().toFixed(1);
    });
    document.getElementById('gravity-plus')!.addEventListener('click', () => {
      this.model.setGravity(this.model.getGravity() + 0.5);
      this.gravityValEl.textContent = this.model.getGravity().toFixed(1);
    });
  }

  private bindInput(): void {
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        this.togglePause();
      }
      if (e.code === 'KeyR') {
        this.restart();
      }
    });
  }

  private onTick(): void {
    if (this.model.getStatus() !== 'running') return;

    const delta = this.ticker.deltaMS;

    // Spawn logic
    this.spawnTimer += delta;
    if (this.spawnTimer >= this.model.getSpawnIntervalMs() && !this.model.isAtCapacity()) {
      this.spawnTimer = 0;
      const newFigure = this.model.spawnFigure();
      this.view.addFigure(newFigure, this.onFigureClicked.bind(this));
    }

    // Update positions
    const removed = this.model.updateFigures(delta / 16);
    removed.forEach((figure) => this.view.removeFigure(figure.id));

    this.view.updateFigures(this.model.getFigures());

    // Update stats
    const count = this.model.getFigures().length;
    const area = Math.round(this.model.getTotalArea());

    this.countEl.textContent = String(count);
    this.areaEl.textContent = area.toLocaleString();
  }

  private onCanvasClick(x: number, y: number): void {
    if (this.model.getStatus() !== 'running') return;
    const newFigure = this.model.spawnFigure(x, y);
    this.view.addFigure(newFigure, this.onFigureClicked.bind(this));
  }

  private onFigureClicked(id: string): void {
    if (this.model.getStatus() !== 'running') return;
    const removed = this.model.removeFigureById(id);
    if (removed) {
      this.view.removeFigure(id);
    }
  }

  private togglePause(): void {
    const status = this.model.getStatus();
    if (status === 'running') {
      this.model.setStatus('paused');
    } else if (status === 'paused') {
      this.model.setStatus('running');
    }
  }

  private restart(): void {
    this.view.clearAllFigures();
    this.model.reset();
    this.spawnTimer = 0;
    this.model.setStatus('running');
  }
}
