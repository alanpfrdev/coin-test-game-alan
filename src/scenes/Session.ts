import * as PIXI from "pixi.js";
import { Flipper } from "./Flipper.ts";
import { ChoiceBar } from "./ChoiceBar.ts";
import { Overlay } from "./Overlay.ts";
import { RoundApi } from "../api/index.ts";
import { sleep } from "../shared/index.ts";
import { GAME_CONFIG, GameState } from "../settings/index.ts";
import type {
  CoinSide as CoinSideType,
  GameState as GameStateType,
} from "../settings/types.ts";

const RESULT_DELAY_MS = 3000;

export class Session {
  private readonly pixi: PIXI.Application;
  private token!: Flipper;
  private choices!: ChoiceBar;
  private overlay!: Overlay;
  private phase: GameStateType = GameState.IDLE;
  private picked: CoinSideType | null = null;
  private resizeListener: (() => void) | null = null;
  private flipStartedAt = 0;

  constructor(app: PIXI.Application) {
    this.pixi = app;
    this.mount();
    this.bindResize();
  }

  private mount(): void {
    this.token = new Flipper();
    this.choices = new ChoiceBar((side) => this.onOption(side));
    this.overlay = new Overlay();

    const stage = this.pixi.stage;
    stage.addChild(this.token);
    stage.addChild(this.choices);
    stage.addChild(this.overlay);

    this.layout();
    this.pixi.ticker.add((t) => this.tick(t.deltaTime));
  }

  private layout(width?: number, height?: number): void {
    const w = width ?? this.pixi.renderer.width;
    const h = height ?? this.pixi.renderer.height;

    this.token.position.set(w / 2, h * 0.45);
    this.choices.position.set(w / 2, h * 0.85);
    this.overlay.layout(w, h);
  }

  private bindResize(): void {
    this.resizeListener = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.pixi.renderer.resize(w, h);
      this.layout(w, h);
    };
    window.addEventListener("resize", this.resizeListener);
  }

  private async onOption(choice: CoinSideType): Promise<void> {
    if (this.phase !== GameState.IDLE) return;

    this.picked = choice;
    this.phase = GameState.WAITING;
    this.choices.setEnabled(false);
    this.overlay.showLoader();

    try {
      const apiCall = RoundApi.flipCoin();
      this.flipStartedAt = Date.now();
      const animationDone = this.token.flip(choice);
      this.phase = GameState.FLIPPING;

      const response = await apiCall;
      this.overlay.hideLoader();

      const minSpin = GAME_CONFIG.MIN_SPIN_BEFORE_FINALIZE_MS;
      const elapsed = Date.now() - this.flipStartedAt;
      if (elapsed < minSpin) await sleep(minSpin - elapsed);

      if (response.result !== choice) this.token.setTargetSide(response.result);
      this.token.finishFlip();
      await animationDone;

      this.phase = GameState.SHOWING_RESULT;
      this.overlay.showResult(this.picked === response.result);

      setTimeout(() => {
        this.phase = GameState.IDLE;
        this.choices.setEnabled(true);
      }, RESULT_DELAY_MS);
    } catch (err) {
      console.error("Error during coin toss:", err);
      this.phase = GameState.IDLE;
      this.choices.setEnabled(true);
      this.overlay.hideLoader();
    }
  }

  private tick(delta: number): void {
    this.token.update(delta);
    this.overlay.update(delta);
  }

  destroy(): void {
    if (this.resizeListener) {
      window.removeEventListener("resize", this.resizeListener);
    }
    this.pixi.ticker.stop();
    this.pixi.stage.removeChildren().forEach((child) => child.destroy());
  }
}
