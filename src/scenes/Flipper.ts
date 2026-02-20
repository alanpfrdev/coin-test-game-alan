import * as PIXI from "pixi.js";
import { CoinSide, COIN_CONFIG } from "../settings/index.ts";
import { AudioManager } from "../shared/index.ts";
import type { CoinSide as CoinSideType } from "../settings/types.ts";

const TWO_PI = Math.PI * 2;
const HALF_PI = Math.PI / 2;

export class Flipper extends PIXI.Container {
  private view!: PIXI.Sprite;
  private texHeads!: PIXI.Texture;
  private texTails!: PIXI.Texture;
  private resultSide: CoinSideType = CoinSide.HEADS;
  private spinning = false;
  private targetResult: CoinSideType = CoinSide.HEADS;
  private onComplete: (() => void) | null = null;
  private settling = false;
  private settleAt = 0;
  private flipAt = 0;
  private spinAngle = 0;

  constructor() {
    super();
    this.initFromSpritesheet();
  }

  private initFromSpritesheet(): void {
    const sheet = PIXI.Assets.get("coin-spritesheet");
    if (!sheet?.textures) {
      console.error("Coin spritesheet not loaded!");
      return;
    }
    this.texHeads = sheet.textures["heads.png"];
    this.texTails = sheet.textures["tails.png"];
    this.setupSprite();
  }

  private setupSprite(): void {
    this.view = new PIXI.Sprite(this.texHeads);
    this.view.anchor.set(0.5);
    const size = COIN_CONFIG.RADIUS * 2;
    this.view.scale.set(size / this.view.width);
    this.addChild(this.view);
  }

  private sideFromAngle(rad: number): CoinSideType {
    const n = ((rad % TWO_PI) + TWO_PI) % TWO_PI;
    return n < HALF_PI || n > 3 * HALF_PI ? CoinSide.HEADS : CoinSide.TAILS;
  }

  private applyFace(side: CoinSideType, squashX: number): void {
    this.view.texture = side === CoinSide.HEADS ? this.texHeads : this.texTails;
    const base = (COIN_CONFIG.RADIUS * 2) / this.view.texture.width;
    this.view.scale.x = base * squashX;
    this.view.scale.y = base;
  }

  async flip(outcome: CoinSideType): Promise<void> {
    this.targetResult = outcome;
    this.spinning = true;
    this.settling = false;
    this.flipAt = Date.now();
    AudioManager.play("flip");
    return new Promise((resolve) => {
      this.onComplete = resolve;
    });
  }

  finishFlip(): void {
    if (this.spinning && !this.settling) {
      this.settling = true;
      this.settleAt = Date.now();
    }
  }

  setTargetSide(side: CoinSideType): void {
    this.targetResult = side;
  }

  update(delta: number): void {
    if (!this.spinning) return;

    const cfg = COIN_CONFIG;
    const elapsed = Date.now() - this.flipAt;
    const bounceT = Math.min(elapsed / cfg.BOUNCE_DURATION, 1);
    this.view.y = -Math.sin(bounceT * Math.PI) * cfg.BOUNCE_HEIGHT;

    if (this.settling) {
      const settleElapsed = Date.now() - this.settleAt;
      const t = Math.min(settleElapsed / cfg.FINALIZE_DURATION, 1);
      const targetAngle = this.targetResult === CoinSide.HEADS ? 0 : Math.PI;

      if (t < 0.7) {
        const slow = 1 - (t / 0.7) * 0.8;
        this.spinAngle += cfg.SPIN_SPEED * delta * slow;
      } else {
        const snapT = (t - 0.7) / 0.3;
        const ease = 1 - Math.pow(1 - snapT, 3);
        const laps = Math.floor(this.spinAngle / TWO_PI);
        const goal = targetAngle + laps * TWO_PI;
        const d1 = goal - this.spinAngle;
        const d2 = goal + TWO_PI - this.spinAngle;
        const d3 = goal - TWO_PI - this.spinAngle;
        const d = [d1, d2, d3].reduce((a, b) =>
          Math.abs(b) < Math.abs(a) ? b : a,
        );
        this.spinAngle += cfg.SPIN_SPEED * delta * 0.2 + d * ease * 0.15;
      }

      const squashX = Math.cos(this.spinAngle);
      const face = this.sideFromAngle(this.spinAngle);

      if (t >= 1) {
        this.spinning = false;
        this.resultSide = this.targetResult;
        this.view.y = 0;
        this.spinAngle = targetAngle;
        this.applyFace(this.targetResult, 1);
        this.onComplete?.();
        this.onComplete = null;
      } else {
        this.applyFace(face, Math.abs(squashX) || 0.1);
      }
    } else {
      this.spinAngle += cfg.SPIN_SPEED * delta;
      const squashX = Math.cos(this.spinAngle);
      this.applyFace(
        this.sideFromAngle(this.spinAngle),
        Math.abs(squashX) || 0.1,
      );
    }
  }

  setSide(side: CoinSideType): void {
    this.resultSide = side;
    this.applyFace(side, 1);
  }

  getIsFlipping(): boolean {
    return this.spinning;
  }

  getSide(): CoinSideType {
    return this.resultSide;
  }
}
