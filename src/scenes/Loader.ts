import * as PIXI from "pixi.js";

const RADIUS = 30;
const STROKE_WIDTH = 6;
const TRACK_ALPHA = 0.3;
const ARC_COLOR = 0xe5ff00;
const SPIN_RATE = 0.1;

export class Loader extends PIXI.Container {
  private ring!: PIXI.Graphics;
  private turn = 0;
  private active = false;

  constructor() {
    super();
    this.buildRing();
    this.visible = false;
  }

  private buildRing(): void {
    this.ring = new PIXI.Graphics();
    this.paintRing();
    this.addChild(this.ring);
  }

  private paintRing(): void {
    this.ring.clear();
    this.ring.circle(0, 0, RADIUS);
    this.ring.stroke({
      width: STROKE_WIDTH,
      color: 0xffffff,
      alpha: TRACK_ALPHA,
    });
    this.ring.moveTo(RADIUS, 0);
    this.ring.arc(0, 0, RADIUS, 0, Math.PI * 1.5);
    this.ring.stroke({ width: STROKE_WIDTH, color: ARC_COLOR });
  }

  show(): void {
    this.visible = true;
    this.active = true;
  }

  hide(): void {
    this.visible = false;
    this.active = false;
    this.turn = 0;
    this.ring.rotation = 0;
  }

  update(delta: number): void {
    if (!this.active) return;
    this.turn += SPIN_RATE * delta;
    this.ring.rotation = this.turn;
  }
}
