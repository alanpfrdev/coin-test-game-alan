import * as PIXI from "pixi.js";
import { AudioManager } from "../shared/index.ts";
import { POPUP_CONFIG } from "../settings/index.ts";

const SLIDE_DIST = 150;
const DURATION_IN_MS = 350;
const DURATION_OUT_MS = 280;
const BG_PADDING = 24;
const BG_RADIUS = 12;
const BG_ALPHA = 0.6;

export class OutcomePanel extends PIXI.Container {
  private bg!: PIXI.Graphics;
  private headline!: PIXI.Text;
  private autoCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private animating = false;
  private startedAt = 0;
  private durationMs = DURATION_IN_MS;
  private exiting = false;

  constructor() {
    super();
    this.bg = new PIXI.Graphics();
    this.addChild(this.bg);
    this.buildHeadline();
    this.visible = false;
  }

  private buildHeadline(): void {
    this.headline = new PIXI.Text({
      text: "",
      style: {
        fontSize: 48,
        fill: 0xffffff,
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
      },
    });
    this.headline.anchor.set(0.5);
    this.addChild(this.headline);
  }

  show(won: boolean): void {
    const msg = won ? "You Win!" : "You Lose!";
    const fill = won ? POPUP_CONFIG.WIN_COLOR : POPUP_CONFIG.LOSE_COLOR;

    this.headline.text = msg;
    (this.headline.style as { fill?: number }).fill = fill;

    const w = this.headline.width + BG_PADDING * 2;
    const h = this.headline.height + BG_PADDING * 2;
    this.bg.clear();
    this.bg.roundRect(-w / 2, -h / 2, w, h, BG_RADIUS);
    this.bg.fill({ color: 0x000000, alpha: BG_ALPHA });

    this.visible = true;
    this.headline.y = -SLIDE_DIST;
    this.bg.y = -SLIDE_DIST;

    AudioManager.play(won ? "win" : "lose");

    this.animating = true;
    this.exiting = false;
    this.durationMs = DURATION_IN_MS;
    this.startedAt = Date.now();

    if (this.autoCloseTimer) clearTimeout(this.autoCloseTimer);
    this.autoCloseTimer = window.setTimeout(
      () => this.hide(),
      POPUP_CONFIG.DISPLAY_DURATION,
    );
  }

  hide(): void {
    this.animating = true;
    this.exiting = true;
    this.startedAt = Date.now();
    this.durationMs = DURATION_OUT_MS;
  }

  private easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
  }

  update(_delta: number): void {
    if (!this.animating) return;

    const elapsed = Date.now() - this.startedAt;
    const t = Math.min(elapsed / this.durationMs, 1);
    const e = this.easeOutCubic(t);

    const y = this.exiting ? -SLIDE_DIST * e : -SLIDE_DIST + SLIDE_DIST * e;
    this.headline.y = y;
    this.bg.y = y;

    if (this.exiting) {
      if (t >= 1) {
        this.visible = false;
        this.animating = false;
      }
    } else {
      if (t >= 1) this.animating = false;
    }
  }

  destroy(): void {
    if (this.autoCloseTimer) {
      clearTimeout(this.autoCloseTimer);
    }
    super.destroy();
  }
}
